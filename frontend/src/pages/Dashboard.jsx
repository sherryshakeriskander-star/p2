import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Users, Activity, UserCheck, ArrowUpRight, Clock, ShieldCheck } from 'lucide-react';
import { fetchUsers } from '../services/api';
import PageTransition from '../components/animations/PageTransition';
import AnimatedCard from '../components/animations/AnimatedCard';

const FloatingBackground = lazy(() => import('../components/animations/FloatingBackground'));

const Dashboard = () => {
  const [stats, setStats] = useState({ total: 0, avgAge: 0, recent: 0 });
  const [recentUsers, setRecentUsers] = useState([]);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const users = await fetchUsers();
        const total = users.length;
        const avgAge = total > 0 ? Math.round(users.reduce((acc, curr) => acc + curr.age, 0) / total) : 0;
        
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        const recent = users.filter(u => new Date(u.createdAt) > oneWeekAgo).length;

        setStats({ total, avgAge, recent });
        setRecentUsers(users.slice(0, 3)); // Get top 3 most recent
      } catch (err) {
        console.error('Failed to load stats');
      }
    };
    loadStats();
  }, []);

  return (
    <PageTransition className="page-container" style={{ position: 'relative', overflow: 'hidden' }}>
      <Suspense fallback={null}>
        <div style={{ opacity: 0.6, pointerEvents: 'none' }}>
          <FloatingBackground />
        </div>
      </Suspense>
      
      <div className="page-header" style={{ position: 'relative', zIndex: 1 }}>
        <div>
          <h1>Overview</h1>
          <p className="subtitle">Your system metrics and recent activity.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary">
            <Clock size={16} />
            Last 30 Days
          </button>
          <button className="btn btn-primary">
            View Reports
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <AnimatedCard delay={0.1} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 500 }}>Total Customers</h3>
            <div className="stat-icon" style={{ width: 32, height: 32, borderRadius: 8 }}>
              <Users size={16} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 600 }}>{stats.total}</h2>
            <span style={{ color: 'var(--success)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', fontWeight: 500 }}>
              <ArrowUpRight size={14} /> 12%
            </span>
          </div>
        </AnimatedCard>

        <AnimatedCard delay={0.2} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 500 }}>Active Sessions</h3>
            <div className="stat-icon" style={{ width: 32, height: 32, borderRadius: 8, color: '#10b981', background: 'rgba(16, 185, 129, 0.1)' }}>
              <Activity size={16} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 600 }}>24</h2>
            <span style={{ color: 'var(--success)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', fontWeight: 500 }}>
              <ArrowUpRight size={14} /> 4%
            </span>
          </div>
        </AnimatedCard>

        <AnimatedCard delay={0.3} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 500 }}>New Signups (7d)</h3>
            <div className="stat-icon" style={{ width: 32, height: 32, borderRadius: 8, color: '#8b5cf6', background: 'rgba(139, 92, 246, 0.1)' }}>
              <UserCheck size={16} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 600 }}>{stats.recent}</h2>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'flex', alignItems: 'center' }}>
              avg. age {stats.avgAge}
            </span>
          </div>
        </AnimatedCard>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem', marginTop: '1.5rem' }}>
        <AnimatedCard delay={0.4} className="card" style={{ minHeight: '300px', display: 'flex', flexDirection: 'column' }}>
          <div className="card-header">
            <h3>Revenue Growth</h3>
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: 'var(--text-muted)', gap: '1rem' }}>
            <div style={{ width: '100%', height: '100%', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main)' }}>
              <span style={{ fontSize: '0.9rem' }}>Chart component placeholder</span>
            </div>
          </div>
        </AnimatedCard>

        <AnimatedCard delay={0.5} className="card">
          <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>Recent Activity</h3>
            <ShieldCheck size={16} color="var(--primary)" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1.5rem' }}>
            {recentUsers.length > 0 ? recentUsers.map((u, i) => (
              <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success)' }}></div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 500 }}>{u.name} joined</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-ghost)' }}>User account created</p>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-ghost)' }}>Just now</span>
              </div>
            )) : (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No recent activity.</p>
            )}
          </div>
        </AnimatedCard>
      </div>
    </PageTransition>
  );
};

export default Dashboard;
