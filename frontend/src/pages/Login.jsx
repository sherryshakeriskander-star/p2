import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { login, signup } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import PageTransition from '../components/animations/PageTransition';

const Login = () => {
  const navigate = useNavigate();
  const { handleLogin } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    age: '',
    password: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let data;
      if (isLogin) {
        data = await login({ email: formData.email, password: formData.password });
        toast.success('Logged in successfully!');
      } else {
        data = await signup(formData);
        toast.success('Account created successfully!');
      }
      handleLogin(data.user, data.token);
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Authentication failed');
    }
  };

  return (
    <PageTransition className="login-container" style={{ padding: '2rem', maxWidth: '400px', margin: '10vh auto 0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h2>{isLogin ? 'Welcome back' : 'Create an account'}</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
          {isLogin ? 'Enter your details to sign in to your account' : 'Start your 14-day free trial, no credit card required'}
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {!isLogin && (
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0, flex: 2 }}>
              <label>Full Name</label>
              <input 
                type="text" 
                required 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})} 
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
              <label>Age</label>
              <input 
                type="number" 
                required 
                value={formData.age}
                onChange={e => setFormData({...formData, age: Number(e.target.value)})} 
              />
            </div>
          </div>
        )}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Email Address</label>
          <input 
            type="email" 
            required 
            value={formData.email}
            onChange={e => setFormData({...formData, email: e.target.value})} 
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Password</label>
          <input 
            type="password" 
            required 
            value={formData.password}
            onChange={e => setFormData({...formData, password: e.target.value})} 
          />
        </div>
        <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem', width: '100%', padding: '0.75rem' }}>
          {isLogin ? 'Sign In' : 'Sign Up'}
        </button>
      </form>
      <button 
        style={{ marginTop: '1rem', background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer' }}
        onClick={() => setIsLogin(!isLogin)}
      >
        {isLogin ? 'Need an account? Sign Up' : 'Already have an account? Login'}
      </button>
    </PageTransition>
  );
};

export default Login;
