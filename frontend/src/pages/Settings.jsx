import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { fetchSettings, updateSettings } from '../services/api';
import PageTransition from '../components/animations/PageTransition';
import AnimatedCard from '../components/animations/AnimatedCard';

const Settings = () => {
  const [settings, setSettings] = useState({ theme: 'dark', tablePageSize: 10, notifications: true });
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

  if (loading) return <div>Loading settings...</div>;

  return (
    <PageTransition className="page-container">
      <div className="page-header">
        <h1>Settings</h1>
        <p className="subtitle">Configure your dashboard preferences.</p>
      </div>
      <AnimatedCard className="settings-card" style={{ padding: '2rem', background: '#fff', borderRadius: '8px' }}>
        <h3>Application Settings</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          <label>
            Theme:
            <select 
              value={settings.theme} 
              onChange={e => setSettings({...settings, theme: e.target.value})}
              style={{ marginLeft: '1rem' }}
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System</option>
            </select>
          </label>
          <label>
            Table Page Size:
            <input 
              type="number" 
              value={settings.tablePageSize} 
              onChange={e => setSettings({...settings, tablePageSize: Number(e.target.value)})}
              style={{ marginLeft: '1rem', width: '60px' }}
            />
          </label>
          <label>
            Notifications Enabled:
            <input 
              type="checkbox" 
              checked={settings.notifications} 
              onChange={e => setSettings({...settings, notifications: e.target.checked})}
              style={{ marginLeft: '1rem' }}
            />
          </label>
          <button onClick={handleSave} className="btn-primary" style={{ width: 'fit-content' }}>Save Settings</button>
        </div>
      </AnimatedCard>
    </PageTransition>
  );
};

export default Settings;
