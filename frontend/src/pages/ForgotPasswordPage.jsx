import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiArrowLeft } from 'react-icons/fi';
import { forgotPassword } from '../services/api';
import toast from 'react-hot-toast';
import '../styles/auth.css';

const ForgotPasswordPage = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) {
            toast.error('Please enter your email address');
            return;
        }
        setLoading(true);
        try {
            await forgotPassword({ email });
            setSent(true);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="auth-page">
            <div className="auth-container">
                <div className="auth-card">
                    {sent ? (
                        <>
                            <div className="auth-header">
                                <div className="auth-icon auth-icon-success">✓</div>
                                <h1>Check Your Email</h1>
                                <p>If an account exists for <strong>{email}</strong>, we've sent a password reset link. Check your inbox and spam folder.</p>
                            </div>
                            <div className="auth-footer">
                                <p><Link to="/login"><FiArrowLeft /> Back to login</Link></p>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="auth-header">
                                <div className="auth-icon"><FiMail size={24} /></div>
                                <h1>Forgot Password?</h1>
                                <p>Enter your email address and we'll send you a link to reset your password.</p>
                            </div>
                            <form className="auth-form" onSubmit={handleSubmit}>
                                <div className="auth-field">
                                    <label htmlFor="email">Email Address</label>
                                    <div className="auth-input-wrapper">
                                        <FiMail className="auth-input-icon" />
                                        <input
                                            id="email" type="email"
                                            placeholder="you@example.com"
                                            value={email} onChange={(e) => setEmail(e.target.value)}
                                            required autoComplete="email"
                                        />
                                    </div>
                                </div>
                                <button type="submit" className="auth-submit-btn" disabled={loading}>
                                    {loading ? <><span className="auth-spinner"></span> Sending...</> : 'Send Reset Link'}
                                </button>
                            </form>
                            <div className="auth-footer">
                                <p><Link to="/login"><FiArrowLeft /> Back to login</Link></p>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </main>
    );
};

export default ForgotPasswordPage;
