import React, { useState } from 'react';
import Layout from '../../Layouts/Layout';
import { DonutChart } from '../../Components/CustomCharts';
import { router } from '@inertiajs/react';

export default function Index({ expenses, stats, chartData, filters }) {
    // Modals & Form State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingExpense, setEditingExpense] = useState(null);

    // Filters State
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');
    const [category, setCategory] = useState(filters.category || '');
    const [search, setSearch] = useState(filters.search || '');

    // Form inputs State
    const defaultFormData = {
        date: new Date().toLocaleDateString('en-CA'),
        category: 'labor',
        amount: '',
        description: '',
        notes: ''
    };
    const [formData, setFormData] = useState(defaultFormData);
    const [errors, setErrors] = useState({});

    // Unique categories from controller or pre-defined
    const categoriesList = ['labor', 'utility', 'medicine', 'maintenance', 'feed', 'other'];

    const handleFilterSubmit = (e) => {
        e?.preventDefault();
        router.get('/expenses', {
            start_date: startDate,
            end_date: endDate,
            category: category,
            search: search
        }, { preserveState: true });
    };

    const handleClearFilters = () => {
        setStartDate('');
        setEndDate('');
        setCategory('');
        setSearch('');
        router.get('/expenses', {}, { preserveState: true });
    };

    const openAddModal = () => {
        setEditingExpense(null);
        setFormData(defaultFormData);
        setErrors({});
        setIsModalOpen(true);
    };

    const openEditModal = (expense) => {
        setEditingExpense(expense);
        setFormData({
            date: expense.date ? expense.date.substring(0, 10) : '',
            category: expense.category || 'labor',
            amount: expense.amount || '',
            description: expense.description || '',
            notes: expense.notes || ''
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

        if (editingExpense) {
            router.put(`/expenses/${editingExpense.id}`, formData, options);
        } else {
            router.post('/expenses', formData, options);
        }
    };

    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this expense record?')) {
            router.delete(`/expenses/${id}`);
        }
    };

    return (
        <Layout activeTab="expenses">
            {/* Header */}
            <div className="header-wrapper">
                <div className="header-title">
                    <h1>Expense Log</h1>
                    <p>Monitor labor, utilities, medical care, maintenance, and feed expenses</p>
                </div>
                <button className="btn btn-primary" onClick={openAddModal}>
                    💸 Log Expense
                </button>
            </div>

            {/* Stats Cards */}
            <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                <div className="stat-card" style={{ '--border-gradient': '#F87171' }}>
                    <div className="stat-card-title">Direct Expenses (Period)</div>
                    <div className="stat-card-value">Rs. {stats.direct_expenses}</div>
                </div>
                <div className="stat-card" style={{ '--border-gradient': '#F59E0B' }}>
                    <div className="stat-card-title">Feed/Food Cost (Period)</div>
                    <div className="stat-card-value">Rs. {stats.feed_expenses}</div>
                </div>
                <div className="stat-card" style={{ '--border-gradient': '#A78BFA' }}>
                    <div className="stat-card-title">Total Operational Cost</div>
                    <div className="stat-card-value">Rs. {stats.total_expenses}</div>
                </div>
            </div>

            {/* Category Breakdown Donut Chart */}
            <div className="chart-card" style={{ marginBottom: '2rem', height: '280px' }}>
                <DonutChart
                    title="Expense Allocation Breakdown (Direct + Feed)"
                    data={chartData}
                />
            </div>

            {/* Filter Bar */}
            <form className="filter-bar" onSubmit={handleFilterSubmit}>
                <div className="filter-group" style={{ flexGrow: 1, minWidth: '150px' }}>
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search description..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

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
                    <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value)}>
                        <option value="">All Categories</option>
                        {categoriesList.map((cat) => (
                            <option key={cat} value={cat}>{cat.toUpperCase()}</option>
                        ))}
                    </select>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="submit" className="btn btn-secondary">Filter</button>
                    {(startDate || endDate || category || search) && (
                        <button type="button" className="btn btn-danger" onClick={handleClearFilters}>Clear</button>
                    )}
                </div>
            </form>

            {/* Expenses Records Table */}
            <div className="table-card">
                <div className="table-responsive">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Category</th>
                                <th>Description</th>
                                <th>Amount</th>
                                <th>Notes</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {expenses.map((exp) => (
                                <tr key={exp.id}>
                                    <td style={{ fontWeight: '600' }}>
                                        {new Date(exp.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </td>
                                    <td>
                                        <span className="badge badge-evening" style={{ textTransform: 'uppercase' }}>
                                            {exp.category}
                                        </span>
                                    </td>
                                    <td>{exp.description}</td>
                                    <td style={{ fontWeight: '700', color: 'var(--danger)', fontSize: '1rem' }}>Rs. {parseFloat(exp.amount).toFixed(2)}</td>
                                    <td style={{ color: 'var(--text-secondary)' }}>{exp.notes || '—'}</td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                            <button className="btn btn-secondary btn-icon" onClick={() => openEditModal(exp)}>✏️</button>
                                            <button className="btn btn-danger btn-icon" onClick={() => handleDelete(exp.id)}>🗑️</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {expenses.length === 0 && (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                                        No expense logs found in this date range.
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
                                {editingExpense ? 'Edit Expense Record' : 'Log Expense'}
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
                                    <label className="form-label">Category *</label>
                                    <select
                                        className="form-control"
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    >
                                        {categoriesList.map((cat) => (
                                            <option key={cat} value={cat}>{cat.toUpperCase()}</option>
                                        ))}
                                    </select>
                                    {errors.category && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.category}</div>}
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Amount (Rs.) *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        className="form-control"
                                        required
                                        placeholder="e.g. 500"
                                        value={formData.amount}
                                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                    />
                                    {errors.amount && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.amount}</div>}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Description *</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        required
                                        placeholder="e.g. Vet checkup / Shed repairs"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    />
                                    {errors.description && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.description}</div>}
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Notes</label>
                                <textarea
                                    className="form-control"
                                    rows="3"
                                    placeholder="Enter additional details..."
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                />
                                {errors.notes && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.notes}</div>}
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">
                                    {editingExpense ? 'Save Changes' : 'Log Expense'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </Layout>
    );
}
