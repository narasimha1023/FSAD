# Student Extracurricular Activities Platform

A web application for managing student involvement in extracurricular activities including clubs, sports, and events.

## Features

### Admin Dashboard
- **Activity Management**: Create, edit, and delete activities (clubs, sports, events)
- **Schedule Management**: Set dates, capacity, and status for activities
- **Participation Tracking**: View all registered students for each activity
- **Real-time Updates**: Send notifications to students about new or updated activities

### Student Dashboard
- **Activity Registration**: Browse and register for available activities
- **Participation Tracking**: View all registered activities in one place
- **Event Notifications**: Receive updates about new activities and changes
- **Activity Filtering**: Filter activities by type (clubs, sports, events)
- **Capacity Monitoring**: See available spots before registering

## Tech Stack
- React 19
- Vite
- LocalStorage for data persistence

## Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

## Usage

### Switching Views
Use the toggle buttons in the header to switch between Student and Admin views.

### Admin Operations
1. Click "Add Activity" to create a new activity
2. Fill in the activity details (name, type, description, date, capacity, status)
3. Click "Create Activity" to save
4. Edit or delete activities using the action buttons on each card
5. View participant lists for each activity

### Student Operations
1. Browse available activities in the "Available Activities" section
2. Use filters to find specific types of activities
3. Click "Register" to join an activity
4. View your registered activities in "My Registered Activities"
5. Click "Unregister" to leave an activity
6. Check notifications for updates

## Data Persistence
All data is stored in browser localStorage, so it persists across page refreshes.

## Future Enhancements
- Backend API integration
- User authentication
- Email notifications
- Calendar integration
- Attendance tracking
- Activity ratings and reviews
