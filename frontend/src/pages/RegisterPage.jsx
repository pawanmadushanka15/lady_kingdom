import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FiUser, FiMail, FiLock, FiUserPlus, FiEye, FiEyeOff } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import '../styles/auth.css';

const RegisterPage = () => {
    const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const redirect = searchParams.get('redirect') || '/';

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const { name, email, password, confirmPassword } = form;

        if (!name || !email || !password) {
            toast.error('Please fill in all fields');
            return;
        }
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
            await register(name, email, password);
            toast.success('Account created successfully!');
            navigate(redirect, { replace: true });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const passwordStrength = () => {
        const p = form.password;
        if (!p) return { level: 0, label: '' };
        let score = 0;
        if (p.length >= 6) score++;
        if (p.length >= 8) score++;
        if (/[A-Z]/.test(p)) score++;
        if (/[0-9]/.test(p)) score++;
        if (/[^A-Za-z0-9]/.test(p)) score++;
        if (score <= 1) return { level: 1, label: 'Weak', color: '#ef4444' };
        if (score <= 3) return { level: 2, label: 'Medium', color: '#f59e0b' };
        return { level: 3, label: 'Strong', color: '#22c55e' };
    };

    const strength = passwordStrength();

    return (
        <main className="auth-page">
            <div className="auth-container">
                <div className="auth-card">
                    <div className="auth-header">
                        <div className="auth-icon"><FiUserPlus size={24} /></div>
                        <h1>Create Account</h1>
                        <p>Join us for exclusive deals and faster checkout</p>
                    </div>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="auth-field">
                            <label htmlFor="name">Full Name</label>
                            <div className="auth-input-wrapper">
                                <FiUser className="auth-input-icon" />
                                <input
                                    id="name" name="name" type="text"
                                    placeholder="Enter your full name"
                                    value={form.name} onChange={handleChange}
                                    required autoComplete="name"
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="email">Email Address</label>
                            <div className="auth-input-wrapper">
                                <FiMail className="auth-input-icon" />
                                <input
                                    id="email" name="email" type="email"
                                    placeholder="you@example.com"
                                    value={form.email} onChange={handleChange}
                                    required autoComplete="email"
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="password">Password</label>
                            <div className="auth-input-wrapper">
                                <FiLock className="auth-input-icon" />
                                <input
                                    id="password" name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="At least 6 characters"
                                    value={form.password} onChange={handleChange}
                                    required autoComplete="new-password"
                                />
                                <button type="button" className="auth-toggle-password"
                                    onClick={() => setShowPassword(!showPassword)}>
                                    {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                                </button>
                            </div>
                            {form.password && (
                                <div className="password-strength">
                                    <div className="strength-bars">
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="strength-bar"
                                                style={{ background: i <= strength.level ? strength.color : '#e5e7eb' }}
                                            />
                                        ))}
                                    </div>
                                    <span style={{ color: strength.color, fontSize: '0.75rem' }}>{strength.label}</span>
                                </div>
                            )}
                        </div>

                        <div className="auth-field">
                            <label htmlFor="confirmPassword">Confirm Password</label>
                            <div className="auth-input-wrapper">
                                <FiLock className="auth-input-icon" />
                                <input
                                    id="confirmPassword" name="confirmPassword"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Re-enter your password"
                                    value={form.confirmPassword} onChange={handleChange}
                                    required autoComplete="new-password"
                                />
                            </div>
                        </div>

                        <button type="submit" className="auth-submit-btn" disabled={loading}>
                            {loading ? (
                                <><span className="auth-spinner"></span> Creating account...</>
                            ) : (
                                'Create Account'
                            )}
                        </button>
                    </form>

                    <div className="auth-footer">
                        <p>Already have an account? <Link to={`/login${redirect !== '/' ? `?redirect=${redirect}` : ''}`}>Sign in</Link></p>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default RegisterPage;
