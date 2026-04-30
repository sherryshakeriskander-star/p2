import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, MessageSquare, Siren, Sparkles } from 'lucide-react';
import { computeDashboardIntelligence, fetchActivityLogs, fetchUsers } from '../services/api';

const AssistantWidget = () => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [usersData, logsData] = await Promise.all([fetchUsers(), fetchActivityLogs(8)]);
        setUsers(usersData);
        setLogs(logsData);
      } catch (_error) {
        setUsers([]);
        setLogs([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const intel = useMemo(() => computeDashboardIntelligence(users), [users]);

  const messages = useMemo(() => {
    const list = [];
    if (intel.alerts?.length) {
      list.push(...intel.alerts.slice(0, 2).map((alert) => ({ tone: alert.type, text: alert.message, icon: Siren })));
    }
    if (intel.suggestions?.length) {
      list.push(...intel.suggestions.slice(0, 2).map((suggestion) => ({ tone: 'info', text: suggestion, icon: Sparkles })));
    }
    if (logs.length) {
      list.push({ tone: 'success', text: logs[0].message || 'Latest system event logged.', icon: MessageSquare });
    }
    return list.slice(0, 4);
  }, [intel, logs]);

  return (
    <>
      <motion.button
        className="assistant-avatar"
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        whileHover={{ y: -2, scale: 1.03 }}
        whileTap={{ scale: 0.98 }}
      >
        <Bot size={20} />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.aside
            className="assistant-panel"
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
          >
            <div className="assistant-header">
              <Bot size={16} />
              <h4>JARVIS Assistant</h4>
            </div>

            {loading ? (
              <p className="assistant-placeholder">Scanning system telemetry...</p>
            ) : messages.length === 0 ? (
              <p className="assistant-placeholder">No active advisories. Systems nominal.</p>
            ) : (
              <div className="assistant-messages">
                {messages.map((message, index) => {
                  const Icon = message.icon;
                  return (
                    <div className={`assistant-message tone-${message.tone}`} key={`${message.text}-${index}`}>
                      <span className="assistant-icon"><Icon size={13} /></span>
                      <p className={index === 0 ? 'typing-line' : ''}>{message.text}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};

export default AssistantWidget;
