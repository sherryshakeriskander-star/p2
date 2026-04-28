import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { fetchTasks, createTask, updateTask, deleteTask } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import PageTransition from '../components/animations/PageTransition';
import AnimatedCard from '../components/animations/AnimatedCard';

const Tasks = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  useEffect(() => {
    if (user?.id) {
      loadTasks();
    }
  }, [user]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const data = await fetchTasks(user.id);
      setTasks(data);
    } catch (err) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      await createTask({ title: newTaskTitle, status: 'todo' });
      setNewTaskTitle('');
      toast.success('Task created successfully');
      loadTasks();
    } catch (err) {
      toast.error('Failed to create task');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateTask(id, { status: newStatus });
      loadTasks();
    } catch (err) {
      toast.error('Failed to update task');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await deleteTask(id);
      toast.success('Task deleted');
      loadTasks();
    } catch (err) {
      toast.error('Failed to delete task');
    }
  };

  if (loading) return <div>Loading tasks...</div>;

  return (
    <PageTransition className="page-container">
      <div className="page-header">
        <h1>My Tasks</h1>
        <p className="subtitle">Manage your daily tasks.</p>
      </div>

      <form onSubmit={handleCreate} style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <input 
          type="text" 
          value={newTaskTitle} 
          onChange={e => setNewTaskTitle(e.target.value)} 
          placeholder="New task title..." 
          required 
          style={{ padding: '0.5rem', flex: 1 }}
        />
        <button type="submit" className="btn-primary">Add Task</button>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {tasks.length === 0 ? <p>No tasks found.</p> : tasks.map((task, index) => (
          <AnimatedCard delay={index * 0.05} key={task._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: '#fff', borderRadius: '8px', borderLeft: `4px solid ${task.status === 'done' ? 'green' : task.status === 'in-progress' ? 'orange' : 'gray'}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <select value={task.status} onChange={e => handleStatusChange(task._id, e.target.value)}>
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Done</option>
              </select>
              <span style={{ textDecoration: task.status === 'done' ? 'line-through' : 'none' }}>{task.title}</span>
            </div>
            <button onClick={() => handleDelete(task._id)} style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}>Delete</button>
          </AnimatedCard>
        ))}
      </div>
    </PageTransition>
  );
};

export default Tasks;
