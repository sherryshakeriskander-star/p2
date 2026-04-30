import { auth, db } from '../firebase';
import { collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc, addDoc, query, where } from 'firebase/firestore';

// --- Users ---
export const fetchUsers = async () => {
  const q = collection(db, 'users');
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(d => ({ _id: d.id, ...d.data() }));
};

export const createUser = async (userData) => {
  // Creating a user doc (note: this doesn't create auth credentials for them, just a record)
  const docRef = await addDoc(collection(db, 'users'), { ...userData, createdAt: new Date().toISOString() });
  return { _id: docRef.id, ...userData };
};

export const updateUser = async (id, userData) => {
  const userRef = doc(db, 'users', id);
  await updateDoc(userRef, userData);
  return { _id: id, ...userData };
};

export const deleteUser = async (id) => {
  await deleteDoc(doc(db, 'users', id));
  return { _id: id };
};

// --- Settings ---
export const fetchSettings = async () => {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');
  
  const docRef = doc(db, 'settings', user.uid);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data();
  }
  // Default settings
  return { theme: 'light', tablePageSize: 10, notifications: true };
};

export const updateSettings = async (settingsData) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');
  
  const docRef = doc(db, 'settings', user.uid);
  await setDoc(docRef, settingsData, { merge: true });
  return settingsData;
};

// --- Tasks ---
export const fetchTasks = async (userId) => {
  const q = query(collection(db, 'tasks'), where("userId", "==", userId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(d => ({ _id: d.id, ...d.data() }));
};

export const createTask = async (taskData) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');
  
  const fullTaskData = { ...taskData, userId: user.uid, createdAt: new Date().toISOString() };
  const docRef = await addDoc(collection(db, 'tasks'), fullTaskData);
  return { _id: docRef.id, ...fullTaskData };
};

export const updateTask = async (id, taskData) => {
  await updateDoc(doc(db, 'tasks', id), taskData);
  return { _id: id, ...taskData };
};

export const deleteTask = async (id) => {
  await deleteDoc(doc(db, 'tasks', id));
  return { _id: id };
};
