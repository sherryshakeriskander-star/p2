import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { fetchSettings, updateSettings } from '../services/api';
import PageTransition from '../components/animations/PageTransition';
import AnimatedCard from '../components/animations/AnimatedCard';

const Settings = () => {
  const [settings, setSettings] = useState({ theme: 'light', tablePageSize: 10, notifications: true });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await fetchSettings();
      if (data) setSettings(data);
    } catch (err) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      await updateSettings(settings);
      toast.success('Settings saved successfully');
    } catch (err) {
      toast.error('Failed to save settings');
    }
  };

  if (loading) {
    return (
      <div className="skeleton-stack" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div className="skeleton-line" style={{ width: '35%' }} />
        <div className="skeleton-block" style={{ height: '320px' }} />
      </div>
    );
  }

  return (
    <PageTransition className="page-container" style={{ maxWidth: '600px' }}>
      <div className="page-header" style={{ borderBottom: 'none', paddingBottom: '0' }}>
        <div>
          <h1>System Settings</h1>
          <p className="subtitle">Tune control surfaces, notifications, and runtime preferences.</p>
        </div>
      </div>

      <AnimatedCard className="card" style={{ padding: '2rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
          Preferences
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Interface Theme</label>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Select or customize your UI theme.</p>
            <select 
              value={settings.theme} 
              onChange={e => setSettings({...settings, theme: e.target.value})}
              style={{ maxWidth: '240px' }}
            >
              <option value="light">Light (Default)</option>
              <option value="dark">Dark</option>
              <option value="system">System match</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Rows per page</label>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Number of users displayed per page in the table.</p>
            <select 
              value={settings.tablePageSize} 
              onChange={e => setSettings({...settings, tablePageSize: Number(e.target.value)})}
              style={{ maxWidth: '120px' }}
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
              <input 
                type="checkbox" 
                checked={settings.notifications} 
                onChange={e => setSettings({...settings, notifications: e.target.checked})}
                style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }}
              />
              Enable Email Notifications
            </label>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '1.75rem' }}>Receive daily summaries of account activity.</p>
          </div>
        </div>

        <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end' }}>
          <button onClick={handleSave} className="btn btn-primary">Save Changes</button>
        </div>
      </AnimatedCard>
    </PageTransition>
  );
};

export default Settings;
