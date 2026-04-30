import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import PageTransition from '../components/animations/PageTransition';

const Login = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // If user is already logged in, redirect them
  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  if (user) {
    return null;
  }
  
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
      if (isLogin) {
        await signInWithEmailAndPassword(auth, formData.email, formData.password);
        toast.success('Logged in successfully!');
        navigate('/');
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        const newUser = userCredential.user;
        
        await updateProfile(newUser, { displayName: formData.name });
        
        await setDoc(doc(db, 'users', newUser.uid), {
          name: formData.name,
          email: formData.email,
          age: Number(formData.age),
          role: 'user',
          activityCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        toast.success('Account created successfully!');
        navigate('/');
      }
    } catch (error) {
      // Firebase throws errors with a code and message, we show a clean message
      toast.error(error.message.replace('Firebase: ', '') || 'Authentication failed');
    }
  };

  return (
    <PageTransition className="login-container" style={{ padding: '2rem', maxWidth: '400px', margin: '10vh auto 0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h2>{isLogin ? 'System Access' : 'Initialize Operator Account'}</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
          {isLogin ? 'Authenticate to continue into the control center.' : 'Provision a secure profile to activate monitoring.'}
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
          {isLogin ? 'Authenticate' : 'Initialize Account'}
        </button>
      </form>
      <button 
        style={{ marginTop: '1rem', background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer' }}
        onClick={() => setIsLogin(!isLogin)}
      >
        {isLogin ? 'Need an account? Initialize one' : 'Already have an account? Authenticate'}
      </button>
    </PageTransition>
  );
};

export default Login;
