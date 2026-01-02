import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/axiosInstance';
import { loginSuccess } from '../store/slices/authSlice';
import { Lock, User } from 'lucide-react';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            const response = await api.post('/auth/login', { username, password });
            const { username: usernameResponse, role, id } = response.data;

            dispatch(loginSuccess({
                user: { username: usernameResponse, role, id }
            }));

            navigate('/dashboard');
        } catch (err) {
            setError('Invalid credentials. Please try again.');
        }
    };

    return (
        <div className="container d-flex justify-content-center align-items-center vh-100">
            <div className="card p-5 shadow" style={{ width: '100%', maxWidth: '400px' }}>
                <h2 className="text-center mb-4">Welcome EG Group</h2>

                {error && (
                    <div className="alert alert-danger" role="alert">
                        {error}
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

                    <button type="submit" className="btn btn-primary w-100 mt-2">
                        Sign In
                    </button>

                    <p className="text-center mt-3 text-secondary small">
                        Don't have an account? <Link to="/register">Create an Account</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Login;
