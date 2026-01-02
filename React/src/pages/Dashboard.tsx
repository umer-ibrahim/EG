import { useEffect, useState } from 'react';
import { useUser } from '../hooks/useUser';
import api from '../utils/axiosInstance';
import { useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { useNavigate } from 'react-router-dom';
import { LogOut, Shield, User as UserIcon, Trash2, UserCog } from 'lucide-react';

interface User {
    id: string;
    username: string;
    email: string;
    role: string;
}

const Dashboard = () => {
    const { user, isAdmin } = useUser();
    const [data, setData] = useState<{ message: string; content: string } | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await api.get('/dashboard');
                setData(response.data);
            } catch (err) {
                console.error("Failed to fetch dashboard data");
            }
        };
        fetchData();

        if (isAdmin) {
            fetchUsers();
        }
    }, [isAdmin]);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/users');
            setUsers(response.data);
        } catch (error) {
            console.error("Failed to fetch users");
        }
    };

    const handleLogout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (err) {
            console.error('Logout failed');
        }
        dispatch(logout());
        navigate('/login');
    };

    const handleDeleteUser = async (id: string) => {
        if (!confirm("Are you sure you want to delete this user?")) return;
        try {
            await api.delete(`/users/${id}`);
            setUsers(users.filter(u => u.id !== id));
        } catch (error) {
            alert("Failed to delete user");
        }
    };

    const handleToggleRole = async (u: User) => {
        const newRole = u.role === 'Admin' ? 'User' : 'Admin';
        try {
            await api.put(`/users/${u.id}`, { ...u, role: newRole });
            setUsers(users.map(user => user.id === u.id ? { ...user, role: newRole } : user));
        } catch (error) {
            alert("Failed to update role");
        }
    };

    return (
        <div className="container-fluid p-0">
            <header className="navbar navbar-expand-lg navbar-light bg-light shadow-sm px-4 mb-4">
                <div className="container-fluid">
                    <h1 className="navbar-brand mb-0 h1">
                        {isAdmin ? 'Admin Portal' : 'User Dashboard'}
                    </h1>
                    <div className="d-flex align-items-center gap-3">
                        <div className="d-flex align-items-center gap-2 text-secondary">
                            {isAdmin ? <Shield size={18} className="text-primary" /> : <UserIcon size={18} className="text-info" />}
                            <span className="fw-bold">{user?.username}</span>
                        </div>
                        <button onClick={handleLogout} className="btn btn-outline-danger btn-sm d-flex align-items-center gap-2">
                            <LogOut size={16} /> Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="container">
                <div className="card shadow-sm mb-4">
                    <div className="card-body">
                        <h2 className="card-title h4 mb-3">Dashboard Content</h2>
                        {data ? (
                            <div>
                                <p className="lead mb-3">{data.message}</p>
                                <div className="alert alert-info">
                                    <strong>Secure Data:</strong> {data.content}
                                </div>
                            </div>
                        ) : (
                            <p className="text-muted">Loading secure data...</p>
                        )}
                    </div>
                </div>

                {isAdmin && (
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <h3 className="card-title h5 text-primary mb-3">User Management</h3>
                            <div className="table-responsive">
                                <table className="table table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Username</th>
                                            <th>Role</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map(u => (
                                            <tr key={u.id}>
                                                <td>{u.username} <span className="text-muted small">({u.email})</span></td>
                                                <td>
                                                    <span className={`badge ${u.role === 'Admin' ? 'bg-primary' : 'bg-secondary'}`}>
                                                        {u.role}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="d-flex gap-2">
                                                        <button
                                                            onClick={() => handleToggleRole(u)}
                                                            className="btn btn-sm btn-outline-secondary"
                                                            title="Toggle Role"
                                                        >
                                                            <UserCog size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteUser(u.id)}
                                                            className="btn btn-sm btn-outline-danger"
                                                            title="Delete User"
                                                            disabled={u.id === user?.id}
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {users.length === 0 && (
                                            <tr>
                                                <td colSpan={3} className="text-center text-muted">No users found.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Dashboard;
