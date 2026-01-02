using Backend.Data;
using Backend.Models;
using StackExchange.Redis;
using System.Text.Json;

namespace Backend.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly IDatabase _db;
        private const string UserKeyPrefix = "user:";
        private const string UsernameLookupPrefix = "user:lookup:username:";

        public UserRepository(IRedisContext redisContext)
        {
            _db = redisContext.GetDatabase();
        }

        public async Task AddAsync(User entity)
        {
            var json = JsonSerializer.Serialize(entity);
            var txn = _db.CreateTransaction();
            
            _ = txn.StringSetAsync($"{UserKeyPrefix}{entity.Id}", json);
            _ = txn.StringSetAsync($"{UsernameLookupPrefix}{entity.Username.ToLower()}", entity.Id);
            
            await txn.ExecuteAsync();
        }

        public async Task DeleteAsync(string id)
        {
            var user = await GetByIdAsync(id);
            if (user == null) return;

            var txn = _db.CreateTransaction();
            _ = txn.KeyDeleteAsync($"{UserKeyPrefix}{id}");
            _ = txn.KeyDeleteAsync($"{UsernameLookupPrefix}{user.Username.ToLower()}");
            
            await txn.ExecuteAsync();
        }

        public async Task<IEnumerable<User>> GetAllAsync()
        {
            var server = _db.Multiplexer.GetServer(_db.Multiplexer.GetEndPoints().First());
            var keys = server.Keys(pattern: $"{UserKeyPrefix}*");
            var users = new List<User>();

            foreach (var key in keys)
            {
                if (key.ToString().Contains("lookup")) continue;

                var val = await _db.StringGetAsync(key);
                if (val.HasValue)
                {
                    var user = JsonSerializer.Deserialize<User>(val!);
                    if (user != null) users.Add(user);
                }
            }
            return users;
        }

        public async Task<User?> GetByIdAsync(string id)
        {
            var val = await _db.StringGetAsync($"{UserKeyPrefix}{id}");
            if (!val.HasValue) return null;
            return JsonSerializer.Deserialize<User>(val!);
        }

        public async Task<User?> GetByUsernameAsync(string username)
        {
            var id = await _db.StringGetAsync($"{UsernameLookupPrefix}{username.ToLower()}");
            if (!id.HasValue) return null;
            return await GetByIdAsync(id!);
        }

        public async Task UpdateAsync(User entity)
        {
            var existing = await GetByIdAsync(entity.Id);
            if (existing != null && existing.Username.ToLower() != entity.Username.ToLower())
            {
                await _db.KeyDeleteAsync($"{UsernameLookupPrefix}{existing.Username.ToLower()}");
                await _db.StringSetAsync($"{UsernameLookupPrefix}{entity.Username.ToLower()}", entity.Id);
            }

            var json = JsonSerializer.Serialize(entity);
            await _db.StringSetAsync($"{UserKeyPrefix}{entity.Id}", json);
        }
    }
}
