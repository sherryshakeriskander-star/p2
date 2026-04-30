import React, { useState } from 'react';
import { Trash2, Edit2, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import AnimatedTableRow from './animations/AnimatedTableRow';

const UserTable = ({ users, onEdit, onDelete, emptyContent }) => {
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (field) => {
    if (sortField !== field) return <ArrowUpDown size={14} className="text-muted" />;
    return sortOrder === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
  };

  const sortedUsers = [...users].sort((a, b) => {
    if (a[sortField] < b[sortField]) return sortOrder === 'asc' ? -1 : 1;
    if (a[sortField] > b[sortField]) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div className="table-card">
      <div className="table-responsive">
        <table className="user-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('name')} className="sortable">
                <div className="th-content">Name {getSortIcon('name')}</div>
              </th>
              <th onClick={() => handleSort('email')} className="sortable">
                <div className="th-content">Email {getSortIcon('email')}</div>
              </th>
              <th onClick={() => handleSort('age')} className="sortable">
                <div className="th-content">Age {getSortIcon('age')}</div>
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedUsers.length === 0 ? (
              <tr>
                <td colSpan="4" className="empty-state">
                  {emptyContent || 'No entities found matching your query.'}
                </td>
              </tr>
            ) : (
              sortedUsers.map((user, index) => (
                <AnimatedTableRow key={user._id} index={index}>
                  <td>
                    <div className="user-name-cell">
                      <div className="avatar">{user.name.charAt(0).toUpperCase()}</div>
                      <span className="font-medium">{user.name}</span>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <span className="badge-age">{user.age} yrs</span>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button onClick={() => onEdit(user)} className="btn-icon btn-edit" title="Edit User">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => onDelete(user._id)} className="btn-icon btn-delete" title="Delete User">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </AnimatedTableRow>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserTable;
