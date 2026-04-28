const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true },
  email: { 
    type: String, 
    required: [true, 'Email is required'], 
    trim: true, 
    unique: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
  },
  age: { type: Number, required: [true, 'Age is required'], min: [0, 'Age cannot be negative'] },
  password: { type: String, required: false, select: false }, // Made false initially so existing users without passwords don't break, but auth will enforce it
  role: { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true });

const taskSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true },
  description: { type: String, trim: true },
  status: { type: String, enum: ['todo', 'in-progress', 'done'], default: 'todo' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: [true, 'User ID is required'] }
}, { timestamps: true });

const preferencesSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  theme: { type: String, enum: ['light', 'dark', 'system'], default: 'dark' },
  tablePageSize: { type: Number, default: 10 },
  defaultSort: { type: String, default: 'createdAt' },
  notifications: { type: Boolean, default: true }
}, { timestamps: true });

const logSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true }
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', userSchema);
const Task = mongoose.models.Task || mongoose.model('Task', taskSchema);
const Preferences = mongoose.models.Preferences || mongoose.model('Preferences', preferencesSchema);
const Log = mongoose.models.Log || mongoose.model('Log', logSchema);

module.exports = { User, Task, Preferences, Log };
