import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Search, UserPlus, Loader2 } from 'lucide-react';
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

  useEffect(() => {
    loadUsers();
  }, []);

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
          <h1>User Management</h1>
          <p className="subtitle">Manage your team members and their account permissions here.</p>
        </div>
        <button onClick={handleAddNew} className="btn btn-primary">
          <UserPlus size={18} /> Add User
        </button>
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
        <div className="loading-state">
          <Loader2 size={40} className="spinner" />
          <p>Loading users...</p>
        </div>
      ) : (
        <UserTable 
          users={filteredUsers} 
          onEdit={handleEdit} 
          onDelete={handleDelete} 
        />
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
