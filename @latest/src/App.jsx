import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [activities, setActivities] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const savedActivities = localStorage.getItem('activities');
    const savedRegistrations = localStorage.getItem('registrations');
    const savedNotifications = localStorage.getItem('notifications');
    
    if (savedActivities) setActivities(JSON.parse(savedActivities));
    if (savedRegistrations) setRegistrations(JSON.parse(savedRegistrations));
    if (savedNotifications) setNotifications(JSON.parse(savedNotifications));
  }, []);

  useEffect(() => {
    localStorage.setItem('activities', JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem('registrations', JSON.stringify(registrations));
  }, [registrations]);

  useEffect(() => {
    localStorage.setItem('notifications', JSON.stringify(notifications));
  }, [notifications]);

  return (
    <div className="app">
      {!isLoggedIn ? (
        <LoginPage 
          onStudentLogin={(name) => {
            setCurrentUser({ id: Math.random(), name });
            setRole('student');
            setIsLoggedIn(true);
          }}
          onAdminLogin={() => {
            setCurrentUser({ id: 'admin', name: 'Administrator' });
            setRole('admin');
            setIsLoggedIn(true);
          }}
        />
      ) : (
        <>
          <header>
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
                <button onClick={() => {
                  setIsLoggedIn(false);
                  setRole(null);
                  setCurrentUser(null);
                }} className="btn-logout">
                  Logout
                </button>
              </div>
            </div>
          </header>

          {role === 'admin' ? (
            <AdminDashboard 
              activities={activities}
              setActivities={setActivities}
              registrations={registrations}
              setNotifications={setNotifications}
            />
          ) : (
            <StudentDashboard
              activities={activities}
              registrations={registrations}
              setRegistrations={setRegistrations}
              notifications={notifications}
              setNotifications={setNotifications}
              currentUser={currentUser}
            />
          )}
        </>
      )}
    </div>
  );
}

function LoginPage({ onStudentLogin, onAdminLogin }) {
  const [loginMode, setLoginMode] = useState(null);
  const [studentId, setStudentId] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [error, setError] = useState('');

  // Sample student credentials for demo
  const studentAccounts = [
    { id: 'STU001', password: 'student123', name: 'Sidhu' },
    { id: 'STU002', password: 'pass123', name: 'John Doe' },
    { id: 'STU003', password: 'demo123', name: 'Jane Smith' }
  ];

  // Sample admin credentials for demo
  const adminAccounts = [
    { id: 'ADMIN001', password: 'admin123', name: 'Admin User' },
    { id: 'ADMIN002', password: 'manager123', name: 'Manager' }
  ];

  const handleStudentLogin = (e) => {
    e.preventDefault();
    if (!studentId.trim() || !studentPassword.trim()) {
      setError('Please enter both ID and password');
      return;
    }

    const account = studentAccounts.find(
      acc => acc.id === studentId && acc.password === studentPassword
    );

    if (account) {
      setError('');
      onStudentLogin(account.name);
    } else {
      setError('Invalid Student ID or Password');
      setStudentPassword('');
    }
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (!adminId.trim() || !adminPassword.trim()) {
      setError('Please enter both ID and password');
      return;
    }

    const account = adminAccounts.find(
      acc => acc.id === adminId && acc.password === adminPassword
    );

    if (account) {
      setError('');
      onAdminLogin();
    } else {
      setError('Invalid Admin ID or Password');
      setAdminPassword('');
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <h1>🎓 Student Extracurricular Activities</h1>
          <p>Welcome to the Activity Management Platform</p>
        </div>

        {!loginMode ? (
          <div className="login-mode-selector">
            <p className="mode-label">Select your login role:</p>
            <div className="mode-buttons">
              <button 
                onClick={() => {
                  setLoginMode('student');
                  setError('');
                  setStudentId('');
                  setStudentPassword('');
                }}
                className="mode-button student-mode"
              >
                <span className="mode-icon">👨‍🎓</span>
                <span className="mode-text">Student Login</span>
              </button>
              <button 
                onClick={() => {
                  setLoginMode('admin');
                  setError('');
                  setAdminId('');
                  setAdminPassword('');
                }}
                className="mode-button admin-mode"
              >
                <span className="mode-icon">🔐</span>
                <span className="mode-text">Admin Login</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {loginMode === 'student' ? (
              <form onSubmit={handleStudentLogin} className="login-form">
                <h2>Student Login</h2>
                <div className="form-group">
                  <label htmlFor="student-id">Student ID:</label>
                  <input
                    type="text"
                    id="student-id"
                    placeholder="e.g., STU001"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    autoFocus
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="student-password">Password:</label>
                  <input
                    type="password"
                    id="student-password"
                    placeholder="••••••••"
                    value={studentPassword}
                    onChange={(e) => setStudentPassword(e.target.value)}
                  />
                </div>
                {error && <div className="error-message">{error}</div>}
                <button type="submit" className="btn-login">Login as Student</button>
                <button 
                  type="button"
                  className="btn-back"
                  onClick={() => {
                    setLoginMode(null);
                    setError('');
                    setStudentId('');
                    setStudentPassword('');
                  }}
                >
                  Back
                </button>
              </form>
            ) : (
              <form onSubmit={handleAdminLogin} className="login-form">
                <h2>Admin Login</h2>
                <div className="form-group">
                  <label htmlFor="admin-id">Admin ID:</label>
                  <input
                    type="text"
                    id="admin-id"
                    placeholder="e.g., ADMIN001"
                    value={adminId}
                    onChange={(e) => setAdminId(e.target.value)}
                    autoFocus
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="admin-password">Password:</label>
                  <input
                    type="password"
                    id="admin-password"
                    placeholder="••••••••"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                  />
                </div>
                {error && <div className="error-message">{error}</div>}
                <button type="submit" className="btn-login">Login as Admin</button>
                <button 
                  type="button"
                  className="btn-back"
                  onClick={() => {
                    setLoginMode(null);
                    setError('');
                    setAdminId('');
                    setAdminPassword('');
                  }}
                >
                  Back
                </button>
              </form>
            )}
          </>
        )}

        <div className="login-footer">
        </div>
      </div>
    </div>
  );
}

function AdminDashboard({ activities, setActivities, registrations, setNotifications }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'club',
    description: '',
    date: '',
    capacity: '',
    status: 'upcoming'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      setActivities(activities.map(a => a.id === editingId ? { ...formData, id: editingId } : a));
      setNotifications(prev => [...prev, {
        id: Date.now(),
        message: `Activity "${formData.name}" has been updated`,
        timestamp: new Date().toISOString()
      }]);
    } else {
      const newActivity = { ...formData, id: Date.now() };
      setActivities([...activities, newActivity]);
      setNotifications(prev => [...prev, {
        id: Date.now(),
        message: `New activity "${formData.name}" is now available!`,
        timestamp: new Date().toISOString()
      }]);
    }
    setFormData({ name: '', type: 'club', description: '', date: '', capacity: '', status: 'upcoming' });
    setShowForm(false);
    setEditingId(null);
  };

  const handleEdit = (activity) => {
    setFormData(activity);
    setEditingId(activity.id);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    setActivities(activities.filter(a => a.id !== id));
  };

  const getParticipants = (activityId) => {
    return registrations.filter(r => r.activityId === activityId);
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h2>Admin Dashboard</h2>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : '+ Add Activity'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="activity-form">
          <input
            type="text"
            placeholder="Activity Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
            <option value="club">Club</option>
            <option value="sport">Sport</option>
            <option value="event">Event</option>
          </select>
          <textarea
            placeholder="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            required
          />
          <input
            type="datetime-local"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="Capacity"
            value={formData.capacity}
            onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
            required
          />
          <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
            <option value="upcoming">Upcoming</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
          </select>
          <button type="submit" className="btn-primary">
            {editingId ? 'Update Activity' : 'Create Activity'}
          </button>
        </form>
      )}

      <div className="activities-list">
        <h3>All Activities</h3>
        {activities.length === 0 ? (
          <p className="empty-state">No activities yet. Create one to get started!</p>
        ) : (
          activities.map(activity => {
            const participants = getParticipants(activity.id);
            return (
              <div key={activity.id} className="activity-card">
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
                        <li key={p.id}>{p.studentName} - {new Date(p.registeredAt).toLocaleDateString()}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>No participants yet</p>
                  )}
                </div>
                <div className="activity-actions">
                  <button onClick={() => handleEdit(activity)} className="btn-edit">Edit</button>
                  <button onClick={() => handleDelete(activity.id)} className="btn-delete">Delete</button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function StudentDashboard({ activities, registrations, setRegistrations, notifications, setNotifications, currentUser }) {
  const [filter, setFilter] = useState('all');

  const handleRegister = (activity) => {
    const participants = registrations.filter(r => r.activityId === activity.id);
    if (participants.length >= activity.capacity) {
      alert('Activity is full!');
      return;
    }
    if (registrations.some(r => r.activityId === activity.id && r.studentId === currentUser.id)) {
      alert('Already registered!');
      return;
    }
    setRegistrations([...registrations, {
      id: Date.now(),
      activityId: activity.id,
      studentId: currentUser.id,
      studentName: currentUser.name,
      registeredAt: new Date().toISOString()
    }]);
  };

  const handleUnregister = (activityId) => {
    setRegistrations(registrations.filter(r => !(r.activityId === activityId && r.studentId === currentUser.id)));
  };

  const isRegistered = (activityId) => {
    return registrations.some(r => r.activityId === activityId && r.studentId === currentUser.id);
  };

  const myActivities = activities.filter(a => isRegistered(a.id));

  const filteredActivities = filter === 'all' 
    ? activities 
    : activities.filter(a => a.type === filter);

  const clearNotifications = () => {
    setNotifications([]);
  };

  return (
    <div className="student-dashboard">
      <h2>Welcome, {currentUser.name}!</h2>

      {notifications.length > 0 && (
        <div className="notifications">
          <div className="notifications-header">
            <h3>🔔 Notifications ({notifications.length})</h3>
            <button onClick={clearNotifications} className="btn-clear">Clear All</button>
          </div>
          {notifications.slice(-5).reverse().map(notif => (
            <div key={notif.id} className="notification">
              {notif.message}
              <span className="timestamp">{new Date(notif.timestamp).toLocaleString()}</span>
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
              <div key={activity.id} className="activity-card registered">
                <h4>{activity.name}</h4>
                <span className={`badge ${activity.type}`}>{activity.type}</span>
                <p>{activity.description}</p>
                <div className="activity-details">
                  <span>📅 {new Date(activity.date).toLocaleString()}</span>
                </div>
                <button onClick={() => handleUnregister(activity.id)} className="btn-delete">
                  Unregister
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="available-activities">
        <div className="filter-bar">
          <h3>Available Activities</h3>
          <div className="filters">
            <button onClick={() => setFilter('all')} className={filter === 'all' ? 'active' : ''}>All</button>
            <button onClick={() => setFilter('club')} className={filter === 'club' ? 'active' : ''}>Clubs</button>
            <button onClick={() => setFilter('sport')} className={filter === 'sport' ? 'active' : ''}>Sports</button>
            <button onClick={() => setFilter('event')} className={filter === 'event' ? 'active' : ''}>Events</button>
          </div>
        </div>

        {filteredActivities.length === 0 ? (
          <p className="empty-state">No activities available.</p>
        ) : (
          <div className="activities-grid">
            {filteredActivities.map(activity => {
              const participants = registrations.filter(r => r.activityId === activity.id);
              const registered = isRegistered(activity.id);
              const isFull = participants.length >= activity.capacity;

              return (
                <div key={activity.id} className={`activity-card ${registered ? 'registered' : ''}`}>
                  <h4>{activity.name}</h4>
                  <span className={`badge ${activity.type}`}>{activity.type}</span>
                  <span className={`badge ${activity.status}`}>{activity.status}</span>
                  <p>{activity.description}</p>
                  <div className="activity-details">
                    <span>📅 {new Date(activity.date).toLocaleString()}</span>
                    <span>👥 {participants.length}/{activity.capacity}</span>
                  </div>
                  {registered ? (
                    <button onClick={() => handleUnregister(activity.id)} className="btn-delete">
                      Unregister
                    </button>
                  ) : (
                    <button 
                      onClick={() => handleRegister(activity)} 
                      className="btn-primary"
                      disabled={isFull}
                    >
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
