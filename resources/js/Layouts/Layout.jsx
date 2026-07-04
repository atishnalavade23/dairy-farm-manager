import React, { useState, useEffect } from 'react';
import { Link, usePage, router } from '@inertiajs/react';

export default function Layout({ children, activeTab }) {
    const { flash, auth } = usePage().props;
    const [toast, setToast] = useState(null);

    // Monitor flash messages
    useEffect(() => {
        if (flash?.success) {
            setToast({ type: 'success', message: flash.success });
            const timer = setTimeout(() => setToast(null), 4000);
            return () => clearTimeout(timer);
        } else if (flash?.error) {
            setToast({ type: 'error', message: flash.error });
            const timer = setTimeout(() => setToast(null), 4000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    // Handle logout action
    const handleLogout = (e) => {
        e.preventDefault();
        router.post('/logout');
    };

    // Navigation Menu Items
    const menuItems = [
        {
            name: 'Dashboard',
            url: '/',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="9" />
                    <rect x="14" y="3" width="7" height="5" />
                    <rect x="14" y="12" width="7" height="9" />
                    <rect x="3" y="16" width="7" height="5" />
                </svg>
            )
        },
        {
            name: 'Animals',
            url: '/animals',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2a10 10 0 0 0-10 10c0 5.523 4.477 10 10 10s10-4.477 10-10A10 10 0 0 0 12 2z" />
                    <path d="M12 6a6 6 0 0 0-6 6c0 3.314 2.686 6 6 6s6-2.686 6-6a6 6 0 0 0-6-6z" />
                    <circle cx="12" cy="12" r="2" />
                </svg>
            )
        },
        {
            name: 'Milk Production',
            url: '/milk',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
            )
        },
        {
            name: 'Expenses',
            url: '/expenses',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="1" x2="12" y2="23"></line>
                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                </svg>
            )
        },
        {
            name: 'Food & Feed',
            url: '/food',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                </svg>
            )
        },
        {
            name: 'Dung Records',
            url: '/dung',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
            )
        }
    ];

    return (
        <div className="app-container">
            {/* Toast Alerts */}
            {toast && (
                <div className="toast-container">
                    <div className={`toast toast-${toast.type}`}>
                        <span>{toast.message}</span>
                        <button className="modal-close" onClick={() => setToast(null)}>&times;</button>
                    </div>
                </div>
            )}

            {/* Sidebar Navigation */}
            <aside className="sidebar">
                <div className="logo-section">
                    <div className="logo-icon">🐄</div>
                    <span className="logo-text">DairyManager</span>
                </div>
                
                <nav style={{ flexGrow: 1 }}>
                    <ul className="nav-menu">
                        {menuItems.map((item, index) => (
                            <li key={index} className={`nav-item ${activeTab === item.name.toLowerCase() ? 'active' : ''}`}>
                                <Link href={item.url}>
                                    {item.icon}
                                    <span>{item.name}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Authenticated User Profile Summary at bottom */}
                {auth?.user && (
                    <div style={{
                        marginTop: 'auto',
                        paddingTop: '1rem',
                        borderTop: '1px solid var(--border-color)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.75rem'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '50%',
                                backgroundColor: 'var(--primary)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyCenter: 'center',
                                color: '#000',
                                fontWeight: '700',
                                fontSize: '0.85rem',
                                paddingLeft: '9px' // simple visual center
                            }}>
                                {auth.user.name.charAt(0).toUpperCase()}
                            </div>
                            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                <div style={{ fontSize: '0.85rem', fontWeight: '600', color: '#fff' }}>{auth.user.name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{auth.user.email}</div>
                            </div>
                        </div>
                        <button 
                            onClick={handleLogout}
                            className="btn btn-danger"
                            style={{ width: '100%', padding: '0.5rem', fontSize: '0.8rem', justifyContent: 'center' }}
                        >
                            🚪 Sign Out
                        </button>
                    </div>
                )}
            </aside>

            {/* Main Application Area */}
            <main className="main-content">
                {children}
            </main>
        </div>
    );
}
