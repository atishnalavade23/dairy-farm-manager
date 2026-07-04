import React from 'react';
import { useForm, Link } from '@inertiajs/react';

export default function Login() {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/login', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            background: 'radial-gradient(circle at 10% 20%, rgba(6, 9, 19, 1) 0%, rgba(13, 20, 35, 1) 90%)',
            padding: '1rem',
            fontFamily: "'Outfit', sans-serif"
        }}>
            <div style={{
                width: '100%',
                maxWidth: '420px',
                backgroundColor: 'rgba(17, 25, 40, 0.75)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: '16px',
                padding: '2.5rem',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)'
            }}>
                {/* Logo / Header */}
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{
                        width: '50px',
                        height: '50px',
                        background: 'linear-gradient(135deg, #34D399, #10B981)',
                        color: '#060913',
                        borderRadius: '12px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.75rem',
                        marginBottom: '0.75rem',
                        boxShadow: '0 4px 14px rgba(52, 211, 153, 0.25)'
                    }}>🐄</div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#fff' }}>Welcome Back</h1>
                    <p style={{ fontSize: '0.85rem', color: '#9CA3AF', marginTop: '0.25rem' }}>
                        Sign in to manage your dairy herd operations
                    </p>
                </div>

                <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {/* Email Input */}
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontWeight: '600' }}>Email Address</label>
                        <input
                            type="email"
                            className="form-control"
                            required
                            placeholder="yourname@dairy.com"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                        />
                        {errors.email && (
                            <div style={{ color: '#EF4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                                {errors.email}
                            </div>
                        )}
                    </div>

                    {/* Password Input */}
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontWeight: '600' }}>Password</label>
                        <input
                            type="password"
                            className="form-control"
                            required
                            placeholder="••••••••"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                        />
                        {errors.password && (
                            <div style={{ color: '#EF4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                                {errors.password}
                            </div>
                        )}
                    </div>

                    {/* Remember Me checkbox */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: '#9CA3AF' }}>
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                style={{
                                    accentColor: '#34D399',
                                    width: '15px',
                                    height: '15px',
                                    cursor: 'pointer'
                                }}
                            />
                            Remember me
                        </label>
                    </div>

                    {/* Action Button */}
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={processing}
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            fontSize: '0.95rem',
                            fontWeight: '700',
                            marginTop: '0.5rem'
                        }}
                    >
                        {processing ? 'Signing In...' : 'Sign In'}
                    </button>
                </form>

                {/* Footer Links */}
                <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: '#9CA3AF' }}>
                    Don't have an account?{' '}
                    <Link href="/register" style={{ color: '#34D399', textDecoration: 'none', fontWeight: '600' }}>
                        Register Farm
                    </Link>
                </div>
            </div>
        </div>
    );
}
