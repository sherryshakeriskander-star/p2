import React, { useState, useEffect } from 'react';
import { Users, Activity, UserCheck } from 'lucide-react';
import { fetchUsers } from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({ total: 0, avgAge: 0, recent: 0 });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const users = await fetchUsers();
        const total = users.length;
        const avgAge = total > 0 ? Math.round(users.reduce((acc, curr) => acc + curr.age, 0) / total) : 0;
        
        // Count users added in the last 7 days
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        const recent = users.filter(u => new Date(u.createdAt) > oneWeekAgo).length;

        setStats({ total, avgAge, recent });
      } catch (err) {
        console.error('Failed to load stats');
      }
    };
    loadStats();
  }, []);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Dashboard Overview</h1>
        <p className="subtitle">Welcome back! Here's what's happening with your users today.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon bg-blue">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <h3>Total Users</h3>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon bg-green">
            <Activity size={24} />
          </div>
          <div className="stat-info">
            <h3>Average Age</h3>
            <h2>{stats.avgAge} yrs</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon bg-purple">
            <UserCheck size={24} />
          </div>
          <div className="stat-info">
            <h3>New This Week</h3>
            <h2>{stats.recent}</h2>
          </div>
        </div>
      </div>
      
      <div className="dashboard-placeholder">
        <div className="illustration-wrapper">
          <div className="dashboard-pulse"></div>
        </div>
        <h3>System Status: Normal</h3>
        <p>All services are running smoothly. Head over to the Users tab to manage your database.</p>
      </div>
    </div>
  );
};

export default Dashboard;
