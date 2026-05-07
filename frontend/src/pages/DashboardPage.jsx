import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useRecords } from '../hooks/useRecords';

function DashboardPage() {
  const { user, logout } = useAuth();
  const { records, loading, error, createRecord, updateRecord, deleteRecord } = useRecords();
  const navigate = useNavigate();

  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [formError, setFormError] = useState('');

  const categories = ['Work', 'Personal', 'Finance', 'Health', 'Education', 'Other'];
  const priorities = ['Low', 'Medium', 'High', 'Critical'];

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setCategory('');
    setPriority('');
    setFormError('');
  };

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Title is required');
      return;
    }

    try {
      if (editingId) {
        await updateRecord(editingId, { title, description, category, priority });
        showSuccess('Record updated successfully');
      } else {
        await createRecord({ title, description, category, priority });
        showSuccess('Record created successfully');
      }
      resetForm();
    } catch (err) {
      setFormError(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    setTitle(record.title);
    setDescription(record.description || '');
    setCategory(record.category || '');
    setPriority(record.priority || '');
    setFormError('');
    setSuccessMsg('');
  };

  const handleDelete = async (id) => {
    try {
      await deleteRecord(id);
      showSuccess('Record deleted successfully');
      if (editingId === id) resetForm();
    } catch (err) {
      setFormError(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard">
      <nav className="top-nav">
        <h1>My CRUD App</h1>
        <div className="nav-right">
          <span>Hello, {user?.first_name}</span>
          <button onClick={handleSignOut} className="btn-logout">Sign Out</button>
        </div>
      </nav>

      <div className="dashboard-content">
        <section className="form-section">
          <h2>{editingId ? 'Edit Record' : 'Add New Record'}</h2>

          {successMsg && <div className="success-message">{successMsg}</div>}
          {formError && <div className="error-message">{formError}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="title">Title *</label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Record title"
              />
            </div>
            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional description"
                rows="3"
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="category">Category</label>
                <select id="category" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="">Select category</option>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="priority">Priority</label>
                <select id="priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
                  <option value="">Select priority</option>
                  {priorities.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingId ? 'Update' : 'Save'}
              </button>
              {editingId && (
                <button type="button" className="btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="records-section">
          <h2>Your Records</h2>

          {loading && <div className="spinner">Loading...</div>}
          {error && <div className="error-message">{error}</div>}

          {!loading && records.length === 0 && (
            <p className="empty-state">No records yet. Create your first record above!</p>
          )}

          {!loading && records.length > 0 && (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Created Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => (
                    <tr key={record.id}>
                      <td>{record.title}</td>
                      <td>{record.category || '—'}</td>
                      <td>
                        <span className={`priority-badge priority-${(record.priority || '').toLowerCase()}`}>
                          {record.priority || '—'}
                        </span>
                      </td>
                      <td>{new Date(record.created_at).toLocaleDateString()}</td>
                      <td className="actions">
                        <button className="btn-edit" onClick={() => handleEdit(record)}>Edit</button>
                        <button className="btn-delete" onClick={() => handleDelete(record.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default DashboardPage;
