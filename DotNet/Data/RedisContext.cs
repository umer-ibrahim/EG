using StackExchange.Redis;

namespace Backend.Data
{
    public interface IRedisContext
    {
        IDatabase GetDatabase();
    }

    public class RedisContext : IRedisContext
    {
        private readonly IConnectionMultiplexer _connectionMultiplexer;

        public RedisContext(IConnectionMultiplexer connectionMultiplexer)
        {
            _connectionMultiplexer = connectionMultiplexer;
        }

        public IDatabase GetDatabase()
        {
            return _connectionMultiplexer.GetDatabase();
        }
    }
}
