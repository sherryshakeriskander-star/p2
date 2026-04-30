import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { fetchTasks, createTask, updateTask, deleteTask } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import PageTransition from '../components/animations/PageTransition';
import AnimatedCard from '../components/animations/AnimatedCard';
import { Plus, Trash2, CheckCircle2, Circle, Clock } from 'lucide-react';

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
    try {
      await deleteTask(id);
      toast.success('Task deleted');
      loadTasks();
    } catch (err) {
      toast.error('Failed to delete task');
    }
  };

  if (loading) {
    return (
      <div className="skeleton-stack" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div className="skeleton-line" style={{ width: '40%' }} />
        <div className="skeleton-block" style={{ height: '88px' }} />
        <div className="skeleton-block" style={{ height: '72px' }} />
        <div className="skeleton-block" style={{ height: '72px' }} />
      </div>
    );
  }

  return (
    <PageTransition className="page-container" style={{ maxWidth: '800px' }}>
      <div className="page-header" style={{ borderBottom: 'none', paddingBottom: '0' }}>
        <div>
          <h1>Mission Queue</h1>
          <p className="subtitle">Track operational tasks and execution state.</p>
        </div>
      </div>

      <AnimatedCard className="card" style={{ marginBottom: '2rem' }}>
        <form onSubmit={handleCreate} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Plus size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              value={newTaskTitle} 
              onChange={e => setNewTaskTitle(e.target.value)} 
              placeholder="What needs to be done?" 
              required 
              style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', background: 'var(--bg-hover)', border: '1px solid transparent', borderRadius: 'var(--radius-md)', color: 'var(--text-main)', fontSize: '0.95rem', transition: 'var(--transition)' }}
            />
          </div>
          <button type="submit" className="btn btn-primary">Add Task</button>
        </form>
      </AnimatedCard>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {tasks.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No tasks found.</p> : tasks.map((task, index) => (
          <AnimatedCard delay={index * 0.05} key={task._id} className="card" style={{ padding: '0.75rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: 'var(--radius-md)', boxShadow: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
              <button onClick={() => handleStatusChange(task._id, task.status === 'done' ? 'todo' : 'done')} className="btn-icon" style={{ padding: 0 }}>
                {task.status === 'done' ? <CheckCircle2 size={20} color="var(--success)" /> : <Circle size={20} color="var(--text-ghost)" />}
              </button>
              <span style={{ fontSize: '0.95rem', color: task.status === 'done' ? 'var(--text-ghost)' : 'var(--text-main)', textDecoration: task.status === 'done' ? 'line-through' : 'none', flex: 1 }}>{task.title}</span>
              
              <select 
                value={task.status} 
                onChange={e => handleStatusChange(task._id, e.target.value)}
                style={{ background: 'var(--bg-hover)', border: 'none', padding: '0.25rem 0.5rem', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', color: 'var(--text-muted)', cursor: 'pointer', outline: 'none' }}
              >
                <option value="todo">Queued</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Complete</option>
              </select>
            </div>
            <button onClick={() => handleDelete(task._id)} className="btn-icon btn-delete" style={{ marginLeft: '1rem', opacity: 0.5 }}>
              <Trash2 size={16} />
            </button>
          </AnimatedCard>
        ))}
      </div>
    </PageTransition>
  );
};

export default Tasks;
