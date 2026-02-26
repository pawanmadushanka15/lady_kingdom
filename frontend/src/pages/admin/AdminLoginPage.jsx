import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import '../../styles/admin.css';

const AdminLoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const user = await login(email, password);
            if (user.role !== 'admin') {
                toast.error('Access denied. Admin only.');
                return;
            }
            toast.success('Welcome back, Admin!');
            navigate('/admin/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-login-page">
            <div className="admin-login-card">
                <div className="admin-login-header">
                    <div className="admin-login-logo">
                        <img src="/logo.png" alt="Lady Kingdom" className="admin-login-logo-img" />
                    </div>
                    <h1>Admin Portal</h1>
                    <p>Sign in to manage your store</p>
                </div>
                <form onSubmit={handleSubmit} name="admin-login" id="admin-login">
                    <div className="form-group">
                        <label htmlFor="admin-email">Email Address</label>
                        <input
                            id="admin-email" name="admin-email" type="email" value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@dnfactory.lk" required
                            autoComplete="username"
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="admin-password">Password</label>
                        <input
                            id="admin-password" name="admin-password" type="password" value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••" required
                            autoComplete="current-password"
                        />
                    </div>
                    <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>
                <div className="admin-login-footer">
                    <a href="/">← Back to Store</a>
                </div>
            </div>
        </div>
    );
};

export default AdminLoginPage;
