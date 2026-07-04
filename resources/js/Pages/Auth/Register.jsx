import React from 'react';
import { useForm, Link } from '@inertiajs/react';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/register', {
            onFinish: () => reset('password', 'password_confirmation'),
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
                maxWidth: '440px',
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
                    <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#fff' }}>Register Your Farm</h1>
                    <p style={{ fontSize: '0.85rem', color: '#9CA3AF', marginTop: '0.25rem' }}>
                        Set up your administrator profile to begin
                    </p>
                </div>

                <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                    {/* Name Input */}
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontWeight: '600' }}>Admin Full Name</label>
                        <input
                            type="text"
                            className="form-control"
                            required
                            placeholder="e.g. John Doe"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                        />
                        {errors.name && (
                            <div style={{ color: '#EF4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                                {errors.name}
                            </div>
                        )}
                    </div>

                    {/* Email Input */}
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontWeight: '600' }}>Email Address</label>
                        <input
                            type="email"
                            className="form-control"
                            required
                            placeholder="e.g. john@dairy.com"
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
                            placeholder="Minimum 8 characters"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                        />
                        {errors.password && (
                            <div style={{ color: '#EF4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                                {errors.password}
                            </div>
                        )}
                    </div>

                    {/* Password Confirmation */}
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontWeight: '600' }}>Confirm Password</label>
                        <input
                            type="password"
                            className="form-control"
                            required
                            placeholder="Re-enter password"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                        />
                        {errors.password_confirmation && (
                            <div style={{ color: '#EF4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                                {errors.password_confirmation}
                            </div>
                        )}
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
                        {processing ? 'Creating Account...' : 'Register Farm'}
                    </button>
                </form>

                {/* Footer Links */}
                <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: '#9CA3AF' }}>
                    Already registered?{' '}
                    <Link href="/login" style={{ color: '#34D399', textDecoration: 'none', fontWeight: '600' }}>
                        Sign In
                    </Link>
                </div>
            </div>
        </div>
    );
}
