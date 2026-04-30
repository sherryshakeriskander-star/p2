import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Settings from './pages/Settings';
import Tasks from './pages/Tasks';
import Login from './pages/Login';
import CommandBar from './components/CommandBar';
import GlobalBackground from './components/GlobalBackground';
import AssistantWidget from './components/AssistantWidget';
import './index.css';

// A wrapper to hide sidebar on login page
const systemMessages = [
  'Signal integrity stable',
  'Thermal profile nominal',
  'Telemetry stream synchronized',
];

const AppLayout = ({ children }) => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMessageIndex((current) => (current + 1) % systemMessages.length);
    }, 7000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="system-status-banner">
          <span className="status-pill healthy"><span className="status-dot" />System Online</span>
          <span className="status-pill info">Monitoring Active</span>
          <span className="status-pill scan">Diagnostic Sweep Running</span>
          <span className="status-pill message">{systemMessages[messageIndex]}</span>
        </div>
        {children}
      </main>
    </div>
  );
};

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
        <Route path="/users" element={<ProtectedRoute><AppLayout><Users /></AppLayout></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><AppLayout><Settings /></AppLayout></ProtectedRoute>} />
        <Route path="/tasks" element={<ProtectedRoute><AppLayout><Tasks /></AppLayout></ProtectedRoute>} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <GlobalBackground />
        <AnimatedRoutes />
        <CommandBar />
        <AssistantWidget />
        <Toaster 
          position="top-right"
          toastOptions={{
            className: 'custom-toast',
            duration: 3000,
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
