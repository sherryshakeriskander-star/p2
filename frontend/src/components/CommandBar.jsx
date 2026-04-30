import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Command, Search, Users, LayoutDashboard, Settings, CheckSquare, UserPlus } from 'lucide-react';
import { fetchUsers } from '../services/api';

const staticCommands = [
  { id: 'go-dashboard', label: 'Open Control Center', icon: LayoutDashboard, run: (navigate) => navigate('/') },
  { id: 'go-registry', label: 'Open User Registry', icon: Users, run: (navigate) => navigate('/users') },
  { id: 'go-tasks', label: 'Open Mission Queue', icon: CheckSquare, run: (navigate) => navigate('/tasks') },
  { id: 'go-settings', label: 'Open System Settings', icon: Settings, run: (navigate) => navigate('/settings') },
  { id: 'create-user', label: 'Register New Entity', icon: UserPlus, run: (navigate) => navigate('/users?create=1') },
];

const CommandBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((current) => !current);
      }
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!open || location.pathname === '/login') return;

    fetchUsers()
      .then(setUsers)
      .catch(() => setUsers([]));
  }, [open, location.pathname]);

  useEffect(() => {
    if (!open) {
      setQuery('');
    }
  }, [open]);

  const userCommands = useMemo(() => {
    if (!query.trim()) return [];
    const lowerQuery = query.toLowerCase();

    return users
      .filter((user) => user.name.toLowerCase().includes(lowerQuery) || user.email.toLowerCase().includes(lowerQuery))
      .slice(0, 5)
      .map((user) => ({
        id: `user-${user._id}`,
        label: `Inspect ${user.name}`,
        subLabel: user.email,
        icon: Users,
        run: (nav) => nav(`/users?highlight=${user._id}`),
      }));
  }, [query, users]);

  const visibleCommands = [...staticCommands, ...userCommands].filter((command) =>
    command.label.toLowerCase().includes(query.toLowerCase())
  );

  if (location.pathname === '/login') return null;

  return (
    <>
      <motion.button
        className="command-launcher"
        onClick={() => setOpen(true)}
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
      >
        <Command size={16} />
        <span>Command Interface</span>
        <kbd>Ctrl+K</kbd>
      </motion.button>

      <AnimatePresence>
        {feedback && (
          <motion.div
            className="command-feedback"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            {feedback}
          </motion.div>
        )}
      </AnimatePresence>

      {open && (
        <div className="command-overlay" onClick={() => setOpen(false)}>
          <div className="command-panel" onClick={(event) => event.stopPropagation()}>
            <div className="command-input-wrap">
              <Search size={16} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Run command..."
                autoFocus
              />
            </div>
            <div className="command-results">
              {visibleCommands.length === 0 ? (
                <p className="command-empty">No command matches detected.</p>
              ) : (
                visibleCommands.map((command) => {
                  const Icon = command.icon;
                  return (
                    <button
                      type="button"
                      className="command-item"
                      key={command.id}
                      onClick={async () => {
                        setFeedback('Executing command...');
                        command.run(navigate);
                        setOpen(false);
                        setTimeout(() => setFeedback('Operation complete.'), 260);
                        setTimeout(() => setFeedback(''), 1400);
                      }}
                    >
                      <Icon size={16} />
                      <span>{command.label}</span>
                      {command.subLabel ? <small>{command.subLabel}</small> : null}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CommandBar;
