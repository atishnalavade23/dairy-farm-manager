import React, { useState } from 'react';
import Layout from '../../Layouts/Layout';
import { LineChart } from '../../Components/CustomCharts';
import { router } from '@inertiajs/react';

export default function Index({ records, animals, dailyTotals, filters }) {
    // Modals & Forms State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLog, setEditingLog] = useState(null);

    // Filters State
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');
    const [animalId, setAnimalId] = useState(filters.animal_id || '');
    const [session, setSession] = useState(filters.session || '');

    // Form input State
    const defaultFormData = {
        animal_id: '',
        date: new Date().toLocaleDateString('en-CA'),
        session: 'morning',
        quantity: '',
        notes: ''
    };
    const [formData, setFormData] = useState(defaultFormData);
    const [errors, setErrors] = useState({});

    // Calculations
    const totalYield = records.reduce((acc, curr) => acc + parseFloat(curr.quantity), 0);
    const averageYield = records.length > 0 ? (totalYield / new Set(records.map(r => r.date)).size).toFixed(1) : 0;

    const handleFilterSubmit = (e) => {
        e?.preventDefault();
        router.get('/milk', {
            start_date: startDate,
            end_date: endDate,
            animal_id: animalId,
            session: session
        }, { preserveState: true });
    };

    const handleClearFilters = () => {
        setStartDate('');
        setEndDate('');
        setAnimalId('');
        setSession('');
        router.get('/milk', {}, { preserveState: true });
    };

    const openAddModal = () => {
        setEditingLog(null);
        setFormData(defaultFormData);
        setErrors({});
        setIsModalOpen(true);
    };

    const openEditModal = (log) => {
        setEditingLog(log);
        setFormData({
            animal_id: log.animal_id || '',
            date: log.date ? log.date.substring(0, 10) : '',
            session: log.session || 'morning',
            quantity: log.quantity || '',
            notes: log.notes || ''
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

        if (editingLog) {
            router.put(`/milk/${editingLog.id}`, formData, options);
        } else {
            router.post('/milk', formData, options);
        }
    };

    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this milk yield entry?')) {
            router.delete(`/milk/${id}`);
        }
    };

    return (
        <Layout activeTab="milk production">
            {/* Header */}
            <div className="header-wrapper">
                <div className="header-title">
                    <h1>Milk Production Logging</h1>
                    <p>Track daily morning and evening yields per animal</p>
                </div>
                <button className="btn btn-primary" onClick={openAddModal}>
                    🥛 Log Milk Yield
                </button>
            </div>

            {/* Quick Summary Widgets */}
            <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                <div className="stat-card" style={{ '--border-gradient': 'var(--primary)' }}>
                    <div className="stat-card-title">Total Production (Period)</div>
                    <div className="stat-card-value">{totalYield.toFixed(1)} L</div>
                </div>
                <div className="stat-card" style={{ '--border-gradient': 'var(--secondary)' }}>
                    <div className="stat-card-title">Average Daily Yield</div>
                    <div className="stat-card-value">{averageYield} L/day</div>
                </div>
                <div className="stat-card" style={{ '--border-gradient': 'var(--info)' }}>
                    <div className="stat-card-title">Total Records Logged</div>
                    <div className="stat-card-value">{records.length} Entries</div>
                </div>
            </div>

            {/* Production History Line Chart */}
            <div className="chart-card" style={{ marginBottom: '2rem', height: '300px' }}>
                <LineChart
                    title="Daily Production History"
                    data={dailyTotals}
                    xKey="date"
                    yKeys={['Quantity']}
                    colors={['#34D399']}
                    yUnit=" L"
                />
            </div>

            {/* Filters Box */}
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
                    <select className="form-control" value={animalId} onChange={(e) => setAnimalId(e.target.value)}>
                        <option value="">All Animals</option>
                        {animals.map((a) => (
                            <option key={a.id} value={a.id}>{a.tag_number} ({a.name || a.type})</option>
                        ))}
                    </select>
                </div>

                <div className="filter-group">
                    <select className="form-control" value={session} onChange={(e) => setSession(e.target.value)}>
                        <option value="">All Sessions</option>
                        <option value="morning">Morning</option>
                        <option value="evening">Evening</option>
                    </select>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginLeft: 'auto' }}>
                    <button type="submit" className="btn btn-secondary">Filter</button>
                    {(startDate || endDate || animalId || session) && (
                        <button type="button" className="btn btn-danger" onClick={handleClearFilters}>Clear</button>
                    )}
                </div>
            </form>

            {/* Milk Records List */}
            <div className="table-card">
                <div className="table-responsive">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Animal Tag</th>
                                <th>Type</th>
                                <th>Session</th>
                                <th>Quantity (L)</th>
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
                                    <td style={{ fontWeight: '700' }}>{log.animal ? log.animal.tag_number : 'General'}</td>
                                    <td style={{ textTransform: 'capitalize' }}>{log.animal ? log.animal.type : '—'}</td>
                                    <td>
                                        <span className={`badge badge-${log.session}`}>
                                            {log.session}
                                        </span>
                                    </td>
                                    <td style={{ fontWeight: '700', color: 'var(--primary)', fontSize: '1rem' }}>{log.quantity} L</td>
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
                                    <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                                        No milk yields logged in this date range.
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
                                {editingLog ? 'Edit Milk Entry' : 'Log Milk Yield'}
                            </h2>
                            <button className="modal-close" onClick={() => setIsModalOpen(false)}>&times;</button>
                        </div>

                        <form onSubmit={handleFormSubmit}>
                            <div className="form-group">
                                <label className="form-label">Select Animal</label>
                                <select
                                    className="form-control"
                                    value={formData.animal_id}
                                    onChange={(e) => setFormData({ ...formData, animal_id: e.target.value })}
                                >
                                    <option value="">General Log / Herd Level</option>
                                    {animals.map((a) => (
                                        <option key={a.id} value={a.id}>
                                            {a.tag_number} ({a.name || a.type})
                                        </option>
                                    ))}
                                </select>
                                {errors.animal_id && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.animal_id}</div>}
                            </div>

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
                                    <label className="form-label">Session *</label>
                                    <select
                                        className="form-control"
                                        value={formData.session}
                                        onChange={(e) => setFormData({ ...formData, session: e.target.value })}
                                    >
                                        <option value="morning">Morning</option>
                                        <option value="evening">Evening</option>
                                    </select>
                                    {errors.session && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.session}</div>}
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Quantity in Liters *</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    min="0.1"
                                    max="100"
                                    className="form-control"
                                    required
                                    placeholder="e.g. 8.5"
                                    value={formData.quantity}
                                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                />
                                {errors.quantity && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.quantity}</div>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Notes</label>
                                <textarea
                                    className="form-control"
                                    rows="3"
                                    placeholder="e.g. Normal yield / Vet inspection today..."
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                />
                                {errors.notes && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.notes}</div>}
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">
                                    {editingLog ? 'Save Log' : 'Save Yield'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </Layout>
    );
}
