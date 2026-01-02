import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/axiosInstance';
import { Lock, User, Mail, Shield } from 'lucide-react';

const Register = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('User');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            await api.post('/auth/register', { username, email, password, role });
            setSuccess('Registration successful! Redirecting to login...');
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        }
    };

    return (
        <div className="container d-flex justify-content-center align-items-center vh-100">
            <div className="card p-5 shadow" style={{ width: '100%', maxWidth: '400px' }}>
                <h2 className="text-center mb-4">Create Account</h2>

                {error && (
                    <div className="alert alert-danger" role="alert">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="alert alert-success" role="alert">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3 position-relative">
                        <User size={20} className="text-secondary position-absolute" style={{ top: '10px', left: '10px' }} />
                        <input
                            type="text"
                            placeholder="Username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="form-control ps-5"
                            required
                        />
                    </div>

                    <div className="mb-3 position-relative">
                        <Mail size={20} className="text-secondary position-absolute" style={{ top: '10px', left: '10px' }} />
                        <input
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="form-control ps-5"
                            required
                        />
                    </div>

                    <div className="mb-3 position-relative">
                        <Lock size={20} className="text-secondary position-absolute" style={{ top: '10px', left: '10px' }} />
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="form-control ps-5"
                            required
                        />
                    </div>

                    <div className="mb-3 position-relative">
                        <Shield size={20} className="text-secondary position-absolute" style={{ top: '10px', left: '10px' }} />
                        <select
                            className="form-select ps-5"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                        >
                            <option value="User">User</option>
                            <option value="Admin">Admin</option>
                        </select>
                    </div>

                    <button type="submit" className="btn btn-primary w-100 mt-2">
                        Register
                    </button>

                    <p className="text-center mt-3 text-secondary small">
                        Already have an account? <Link to="/login">Sign In</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Register;
