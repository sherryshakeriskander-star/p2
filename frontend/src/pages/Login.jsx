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
      <h2>{isLogin ? 'Login' : 'Sign Up'}</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {!isLogin && (
          <>
            <input 
              type="text" 
              placeholder="Name" 
              required 
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})} 
            />
            <input 
              type="number" 
              placeholder="Age" 
              required 
              value={formData.age}
              onChange={e => setFormData({...formData, age: Number(e.target.value)})} 
            />
          </>
        )}
        <input 
          type="email" 
          placeholder="Email" 
          required 
          value={formData.email}
          onChange={e => setFormData({...formData, email: e.target.value})} 
        />
        <input 
          type="password" 
          placeholder="Password" 
          required 
          value={formData.password}
          onChange={e => setFormData({...formData, password: e.target.value})} 
        />
        <button type="submit" className="btn-primary">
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
