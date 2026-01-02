using Backend.Repositories;

namespace Backend.Patterns
{
    public interface IUnitOfWork
    {
        IUserRepository Users { get; }
        // Redis doesn't maintain state traditionally, but this pattern provides a single access point.
        Task SaveChangesAsync(); 
    }

    public class UnitOfWork : IUnitOfWork
    {
        public IUserRepository Users { get; }

        public UnitOfWork(IUserRepository users)
        {
            Users = users;
        }

        public Task SaveChangesAsync()
        {
            // In a real Redis UOW, we might execute a queued interaction or batch.
            // Here, operations are direct, so this is a placeholder to satisfy the architectural pattern.
            return Task.CompletedTask;
        }
    }
}
