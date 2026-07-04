import React, { useState } from 'react';
import Layout from '../../Layouts/Layout';
import { router } from '@inertiajs/react';

export default function Index({ animals, mothers, filters }) {
    // Form and Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAnimal, setEditingAnimal] = useState(null);
    
    // Search/filter states
    const [search, setSearch] = useState(filters.search || '');
    const [type, setType] = useState(filters.type || '');
    const [status, setStatus] = useState(filters.status || '');

    // Form inputs state
    const defaultFormData = {
        tag_number: '',
        name: '',
        type: 'cow',
        breed: '',
        gender: 'female',
        status: 'active',
        date_of_birth: '',
        mother_id: '',
        notes: ''
    };
    const [formData, setFormData] = useState(defaultFormData);
    const [errors, setErrors] = useState({});

    // Filter submit
    const handleFilterSubmit = (e) => {
        e?.preventDefault();
        router.get('/animals', { search, type, status }, { preserveState: true });
    };

    const handleClearFilters = () => {
        setSearch('');
        setType('');
        setStatus('');
        router.get('/animals', {}, { preserveState: true });
    };

    // Modal control
    const openAddModal = () => {
        setEditingAnimal(null);
        setFormData(defaultFormData);
        setErrors({});
        setIsModalOpen(true);
    };

    const openEditModal = (animal) => {
        setEditingAnimal(animal);
        setFormData({
            tag_number: animal.tag_number || '',
            name: animal.name || '',
            type: animal.type || 'cow',
            breed: animal.breed || '',
            gender: animal.gender || 'female',
            status: animal.status || 'active',
            date_of_birth: animal.date_of_birth ? animal.date_of_birth.substring(0, 10) : '',
            mother_id: animal.mother_id || '',
            notes: animal.notes || ''
        });
        setErrors({});
        setIsModalOpen(true);
    };

    // Form submission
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

        if (editingAnimal) {
            router.put(`/animals/${editingAnimal.id}`, formData, options);
        } else {
            router.post('/animals', formData, options);
        }
    };

    // Deletion
    const handleDelete = (id) => {
        if (confirm('Are you sure you want to remove this animal? All records associated with it might be affected.')) {
            router.delete(`/animals/${id}`);
        }
    };

    return (
        <Layout activeTab="animals">
            {/* Page Header */}
            <div className="header-wrapper">
                <div className="header-title">
                    <h1>Animal Management</h1>
                    <p>Track cow and buffalo tags, breeds, lineages, and health status</p>
                </div>
                <button className="btn btn-primary" onClick={openAddModal}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    Add New Animal
                </button>
            </div>

            {/* Filter Bar */}
            <form className="filter-bar" onSubmit={handleFilterSubmit}>
                <div className="filter-group" style={{ flexGrow: 1, minWidth: '200px' }}>
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search by Tag, Name or Breed..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                
                <div className="filter-group">
                    <select className="form-control" value={type} onChange={(e) => setType(e.target.value)}>
                        <option value="">All Types</option>
                        <option value="cow">Cows</option>
                        <option value="buffalo">Buffaloes</option>
                        <option value="calf">Calves</option>
                    </select>
                </div>

                <div className="filter-group">
                    <select className="form-control" value={status} onChange={(e) => setStatus(e.target.value)}>
                        <option value="">All Statuses</option>
                        <option value="active">Active</option>
                        <option value="sold">Sold</option>
                        <option value="deceased">Deceased</option>
                    </select>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="submit" className="btn btn-secondary" style={{ padding: '0.75rem 1.25rem' }}>Filter</button>
                    {(search || type || status) && (
                        <button type="button" className="btn btn-danger" onClick={handleClearFilters} style={{ padding: '0.75rem 1.25rem' }}>Clear</button>
                    )}
                </div>
            </form>

            {/* Animal Records Table */}
            <div className="table-card">
                <div className="table-responsive">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Tag Number</th>
                                <th>Name</th>
                                <th>Type</th>
                                <th>Breed</th>
                                <th>Gender</th>
                                <th>Age / DOB</th>
                                <th>Status</th>
                                <th>Mother</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {animals.map((animal) => {
                                const age = animal.date_of_birth 
                                    ? Math.floor((new Date() - new Date(animal.date_of_birth)) / (1000 * 60 * 60 * 24 * 365.25)) 
                                    : null;
                                
                                return (
                                    <tr key={animal.id}>
                                        <td style={{ fontWeight: '700', fontSize: '0.95rem' }}>{animal.tag_number}</td>
                                        <td>{animal.name || '—'}</td>
                                        <td>
                                            <span className="badge badge-sold">
                                                {animal.type}
                                            </span>
                                        </td>
                                        <td>{animal.breed || '—'}</td>
                                        <td style={{ textTransform: 'capitalize' }}>{animal.gender}</td>
                                        <td>
                                            {animal.date_of_birth 
                                                ? `${new Date(animal.date_of_birth).toLocaleDateString()} (${age > 0 ? `${age} yrs` : '<1 yr'})`
                                                : '—'
                                            }
                                        </td>
                                        <td>
                                            <span className={`badge badge-${animal.status}`}>
                                                {animal.status}
                                            </span>
                                        </td>
                                        <td>{animal.mother ? animal.mother.tag_number : '—'}</td>
                                        <td style={{ textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                                <button 
                                                    className="btn btn-secondary btn-icon" 
                                                    onClick={() => openEditModal(animal)}
                                                    title="Edit Animal"
                                                >
                                                    ✏️
                                                </button>
                                                <button 
                                                    className="btn btn-danger btn-icon" 
                                                    onClick={() => handleDelete(animal.id)}
                                                    title="Delete Animal"
                                                >
                                                    🗑️
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {animals.length === 0 && (
                                <tr>
                                    <td colSpan="9" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                                        No animal records found matching your filters.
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
                                {editingAnimal ? `Edit Animal: ${editingAnimal.tag_number}` : 'Add New Animal'}
                            </h2>
                            <button className="modal-close" onClick={() => setIsModalOpen(false)}>&times;</button>
                        </div>

                        <form onSubmit={handleFormSubmit}>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Tag Number *</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        required
                                        placeholder="e.g. COW-045"
                                        value={formData.tag_number}
                                        onChange={(e) => setFormData({ ...formData, tag_number: e.target.value })}
                                    />
                                    {errors.tag_number && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.tag_number}</div>}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Ganga"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                    {errors.name && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.name}</div>}
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Animal Type *</label>
                                    <select
                                        className="form-control"
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    >
                                        <option value="cow">Cow</option>
                                        <option value="buffalo">Buffalo</option>
                                        <option value="calf">Calf</option>
                                    </select>
                                    {errors.type && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.type}</div>}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Breed</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Gir / Murrah"
                                        value={formData.breed}
                                        onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                                    />
                                    {errors.breed && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.breed}</div>}
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Gender *</label>
                                    <select
                                        className="form-control"
                                        value={formData.gender}
                                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                    >
                                        <option value="female">Female</option>
                                        <option value="male">Male</option>
                                    </select>
                                    {errors.gender && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.gender}</div>}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Status *</label>
                                    <select
                                        className="form-control"
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    >
                                        <option value="active">Active</option>
                                        <option value="sold">Sold</option>
                                        <option value="deceased">Deceased</option>
                                    </select>
                                    {errors.status && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.status}</div>}
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Date of Birth</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        value={formData.date_of_birth}
                                        onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                                    />
                                    {errors.date_of_birth && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.date_of_birth}</div>}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Mother (Cow/Buffalo)</label>
                                    <select
                                        className="form-control"
                                        value={formData.mother_id}
                                        onChange={(e) => setFormData({ ...formData, mother_id: e.target.value })}
                                    >
                                        <option value="">None / Unknown</option>
                                        {mothers.map((m) => (
                                            <option key={m.id} value={m.id}>
                                                {m.tag_number} ({m.name || m.type})
                                            </option>
                                        ))}
                                    </select>
                                    {errors.mother_id && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.mother_id}</div>}
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Notes</label>
                                <textarea
                                    className="form-control"
                                    rows="3"
                                    placeholder="Enter health history or characteristics..."
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                />
                                {errors.notes && <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.notes}</div>}
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">
                                    {editingAnimal ? 'Save Changes' : 'Add Animal'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </Layout>
    );
}
