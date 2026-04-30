import { auth, db } from '../firebase';
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  increment,
  serverTimestamp,
} from 'firebase/firestore';

const getCurrentUserId = () => auth.currentUser?.uid || null;

const toClientTimestamp = (value) => {
  if (!value) return null;
  if (typeof value?.toDate === 'function') return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return null;
};

const normalizeFirestoreDoc = (data) => ({
  ...data,
  createdAt: toClientTimestamp(data.createdAt) || data.createdAt,
  updatedAt: toClientTimestamp(data.updatedAt) || data.updatedAt,
  lastLogin: toClientTimestamp(data.lastLogin) || data.lastLogin,
  timestamp: toClientTimestamp(data.timestamp) || data.timestamp,
});

const normalizeUserRecord = (user) => ({
  ...user,
  activityCount: Number.isFinite(user.activityCount) ? user.activityCount : 0,
  name: user.name || 'Unknown user',
  email: user.email || 'No email',
});

const toDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const getDaysSince = (value) => {
  const date = toDate(value);
  if (!date) return null;
  return Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
};

const incrementUserActivityCount = async (userId) => {
  if (!userId) return;

  try {
    await setDoc(
      doc(db, 'users', userId),
      {
        activityCount: increment(1),
      },
      { merge: true }
    );
  } catch (error) {
    console.error('Failed to increment activity count:', error);
  }
};

export const logActivity = async ({ type, message, userId, metadata = {} }) => {
  const actorId = userId || getCurrentUserId();
  if (!actorId) return;

  try {
    await addDoc(collection(db, 'activityLogs'), {
      type,
      message,
      userId: actorId,
      metadata,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    console.error('Failed to write activity log:', error);
  }
};

export const markLoginActivity = async (userId) => {
  if (!userId) return;

  try {
    await setDoc(
      doc(db, 'users', userId),
      {
        lastLogin: serverTimestamp(),
        activityCount: increment(1),
      },
      { merge: true }
    );

    await logActivity({
      type: 'login',
      message: 'User authenticated successfully',
      userId,
      metadata: { source: 'firebase-auth' },
    });
  } catch (error) {
    console.error('Failed to mark login activity:', error);
  }
};

const trackUserAction = async ({ type, message, metadata = {} }) => {
  const actorId = getCurrentUserId();
  if (!actorId) return;

  await incrementUserActivityCount(actorId);
  await logActivity({ type, message, userId: actorId, metadata });
};

// --- Users ---
export const fetchUsers = async () => {
  const q = collection(db, 'users');
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((d) => normalizeUserRecord({ _id: d.id, ...normalizeFirestoreDoc(d.data()) }));
};

export const fetchActivityLogs = async (maxItems = 30) => {
  const activityQuery = query(collection(db, 'activityLogs'), orderBy('timestamp', 'desc'), limit(maxItems));
  const querySnapshot = await getDocs(activityQuery);
  return querySnapshot.docs.map((d) => ({ _id: d.id, ...normalizeFirestoreDoc(d.data()) }));
};

export const computeDashboardIntelligence = (users) => {
  const safeUsers = users.map(normalizeUserRecord);
  const rawUsers = users || [];
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 7);

  const usersWithCreatedDate = safeUsers.filter((user) => toDate(user.createdAt));
  const inactiveUsers = safeUsers.filter((user) => {
    const referenceDate = user.lastLogin || user.createdAt;
    const daysSinceActive = getDaysSince(referenceDate);
    return daysSinceActive !== null && daysSinceActive >= 30;
  });
  const newUsersToday = usersWithCreatedDate.filter((user) => toDate(user.createdAt) >= todayStart).length;
  const newUsersWeek = usersWithCreatedDate.filter((user) => toDate(user.createdAt) >= weekStart).length;
  const mostActiveUser = [...safeUsers].sort((a, b) => (b.activityCount || 0) - (a.activityCount || 0))[0] || null;
  const usersWithMissingFields = rawUsers.filter((user) => !user?.name || !user?.email || user?.age === undefined || user?.age === null);

  const alerts = [];
  if (inactiveUsers.length > 0) {
    alerts.push({
      type: 'warning',
      message: `${inactiveUsers.length} users have been inactive for 30+ days`,
      count: inactiveUsers.length,
    });
  }
  if (usersWithMissingFields.length > 0) {
    alerts.push({
      type: 'warning',
      message: `${usersWithMissingFields.length} user profiles need missing-field updates`,
      count: usersWithMissingFields.length,
    });
  }
  if (safeUsers.length === 0) {
    alerts.push({
      type: 'info',
      message: 'No users detected. System is ready for first entity registration.',
      count: 0,
    });
  }
  if (alerts.length === 0) {
    alerts.push({
      type: 'success',
      message: 'System healthy. No immediate user registry issues detected.',
      count: 0,
    });
  }

  const suggestions = [];
  if (safeUsers.length === 0) {
    suggestions.push('Create your first user to initialize the registry and start monitoring.');
  }
  if (inactiveUsers.length > 0) {
    suggestions.push('Review inactive users and re-engage or archive stale accounts.');
  }
  if (usersWithMissingFields.length > 0) {
    suggestions.push('Update incomplete user profiles to improve reporting accuracy.');
  }

  return {
    insights: {
      totalUsers: safeUsers.length,
      newUsersToday,
      newUsersWeek,
      inactiveUsersCount: inactiveUsers.length,
      mostActiveUser,
    },
    alerts,
    suggestions,
  };
};

export const createUser = async (userData) => {
  // Creating a user doc (note: this doesn't create auth credentials for them, just a record)
  const docRef = await addDoc(collection(db, 'users'), {
    ...userData,
    activityCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await trackUserAction({
    type: 'create',
    message: `User ${userData.name} was created`,
    metadata: { targetUserId: docRef.id, entity: 'user' },
  });

  return { _id: docRef.id, ...userData, activityCount: 0 };
};

export const updateUser = async (id, userData) => {
  const userRef = doc(db, 'users', id);
  await updateDoc(userRef, { ...userData, updatedAt: serverTimestamp() });

  await trackUserAction({
    type: 'update',
    message: `User ${userData.name || id} profile was updated`,
    metadata: { targetUserId: id, entity: 'user', fields: Object.keys(userData) },
  });

  return { _id: id, ...userData };
};

export const deleteUser = async (id) => {
  let targetName = id;
  try {
    const userDoc = await getDoc(doc(db, 'users', id));
    if (userDoc.exists()) {
      targetName = userDoc.data().name || id;
    }
  } catch (error) {
    console.error('Failed to load user before delete:', error);
  }

  await deleteDoc(doc(db, 'users', id));

  await trackUserAction({
    type: 'delete',
    message: `User ${targetName} was deleted`,
    metadata: { targetUserId: id, entity: 'user' },
  });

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
  return querySnapshot.docs.map((d) => ({ _id: d.id, ...normalizeFirestoreDoc(d.data()) }));
};

export const createTask = async (taskData) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');
  
  const fullTaskData = {
    ...taskData,
    userId: user.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, 'tasks'), fullTaskData);

  await incrementUserActivityCount(user.uid);
  await logActivity({
    type: 'create',
    message: `Task ${taskData.title} was created`,
    userId: user.uid,
    metadata: { targetTaskId: docRef.id, entity: 'task' },
  });

  return { _id: docRef.id, ...fullTaskData };
};

export const updateTask = async (id, taskData) => {
  const userId = getCurrentUserId();
  await updateDoc(doc(db, 'tasks', id), { ...taskData, updatedAt: serverTimestamp() });

  await incrementUserActivityCount(userId);
  await logActivity({
    type: 'update',
    message: `Task ${id} was updated`,
    userId,
    metadata: { targetTaskId: id, entity: 'task', fields: Object.keys(taskData) },
  });

  return { _id: id, ...taskData };
};

export const deleteTask = async (id) => {
  const userId = getCurrentUserId();
  await deleteDoc(doc(db, 'tasks', id));

  await incrementUserActivityCount(userId);
  await logActivity({
    type: 'delete',
    message: `Task ${id} was deleted`,
    userId,
    metadata: { targetTaskId: id, entity: 'task' },
  });

  return { _id: id };
};
