import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowUpRight, BellRing, Cpu, ShieldCheck, Sparkles, Users, UserPlus } from 'lucide-react';
import { computeDashboardIntelligence, fetchActivityLogs, fetchUsers } from '../services/api';
import PageTransition from '../components/animations/PageTransition';
import AnimatedCard from '../components/animations/AnimatedCard';
import AnimatedNumber from '../components/AnimatedNumber';

const formatTime = (value) => {
  if (!value) return 'Pending timestamp';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Pending timestamp';
  return date.toLocaleString();
};

const toTimelineTone = (type) => {
  if (type === 'delete') return 'danger';
  if (type === 'create' || type === 'login') return 'success';
  return 'info';
};

const alertClassByType = (type) => {
  if (type === 'warning') return 'attention-danger';
  if (type === 'success') return 'attention-success';
  return 'attention-info';
};

const Dashboard = () => {
  const [users, setUsers] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [usersData, logsData] = await Promise.all([
          fetchUsers(),
          fetchActivityLogs(40),
        ]);
        setUsers(usersData);
        setActivityLogs(logsData);
      } catch (loadError) {
        console.error('Failed to load dashboard intelligence:', loadError);
        setError('System telemetry unavailable. Retry in a moment.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  const intelligence = useMemo(() => computeDashboardIntelligence(users), [users]);
  const { insights, alerts, suggestions } = intelligence;

  return (
    <PageTransition className="page-container">
      <div className="page-header">
        <div>
          <h1>Control Center</h1>
          <p className="subtitle">System intelligence, registry health, and live operational signals.</p>
        </div>
      </div>

      {loading ? (
        <div className="skeleton-stack">
          <div className="skeleton-line" style={{ width: '45%' }} />
          <div className="skeleton-grid">
            <div className="skeleton-block" style={{ height: '140px' }} />
            <div className="skeleton-block" style={{ height: '140px' }} />
            <div className="skeleton-block" style={{ height: '140px' }} />
            <div className="skeleton-block" style={{ height: '140px' }} />
          </div>
        </div>
      ) : error ? (
        <div className="card attention-danger">
          <h3>Telemetry Disrupted</h3>
          <p className="subtitle">{error}</p>
        </div>
      ) : (
        <>
          <div className="stats-grid">
            <AnimatedCard className="card stat attention-info" delay={0.05}>
              <div className="stat-top"><span>Total Entities</span><Users size={16} /></div>
              <h2><AnimatedNumber value={insights.totalUsers} /></h2>
              <p>Registry coverage index</p>
            </AnimatedCard>

            <AnimatedCard className={`card stat ${insights.inactiveUsersCount > 0 ? 'attention-danger' : 'attention-success'}`} delay={0.1}>
              <div className="stat-top"><span>Inactive 30+ Days</span><AlertTriangle size={16} /></div>
              <h2><AnimatedNumber value={insights.inactiveUsersCount} /></h2>
              <p>{insights.inactiveUsersCount > 0 ? 'Requires review' : 'Healthy activity baseline'}</p>
            </AnimatedCard>

            <AnimatedCard className="card stat attention-success" delay={0.15}>
              <div className="stat-top"><span>New This Week</span><UserPlus size={16} /></div>
              <h2><AnimatedNumber value={insights.newUsersWeek} /></h2>
              <p>+<AnimatedNumber value={insights.newUsersToday} /> today</p>
            </AnimatedCard>

            <AnimatedCard className="card stat attention-info" delay={0.2}>
              <div className="stat-top"><span>Most Active User</span><Cpu size={16} /></div>
              <h2 style={{ fontSize: '1.2rem' }}>{insights.mostActiveUser?.name || 'N/A'}</h2>
              <p>
                {insights.mostActiveUser
                  ? `${insights.mostActiveUser.email} (${insights.mostActiveUser.activityCount || 0} actions)`
                  : 'Awaiting user activity'}
              </p>
            </AnimatedCard>
          </div>

          <div className="dashboard-grid">
            <AnimatedCard className="card" delay={0.25}>
              <div className="card-header"><h3>System Alerts</h3></div>
              <ul className="system-list">
                {alerts.map((alert) => (
                  <li key={`${alert.type}-${alert.message}`} className={alertClassByType(alert.type)}>
                    <ShieldCheck size={14} /> {alert.message}
                  </li>
                ))}
              </ul>
            </AnimatedCard>

            <AnimatedCard className="card" delay={0.3}>
              <div className="card-header"><h3>Smart Suggestions</h3></div>
              {suggestions.length === 0 ? (
                <p className="subtitle">No suggestions needed. System intelligence confirms healthy operations.</p>
              ) : (
                <ul className="system-list">
                  {suggestions.map((item) => (
                    <li key={item}><Sparkles size={14} /> {item}</li>
                  ))}
                </ul>
              )}
            </AnimatedCard>
          </div>

          <AnimatedCard className="card" delay={0.35}>
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Activity Timeline</h3>
              <BellRing size={16} />
            </div>
            {activityLogs.length === 0 ? (
              <p className="subtitle">No activity logs available yet. Actions will appear as entities interact with the system.</p>
            ) : (
              <div className="timeline">
                {activityLogs.map((item) => (
                  <div className="timeline-item" key={item._id}>
                    <span className={`timeline-dot ${toTimelineTone(item.type)}`} />
                    <div>
                      <p>{item.message || 'System event recorded'}</p>
                      <small>{formatTime(item.timestamp)}</small>
                    </div>
                    <ArrowUpRight size={14} />
                  </div>
                ))}
              </div>
            )}
          </AnimatedCard>
        </>
      )}
    </PageTransition>
  );
};

export default Dashboard;
