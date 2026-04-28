const BASE = 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('token');

const headers = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${getToken()}`,
});

const handle = async (promise) => {
  const res = await promise;
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};

// Auth
export const login = (userId, password) =>
  handle(fetch(`${BASE}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId, password }) }));

export const verifyMfa = (userId, mfaCode) =>
  handle(fetch(`${BASE}/auth/verify-mfa`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId, mfaCode }) }));

// Activities
export const getActivities = () =>
  handle(fetch(`${BASE}/activities`, { headers: headers() }));

export const createActivity = (data) =>
  handle(fetch(`${BASE}/activities`, { method: 'POST', headers: headers(), body: JSON.stringify(data) }));

export const updateActivity = (id, data) =>
  handle(fetch(`${BASE}/activities/${id}`, { method: 'PUT', headers: headers(), body: JSON.stringify(data) }));

export const deleteActivity = (id) =>
  handle(fetch(`${BASE}/activities/${id}`, { method: 'DELETE', headers: headers() }));

// Registrations
export const getRegistrations = () =>
  handle(fetch(`${BASE}/registrations`, { headers: headers() }));

export const registerActivity = (activityId) =>
  handle(fetch(`${BASE}/registrations`, { method: 'POST', headers: headers(), body: JSON.stringify({ activityId }) }));

export const unregisterActivity = (activityId) =>
  handle(fetch(`${BASE}/registrations/${activityId}`, { method: 'DELETE', headers: headers() }));

export const getActivityParticipants = (activityId) =>
  handle(fetch(`${BASE}/registrations/activity/${activityId}`, { headers: headers() }));

// Notifications
export const getNotifications = () =>
  handle(fetch(`${BASE}/notifications`, { headers: headers() }));

export const clearNotifications = () =>
  handle(fetch(`${BASE}/notifications`, { method: 'DELETE', headers: headers() }));
