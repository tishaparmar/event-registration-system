# Event Registration System (ERS)

A full-featured event management platform with role-based access control for participants, organizers, and administrators.

## Features

### For Participants
- Browse and search approved events
- Register for events with one click
- View upcoming and past registrations
- Download certificates for attended events
- Receive notifications for event updates

### For Organizers
- Create and manage events
- Edit event details
- View event registrants
- Mark attendance for participants
- Receive notifications for event approvals/rejections

### For Administrators
- Approve or reject events created by organizers
- View all users and events
- Manage the entire system
- Generate reports

## Quick Start

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create and activate virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Seed the database with sample users:
   ```bash
   python scripts/seed.py
   ```

5. Run the backend server:
   ```bash
   python run.py
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

## Default Users

The seeding script creates these default users:

- **Admin**: `admin@ers.local` / `adminpass`
- **Organizer**: `org@ers.local` / `orgpass`  
- **Participant**: `part@ers.local` / `partpass`

## How to Use

1. **Login**: Use any of the default credentials above
2. **Admin Workflow**:
   - Login as admin
   - Go to Admin Dashboard
   - Approve/reject events created by organizers
   - View all users and events

3. **Organizer Workflow**:
   - Login as organizer
   - Create events in Organizer Dashboard
   - Wait for admin approval
   - View registrants and mark attendance

4. **Participant Workflow**:
   - Login as participant
   - Browse approved events
   - Register for events
   - Download certificates after attendance

## Technical Stack

- **Backend**: Flask, SQLAlchemy, JWT Authentication
- **Frontend**: Next.js, TypeScript, Tailwind CSS
- **Database**: SQLite (development)
- **Authentication**: JWT with role-based access control

## API Endpoints

- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user info
- `GET /api/events/approved` - Get approved events
- `POST /api/events/{id}/register` - Register for event
- `GET /api/events/my-registrations` - Get user's registrations
- `GET /api/admin/events` - Get all events (admin)
- `PATCH /api/admin/events/{id}` - Approve/reject event (admin)

## File Structure

```
ers/
├── backend/
│   ├── app/
│   │   ├── auth.py          # Authentication endpoints
│   │   ├── events.py        # Event management
│   │   ├── admin.py         # Admin functions
│   │   ├── notifications.py # Notification system
│   │   ├── models.py        # Database models
│   │   └── certificate.py   # Certificate generation
│   └── scripts/
│       └── seed.py          # Database seeding
└── frontend/
    ├── app/
    │   ├── dashboard/
    │   │   ├── participant/ # Participant dashboard
    │   │   ├── organizer/   # Organizer dashboard
    │   │   └── admin/       # Admin dashboard
    │   └── login/           # Login page
    └── components/
        ├── notification-panel.tsx
        └── ui/              # Reusable UI components
```

## Troubleshooting

- **Routing Issues**: Clear browser cookies and localStorage
- **Backend Errors**: Check if all dependencies are installed
- **Database Issues**: Delete `backend/instance/data.db` and re-run seed script
- **CORS Issues**: Ensure backend is running on port 5000

## Development Notes

- The system uses JWT tokens stored in both localStorage and cookies
- Middleware handles role-based routing
- All API calls include proper error handling
- Responsive design works on mobile and desktop
- Real-time notifications are implemented via API polling
