import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Search, UserPlus, Sparkles } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import UserTable from '../components/UserTable';
import UserForm from '../components/UserForm';
import { fetchUsers, createUser, updateUser, deleteUser } from '../services/api';
import PageTransition from '../components/animations/PageTransition';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    if (searchParams.get('create') === '1') {
      setCurrentUser(null);
      setIsFormOpen(true);
      searchParams.delete('create');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await fetchUsers();
      setUsers(data);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (userData) => {
    try {
      if (currentUser) {
        await updateUser(currentUser._id, userData);
        toast.success('User updated successfully');
      } else {
        await createUser(userData);
        toast.success('User created successfully');
      }
      setIsFormOpen(false);
      setCurrentUser(null);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save user');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await deleteUser(id);
      toast.success('User deleted successfully');
      loadUsers();
    } catch (err) {
      toast.error('Failed to delete user');
    }
  };

  const handleEdit = (user) => {
    setCurrentUser(user);
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    setCurrentUser(null);
    setIsFormOpen(true);
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <PageTransition className="page-container">
      <div className="page-header">
        <div>
          <h1>User Registry</h1>
          <p className="subtitle">Track, update, and monitor all registered entities in real time.</p>
        </div>
        <button onClick={handleAddNew} className="btn btn-primary">
          <UserPlus size={18} /> Register New Entity
        </button>
      </div>

      <div className="card guidance-card" style={{ marginBottom: '1rem' }}>
        <p className="subtitle" style={{ margin: 0 }}>
          <Sparkles size={14} style={{ verticalAlign: 'text-top', marginRight: '0.35rem' }} />
          Tip: Use `Ctrl+K` to run commands, jump between modules, or inspect a user instantly.
        </p>
      </div>

      <div className="toolbar">
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="skeleton-stack">
          <div className="skeleton-line" style={{ width: '55%' }} />
          <div className="skeleton-block" style={{ height: '240px' }} />
          <div className="skeleton-block" style={{ height: '240px' }} />
        </div>
      ) : (
        <>
          {users.length === 0 && (
            <div className="card empty-state-panel">
              <h3>No entities detected</h3>
              <p>No entities detected - initialize your first user to bring the registry online.</p>
              <button onClick={handleAddNew} className="btn btn-primary">
                <UserPlus size={16} /> Create your first user
              </button>
            </div>
          )}
          <UserTable 
            users={filteredUsers}
            onEdit={handleEdit}
            onDelete={handleDelete}
            emptyContent={searchTerm ? 'No entities matched this signal. Try another identifier.' : 'No entities detected - initialize your first user.'}
          />
        </>
      )}

      {isFormOpen && (
        <UserForm 
          currentUser={currentUser} 
          onSave={handleSave} 
          onCancel={() => setIsFormOpen(false)} 
        />
      )}
    </PageTransition>
  );
};

export default Users;
