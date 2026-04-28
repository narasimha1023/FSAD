import { useState, useEffect, useCallback } from 'react';
import './App.css';
import * as api from './api';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [activities, setActivities] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [acts, regs, notifs] = await Promise.all([
        api.getActivities(),
        api.getRegistrations(),
        api.getNotifications(),
      ]);
      setActivities(acts);
      setRegistrations(regs);
      setNotifications(notifs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) fetchAll();
  }, [isLoggedIn, fetchAll]);

  const handleLogin = (user) => {
    localStorage.setItem('token', user.token);
    setCurrentUser({ id: user.id, name: user.name });
    setRole(user.role);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setRole(null);
    setCurrentUser(null);
    setActivities([]);
    setRegistrations([]);
    setNotifications([]);
  };

  return (
    <div className="app">
      {!isLoggedIn ? (
        <LoginPage onLogin={handleLogin} />
      ) : (
        <>
          <header>
            <div className="header-content">
              <h1>Student Extracurricular Activities Platform</h1>
              <div className="header-controls">
                <div className="role-toggle">
                  <button onClick={() => setRole('student')} className={role === 'student' ? 'active' : ''}>
                    Student View
                  </button>
                  <button onClick={() => setRole('admin')} className={role === 'admin' ? 'active' : ''}>
                    Admin View
                  </button>
                </div>
                <div className="user-info">
                  <span>👤 {currentUser.name}</span>
                  <button onClick={handleLogout} className="btn-logout">Logout</button>
                </div>
              </div>
            </div>
          </header>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '4rem', fontSize: '1.2rem', color: '#667eea' }}>Loading...</div>
          ) : role === 'admin' ? (
            <AdminDashboard
              activities={activities}
              registrations={registrations}
              onRefresh={fetchAll}
            />
          ) : (
            <StudentDashboard
              activities={activities}
              registrations={registrations}
              notifications={notifications}
              currentUser={currentUser}
              onRefresh={fetchAll}
              setNotifications={setNotifications}
            />
          )}
        </>
      )}
    </div>
  );
}

function LoginPage({ onLogin }) {
  const [loginMode, setLoginMode] = useState(null);
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [mfaStep, setMfaStep] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [pendingUserId, setPendingUserId] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleCredentials = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.login(userId, password);
      setPendingUserId(res.userId);
      setMfaStep(true);
      alert(`MFA Code (demo): ${res.mfaCode}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleMfa = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await api.verifyMfa(pendingUserId, mfaCode);
      onLogin(user);
    } catch (err) {
      setError(err.message);
      setMfaCode('');
    } finally {
      setSubmitting(false);
    }
  };

  const resetMode = () => {
    setLoginMode(null);
    setUserId('');
    setPassword('');
    setMfaStep(false);
    setMfaCode('');
    setPendingUserId(null);
    setError('');
  };

  return (
    <div className="login-page">
      {!loginMode && (
        <div className="login-mode-selector">
          <div className="mode-buttons">
            <button onClick={() => setLoginMode('student')} className="mode-button student-mode">
              <span className="mode-icon">👨‍🎓</span>
              <span className="mode-text">Student</span>
            </button>
            <button onClick={() => setLoginMode('admin')} className="mode-button admin-mode">
              <span className="mode-icon">🔐</span>
              <span className="mode-text">Admin</span>
            </button>
          </div>
        </div>
      )}

      <div className="login-container">
        <div className="login-header">
          <h1>🎓 Student Extracurricular Activities</h1>
          <p>Welcome to the Activity Management Platform</p>
        </div>

        {!loginMode ? (
          <div style={{ textAlign: 'center', color: '#546e7a', fontSize: '1.1rem' }}>
            <p>👈 Select your login role from the top right panel</p>
          </div>
        ) : mfaStep ? (
          <form onSubmit={handleMfa} className="login-form">
            <h2>Two-Factor Authentication</h2>
            <div className="mfa-info">
              <p>🔐 Enter the 6-digit code sent to your registered email/phone</p>
            </div>
            <div className="form-group">
              <label htmlFor="mfa-code">MFA Code:</label>
              <input
                type="text"
                id="mfa-code"
                placeholder="000000"
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.slice(0, 6))}
                maxLength="6"
                autoFocus
              />
            </div>
            {error && <div className="error-message">{error}</div>}
            <button type="submit" className="btn-login" disabled={submitting}>
              {submitting ? 'Verifying...' : 'Verify MFA Code'}
            </button>
            <button type="button" className="btn-back" onClick={resetMode}>Back to Login</button>
          </form>
        ) : (
          <form onSubmit={handleCredentials} className="login-form">
            <h2>{loginMode === 'student' ? 'Student Login' : 'Admin Login'}</h2>
            <div className="form-group">
              <label>{loginMode === 'student' ? 'Student ID:' : 'Admin ID:'}</label>
              <input
                type="text"
                placeholder={loginMode === 'student' ? 'e.g., STU001' : 'e.g., ADMIN001'}
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                autoFocus
              />
            </div>
            <div className="form-group">
              <label>Password:</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && <div className="error-message">{error}</div>}
            <button type="submit" className="btn-login" disabled={submitting}>
              {submitting ? 'Logging in...' : `Login as ${loginMode === 'student' ? 'Student' : 'Admin'}`}
            </button>
            <button type="button" className="btn-back" onClick={resetMode}>Back</button>
          </form>
        )}
        <div className="login-footer" />
      </div>
    </div>
  );
}

function AdminDashboard({ activities, registrations, onRefresh }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '', type: 'club', description: '', date: '', capacity: '', status: 'upcoming'
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.updateActivity(editingId, formData);
      } else {
        await api.createActivity(formData);
      }
      setFormData({ name: '', type: 'club', description: '', date: '', capacity: '', status: 'upcoming' });
      setShowForm(false);
      setEditingId(null);
      onRefresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (activity) => {
    const date = activity.date ? new Date(activity.date).toISOString().slice(0, 16) : '';
    setFormData({ ...activity, date });
    setEditingId(activity._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteActivity(id);
      onRefresh();
    } catch (err) {
      alert(err.message);
    }
  };

  const getParticipants = (activityId) =>
    registrations.filter(r => (r.activity?._id || r.activity) === activityId);

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h2>Admin Dashboard</h2>
        <button onClick={() => { setShowForm(!showForm); setEditingId(null); setFormData({ name: '', type: 'club', description: '', date: '', capacity: '', status: 'upcoming' }); }} className="btn-primary">
          {showForm ? 'Cancel' : '+ Add Activity'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="activity-form">
          <input type="text" placeholder="Activity Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
          <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
            <option value="club">Club</option>
            <option value="sport">Sport</option>
            <option value="event">Event</option>
          </select>
          <textarea placeholder="Description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required />
          <input type="datetime-local" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required />
          <input type="number" placeholder="Capacity" value={formData.capacity} onChange={(e) => setFormData({ ...formData, capacity: e.target.value })} required />
          <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
            <option value="upcoming">Upcoming</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
          </select>
          {error && <div className="error-message">{error}</div>}
          <button type="submit" className="btn-primary">{editingId ? 'Update Activity' : 'Create Activity'}</button>
        </form>
      )}

      <div className="activities-list">
        <h3>All Activities</h3>
        {activities.length === 0 ? (
          <p className="empty-state">No activities yet. Create one to get started!</p>
        ) : (
          activities.map(activity => {
            const participants = getParticipants(activity._id);
            return (
              <div key={activity._id} className="activity-card">
                <div className="activity-header">
                  <h4>{activity.name}</h4>
                  <span className={`badge ${activity.type}`}>{activity.type}</span>
                  <span className={`badge ${activity.status}`}>{activity.status}</span>
                </div>
                <p>{activity.description}</p>
                <div className="activity-details">
                  <span>📅 {new Date(activity.date).toLocaleString()}</span>
                  <span>👥 {participants.length}/{activity.capacity}</span>
                </div>
                <div className="participants">
                  <strong>Participants:</strong>
                  {participants.length > 0 ? (
                    <ul>
                      {participants.map(p => (
                        <li key={p._id}>{p.student?.name || p.studentName} — {new Date(p.createdAt).toLocaleDateString()}</li>
                      ))}
                    </ul>
                  ) : <p>No participants yet</p>}
                </div>
                <div className="activity-actions">
                  <button onClick={() => handleEdit(activity)} className="btn-edit">Edit</button>
                  <button onClick={() => handleDelete(activity._id)} className="btn-delete">Delete</button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function StudentDashboard({ activities, registrations, notifications, currentUser, onRefresh, setNotifications }) {
  const [filter, setFilter] = useState('all');

  const handleRegister = async (activity) => {
    try {
      await api.registerActivity(activity._id);
      onRefresh();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUnregister = async (activityId) => {
    try {
      await api.unregisterActivity(activityId);
      onRefresh();
    } catch (err) {
      alert(err.message);
    }
  };

  const isRegistered = (activityId) =>
    registrations.some(r => (r.activity?._id || r.activity) === activityId);

  const myActivities = activities.filter(a => isRegistered(a._id));

  const filteredActivities = filter === 'all' ? activities : activities.filter(a => a.type === filter);

  const handleClearNotifications = async () => {
    try {
      await api.clearNotifications();
      setNotifications([]);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="student-dashboard">
      <h2>Welcome, {currentUser.name}!</h2>

      {notifications.length > 0 && (
        <div className="notifications">
          <div className="notifications-header">
            <h3>🔔 Notifications ({notifications.length})</h3>
            <button onClick={handleClearNotifications} className="btn-clear">Clear All</button>
          </div>
          {notifications.slice(0, 5).map(notif => (
            <div key={notif._id} className="notification">
              {notif.message}
              <span className="timestamp">{new Date(notif.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}

      <div className="my-activities">
        <h3>My Registered Activities ({myActivities.length})</h3>
        {myActivities.length === 0 ? (
          <p className="empty-state">You haven't registered for any activities yet.</p>
        ) : (
          <div className="activities-grid">
            {myActivities.map(activity => (
              <div key={activity._id} className="activity-card registered">
                <h4>{activity.name}</h4>
                <span className={`badge ${activity.type}`}>{activity.type}</span>
                <p>{activity.description}</p>
                <div className="activity-details">
                  <span>📅 {new Date(activity.date).toLocaleString()}</span>
                </div>
                <button onClick={() => handleUnregister(activity._id)} className="btn-delete">Unregister</button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="available-activities">
        <div className="filter-bar">
          <h3>Available Activities</h3>
          <div className="filters">
            {['all', 'club', 'sport', 'event'].map(f => (
              <button key={f} onClick={() => setFilter(f)} className={filter === f ? 'active' : ''}>
                {f.charAt(0).toUpperCase() + f.slice(1)}{f === 'club' ? 's' : f === 'sport' ? 's' : f === 'event' ? 's' : ''}
              </button>
            ))}
          </div>
        </div>

        {filteredActivities.length === 0 ? (
          <p className="empty-state">No activities available.</p>
        ) : (
          <div className="activities-grid">
            {filteredActivities.map(activity => {
              const count = registrations.filter(r => (r.activity?._id || r.activity) === activity._id).length;
              const registered = isRegistered(activity._id);
              const isFull = count >= activity.capacity;

              return (
                <div key={activity._id} className={`activity-card ${registered ? 'registered' : ''}`}>
                  <h4>{activity.name}</h4>
                  <span className={`badge ${activity.type}`}>{activity.type}</span>
                  <span className={`badge ${activity.status}`}>{activity.status}</span>
                  <p>{activity.description}</p>
                  <div className="activity-details">
                    <span>📅 {new Date(activity.date).toLocaleString()}</span>
                    <span>👥 {count}/{activity.capacity}</span>
                  </div>
                  {registered ? (
                    <button onClick={() => handleUnregister(activity._id)} className="btn-delete">Unregister</button>
                  ) : (
                    <button onClick={() => handleRegister(activity)} className="btn-primary" disabled={isFull}>
                      {isFull ? 'Full' : 'Register'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
