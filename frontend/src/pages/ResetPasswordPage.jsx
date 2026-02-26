import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import { resetPasswordApi } from '../services/api';
import toast from 'react-hot-toast';
import '../styles/auth.css';

const ResetPasswordPage = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }
        if (password !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }
        setLoading(true);
        try {
            const { data } = await resetPasswordApi({ token, password });
            toast.success(data.message || 'Password reset successfully!');
            navigate('/login', { replace: true });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Reset failed. Link may have expired.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="auth-page">
            <div className="auth-container">
                <div className="auth-card">
                    <div className="auth-header">
                        <div className="auth-icon"><FiLock size={24} /></div>
                        <h1>Reset Password</h1>
                        <p>Enter your new password below</p>
                    </div>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="auth-field">
                            <label htmlFor="password">New Password</label>
                            <div className="auth-input-wrapper">
                                <FiLock className="auth-input-icon" />
                                <input
                                    id="password" type={showPassword ? 'text' : 'password'}
                                    placeholder="At least 6 characters"
                                    value={password} onChange={(e) => setPassword(e.target.value)}
                                    required autoComplete="new-password"
                                />
                                <button type="button" className="auth-toggle-password"
                                    onClick={() => setShowPassword(!showPassword)}>
                                    {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                                </button>
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="confirmPassword">Confirm New Password</label>
                            <div className="auth-input-wrapper">
                                <FiLock className="auth-input-icon" />
                                <input
                                    id="confirmPassword" type={showPassword ? 'text' : 'password'}
                                    placeholder="Re-enter your password"
                                    value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                                    required autoComplete="new-password"
                                />
                            </div>
                        </div>

                        <button type="submit" className="auth-submit-btn" disabled={loading}>
                            {loading ? <><span className="auth-spinner"></span> Resetting...</> : 'Reset Password'}
                        </button>
                    </form>

                    <div className="auth-footer">
                        <p><Link to="/login">Back to login</Link></p>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default ResetPasswordPage;
