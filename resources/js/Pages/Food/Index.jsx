import React, { useState } from 'react';
import Layout from '../../Layouts/Layout';
import { DonutChart, StackedBarChart } from '../../Components/CustomCharts';
import { router } from '@inertiajs/react';

export default function Index({ logs, stats, pieChartData, dailyFoodData, filters }) {
    // Modals & Form State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLog, setEditingLog] = useState(null);

    // Filters State
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');
    const [foodType, setFoodType] = useState(filters.food_type || '');

    // Form inputs State
    const defaultFormData = {
        date: new Date().toLocaleDateString('en-CA'),
        food_type: 'Green Food',
        quantity_kg: '',
        cost: '',
        notes: ''
    };
    const [formData, setFormData] = useState(defaultFormData);
    const [errors, setErrors] = useState({});

    // Predefined feed types
    const feedTypes = ['Green Food', 'Sarki Pend', 'Gahu Bhussa', 'Goli Pend', 'Barli'];

    const handleFilterSubmit = (e) => {
        e?.preventDefault();
        router.get('/food', {
            start_date: startDate,
            end_date: endDate,
            food_type: foodType
        }, { preserveState: true });
    };

    const handleClearFilters = () => {
        setStartDate('');
        setEndDate('');
        setFoodType('');
        router.get('/food', {}, { preserveState: true });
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
            date: log.date ? log.date.substring(0, 10) : '',
            food_type: log.food_type || 'Dry Fodder',
            quantity_kg: log.quantity_kg || '',
            cost: log.cost || '',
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
            router.put(`/food/${editingLog.id}`, formData, options);
        } else {
            router.post('/food', formData, options);
        }
    };

    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this food log entry?')) {
            router.delete(`/food/${id}`);
        }
    };

    return (
        <Layout activeTab="food & feed">
            {/* Header */}
            <div className="header-wrapper">
                <div className="header-title">
                    <h1>Feed & Nutrition Logging</h1>
                    <p>Track fodder usage and protein mix inventory costs</p>
                </div>
                <button className="btn btn-primary" onClick={openAddModal}>
                    🌾 Log Food Consumption
                </button>
            </div>

            {/* Quick Summary Widgets */}
            <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                <div className="stat-card" style={{ '--border-gradient': 'var(--primary)' }}>
                    <div className="stat-card-title">Total Feed Consumed (Period)</div>
                    <div className="stat-card-value">{stats.total_quantity_kg} kg</div>
                </div>
                <div className="stat-card" style={{ '--border-gradient': 'var(--secondary)' }}>
                    <div className="stat-card-title">Total Feed Cost (Period)</div>
                    <div className="stat-card-value">Rs. {stats.total_cost}</div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="chart-grid">
                <div className="chart-card" style={{ height: '300px' }}>
                    <StackedBarChart
                        title="Fodder & Feed Consumption Trend"
                        data={dailyFoodData}
                        xKey="date"
                        keys={['Green Food', 'Sarki Pend', 'Gahu Bhussa', 'Goli Pend', 'Barli']}
                        colors={['#10B981', '#3B82F6', '#F59E0B', '#A78BFA', '#EC4899']}
                    />
                </div>
                <div className="chart-card" style={{ height: '300px' }}>
                    <DonutChart
                        title="Feed Type Distribution (kg)"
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
                    <select className="form-control" value={foodType} onChange={(e) => setFoodType(e.target.value)}>
                        <option value="">All Feed Types</option>
                        {feedTypes.map((type) => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginLeft: 'auto' }}>
                    <button type="submit" className="btn btn-secondary">Filter</button>
                    {(startDate || endDate || foodType) && (
                        <button type="button" className="btn btn-danger" onClick={handleClearFilters}>Clear</button>
                    )}
                </div>
            </form>

            {/* Logs List Table */}
            <div className="table-card">
                <div className="table-responsive">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Feed Type</th>
                                <th>Quantity (kg)</th>
                                <th>Cost (Rs)</th>
                                <th>Notes</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.map((log) => (
                                <tr key={log.id}>
                                    <td style={{ fontWeight: '600' }}>
                                        {new Date(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </td>
                                    <td>
                                        <span className="badge badge-sold">
                                            {log.food_type}
                                        </span>
                                    </td>
                                    <td style={{ fontWeight: '700' }}>{log.quantity_kg} kg</td>
                                    <td style={{ fontWeight: '700', color: 'var(--danger)' }}>Rs. {parseFloat(log.cost).toFixed(2)}</td>
                                    <td style={{ color: 'var(--text-secondary)' }}>{log.notes || '—'}</td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                            <button className="btn btn-secondary btn-icon" onClick={() => openEditModal(log)}>✏️</button>
                                            <button className="btn btn-danger btn-icon" onClick={() => handleDelete(log.id)}>🗑️</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {logs.length === 0 && (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                                        No feed consumption logs found in this date range.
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
                                {editingLog ? 'Edit Feed Log' : 'Log Food Consumption'}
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
                                    <label className="form-label">Feed Type *</label>
                                    <select
                                        className="form-control"
                                        value={formData.food_type}
                                        onChange={(e) => setFormData({ ...formData, food_type: e.target.value })}
                                    >
                                        {feedTypes.map((type) => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </select>
                                    {errors.food_type && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.food_type}</div>}
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Quantity (kg) *</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="0.1"
                                        className="form-control"
                                        required
                                        placeholder="e.g. 150"
                                        value={formData.quantity_kg}
                                        onChange={(e) => setFormData({ ...formData, quantity_kg: e.target.value })}
                                    />
                                    {errors.quantity_kg && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.quantity_kg}</div>}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Total Cost (Rs.) *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        className="form-control"
                                        required
                                        placeholder="e.g. 1200"
                                        value={formData.cost}
                                        onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                                    />
                                    {errors.cost && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.cost}</div>}
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Notes</label>
                                <textarea
                                    className="form-control"
                                    rows="3"
                                    placeholder="Enter details like feed vendor, inventory notes..."
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                />
                                {errors.notes && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.notes}</div>}
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">
                                    {editingLog ? 'Save Log' : 'Save Feed Record'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </Layout>
    );
}
