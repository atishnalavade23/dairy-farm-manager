import React, { useState, useEffect } from 'react';
import Layout from '../../Layouts/Layout';
import { DonutChart, LineChart } from '../../Components/CustomCharts';
import { router } from '@inertiajs/react';

export default function Index({ records, stats, pieChartData, dailyTrend, filters }) {
    // Modals & Form State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRecord, setEditingRecord] = useState(null);

    // Filters State
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');
    const [usage, setUsage] = useState(filters.usage || '');

    // Form inputs State
    const defaultFormData = {
        date: new Date().toLocaleDateString('en-CA'),
        quantity_kg: '',
        usage: 'stored',
        revenue: '0.00',
        notes: ''
    };
    const [formData, setFormData] = useState(defaultFormData);
    const [errors, setErrors] = useState({});

    // Reset revenue to 0 if usage is changed to anything other than 'sold'
    useEffect(() => {
        if (formData.usage !== 'sold') {
            setFormData(prev => ({ ...prev, revenue: '0.00' }));
        }
    }, [formData.usage]);

    const handleFilterSubmit = (e) => {
        e?.preventDefault();
        router.get('/dung', {
            start_date: startDate,
            end_date: endDate,
            usage: usage
        }, { preserveState: true });
    };

    const handleClearFilters = () => {
        setStartDate('');
        setEndDate('');
        setUsage('');
        router.get('/dung', {}, { preserveState: true });
    };

    const openAddModal = () => {
        setEditingRecord(null);
        setFormData(defaultFormData);
        setErrors({});
        setIsModalOpen(true);
    };

    const openEditModal = (rec) => {
        setEditingRecord(rec);
        setFormData({
            date: rec.date ? rec.date.substring(0, 10) : '',
            quantity_kg: rec.quantity_kg || '',
            usage: rec.usage || 'stored',
            revenue: rec.revenue || '0.00',
            notes: rec.notes || ''
        });
        setErrors({});
        setIsModalOpen(true);
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        const options = {
            onSuccess: () => {
                setIsModalOpen(false);
                setFormData(defaultFormData);
            },
            onError: (errs) => {
                setErrors(errs);
            }
        };

        if (editingRecord) {
            router.put(`/dung/${editingRecord.id}`, formData, options);
        } else {
            router.post('/dung', formData, options);
        }
    };

    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this dung collection log entry?')) {
            router.delete(`/dung/${id}`);
        }
    };

    return (
        <Layout activeTab="dung records">
            {/* Header */}
            <div className="header-wrapper">
                <div className="header-title">
                    <h1>Dung Collection & Disposal</h1>
                    <p>Track biogas generation, organic manure compost, and external organic waste sales</p>
                </div>
                <button className="btn btn-primary" onClick={openAddModal}>
                    🌱 Log Dung Collection
                </button>
            </div>

            {/* Stats Cards */}
            <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                <div className="stat-card" style={{ '--border-gradient': 'var(--primary)' }}>
                    <div className="stat-card-title">Total Dung Collected (Period)</div>
                    <div className="stat-card-value">{stats.total_collected_kg} kg</div>
                </div>
                <div className="stat-card" style={{ '--border-gradient': 'var(--secondary)' }}>
                    <div className="stat-card-title">Total Dung Revenue (Period)</div>
                    <div className="stat-card-value">Rs. {stats.total_revenue}</div>
                </div>
            </div>

            {/* Charts */}
            <div className="chart-grid">
                <div className="chart-card" style={{ height: '300px' }}>
                    <LineChart
                        title="Dung Yield vs Sales Revenue"
                        data={dailyTrend}
                        xKey="date"
                        yKeys={['Collected (kg)', 'Revenue (Rs)']}
                        colors={['#60A5FA', '#34D399']}
                    />
                </div>
                <div className="chart-card" style={{ height: '300px' }}>
                    <DonutChart
                        title="Dung Usage Allocation (kg)"
                        data={pieChartData}
                    />
                </div>
            </div>

            {/* Filter Bar */}
            <form className="filter-bar" onSubmit={handleFilterSubmit}>
                <div className="filter-group">
                    <label className="form-label" style={{ marginBottom: 0 }}>From:</label>
                    <input
                        type="date"
                        className="form-control"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                </div>

                <div className="filter-group">
                    <label className="form-label" style={{ marginBottom: 0 }}>To:</label>
                    <input
                        type="date"
                        className="form-control"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                </div>

                <div className="filter-group">
                    <select className="form-control" value={usage} onChange={(e) => setUsage(e.target.value)}>
                        <option value="">All Usage Types</option>
                        <option value="sold">Sold</option>
                        <option value="biogas">Biogas Generator</option>
                        <option value="manure">Compost / Manure</option>
                        <option value="stored">Stored</option>
                    </select>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginLeft: 'auto' }}>
                    <button type="submit" className="btn btn-secondary">Filter</button>
                    {(startDate || endDate || usage) && (
                        <button type="button" className="btn btn-danger" onClick={handleClearFilters}>Clear</button>
                    )}
                </div>
            </form>

            {/* Records List Table */}
            <div className="table-card">
                <div className="table-responsive">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Usage / Method</th>
                                <th>Quantity (kg)</th>
                                <th>Revenue Generated</th>
                                <th>Notes</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {records.map((log) => (
                                <tr key={log.id}>
                                    <td style={{ fontWeight: '600' }}>
                                        {new Date(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </td>
                                    <td>
                                        <span className={`badge badge-${log.usage === 'biogas' ? 'evening' : log.usage === 'manure' ? 'morning' : log.usage === 'sold' ? 'active' : 'deceased'}`}>
                                            {log.usage}
                                        </span>
                                    </td>
                                    <td style={{ fontWeight: '700' }}>{log.quantity_kg} kg</td>
                                    <td style={{ fontWeight: '700', color: log.revenue > 0 ? 'var(--secondary)' : 'var(--text-muted)' }}>
                                        {log.revenue > 0 ? `Rs. ${parseFloat(log.revenue).toFixed(2)}` : '—'}
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)' }}>{log.notes || '—'}</td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                            <button className="btn btn-secondary btn-icon" onClick={() => openEditModal(log)}>✏️</button>
                                            <button className="btn btn-danger btn-icon" onClick={() => handleDelete(log.id)}>🗑️</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {records.length === 0 && (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                                        No dung collection entries found in this date range.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>
                                {editingRecord ? 'Edit Dung Entry' : 'Log Dung Collection'}
                            </h2>
                            <button className="modal-close" onClick={() => setIsModalOpen(false)}>&times;</button>
                        </div>

                        <form onSubmit={handleFormSubmit}>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Date *</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        required
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    />
                                    {errors.date && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.date}</div>}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Usage / Disposal Mode *</label>
                                    <select
                                        className="form-control"
                                        value={formData.usage}
                                        onChange={(e) => setFormData({ ...formData, usage: e.target.value })}
                                    >
                                        <option value="stored">Stored</option>
                                        <option value="biogas">Biogas Generator</option>
                                        <option value="manure">Organic Manure (Compost)</option>
                                        <option value="sold">Sold (Commercial)</option>
                                    </select>
                                    {errors.usage && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.usage}</div>}
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Collected Weight (kg) *</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="0.1"
                                        className="form-control"
                                        required
                                        placeholder="e.g. 700"
                                        value={formData.quantity_kg}
                                        onChange={(e) => setFormData({ ...formData, quantity_kg: e.target.value })}
                                    />
                                    {errors.quantity_kg && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.quantity_kg}</div>}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Sales Revenue (Rs) *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        className="form-control"
                                        required
                                        disabled={formData.usage !== 'sold'}
                                        placeholder="e.g. 1500"
                                        value={formData.revenue}
                                        onChange={(e) => setFormData({ ...formData, revenue: e.target.value })}
                                    />
                                    {errors.revenue && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.revenue}</div>}
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Notes</label>
                                <textarea
                                    className="form-control"
                                    rows="3"
                                    placeholder="Enter additional remarks..."
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                />
                                {errors.notes && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.notes}</div>}
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">
                                    {editingRecord ? 'Save Changes' : 'Save Record'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </Layout>
    );
}
