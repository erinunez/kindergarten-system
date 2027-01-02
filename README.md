# Happy Nursery - Kindergarten Website

A modern nursery management website built with Angular v19 and TailwindCSS.

## Features

1. **Home Page** - Welcome page with information about the nursery
2. **Activities Dashboard** - View activities and their images (requires authentication); teachers and admins manage them
3. **Attendance Dashboard** - Monitor client attendance (requires authentication)
4. **Activity Logs** - See who created, updated or deleted activities (admin)
5. **Parent Registration Form** - Form for new parents to register their children
6. **Authentication** - Login/Register system with role-based access
7. **Contacts** - Contact information and the teachers from the user list (names and photos only, no login needed)

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)

### Installation

1. Navigate to the project directory:
```bash
cd kindergarten-app
```

2. Install dependencies:
```bash
npm install
```

### Development Server

Run the development server:
```bash
npm start
```

Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

### Build

Build the project for production:
```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## Backend API

The app talks to the Laravel backend in the `kindergarten-app` project. The backend address is `baseUrl` in:

- `src/environments/environment.development.ts` - used by `npm start`: the app at `http://localhost:4200` calls the backend at `http://localhost:80`
- `src/environments/environment.ts` - used by production builds: empty, meaning the backend is on the same host as the site

The backend only accepts browser requests from `http://localhost:4200` (see its `config/cors.php`).

Register a parent account on the Login page. An admin adds the other accounts on the Users page and gives each user their password. Create the first admin in the backend project with `php artisan user:create-admin`.

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── activities-dashboard/    # Activities list (authenticated)
│   │   ├── attendance-dashboard/     # Attendance monitoring (authenticated)
│   │   ├── activities-logs/          # Who changed which activity (admin)
│   │   ├── avatar/                    # A person's photo, or their first letter
│   │   ├── camera/                    # Takes a photo on the page
│   │   ├── clock-in/                  # Record a child's arrival or absence (teacher, admin)
│   │   ├── clock-out/                 # Record a child's pickup (teacher, admin)
│   │   ├── auth/                      # Login/Register
│   │   ├── contacts/                  # Contact information
│   │   ├── confirm-delete/            # Asks before something is deleted
│   │   ├── home/                      # Home page
│   │   ├── my-photo/                  # The logged-in user's own photo
│   │   ├── parent-registration/       # Registration form
│   │   ├── parents/                   # Parent management and linked children (admin)
│   │   ├── photo-field/               # Form field to add or remove a photo
│   │   ├── students/                  # Student management (teacher, admin)
│   │   └── users/                     # User management (admin)
│   ├── guards/
│   │   └── auth.guard.ts              # Login and role protection
│   ├── interceptors/
│   │   └── auth.interceptor.ts        # Bearer token, 401/403 handling
│   ├── models/                        # API request and response types
│   ├── services/
│   │   ├── activities.service.ts      # Activities and activity log API
│   │   ├── attendance.service.ts     # Attendance API
│   │   ├── auth.service.ts            # Login, register, logout, session
│   │   ├── student.service.ts         # Student API
│   │   └── user.service.ts            # User API
│   ├── app.component.ts              # Main app component
│   └── app.routes.ts                  # Application routes
```

## Technologies Used

- **Angular 19** - Frontend framework
- **TailwindCSS 3** - Utility-first CSS framework
- **TypeScript** - Typed JavaScript
- **RxJS** - Reactive programming

## Features in Detail

### Authentication
- Login/Register functionality
- Role-based access control (Admin, Teacher, Parent)
- Protected routes using guards
- Every user can change their own password, which logs out their other devices
- Every user can add, replace or remove their own photo from the header
- Session kept in sessionStorage, so closing the tab logs you out

### Activities Dashboard
- Visible to admins, teachers and parents after login
- Admins and teachers create activities with up to 10 images
- Teachers edit and delete their own activities, admins any activity
- Activity categories (Art, Music, Sports, Learning, Outdoor)
- Activity descriptions and dates

### Attendance Dashboard
- View attendance records by date
- Clock In page: arrival time, present/late/absent, temperature and a photo as proof of attendance, taken with the camera or chosen from the device
- Clock Out page: pickup time and early pickup, for children who clocked in that day
- Find a student by typing part of the name on both pages
- Status indicators (Present, Absent, Late, Early Pickup)
- Summary statistics

### Activity Logs
- Admins see who created, updated or deleted each activity, and when
- Filter by action
- Entries are kept after the activity or the user is deleted

### Parent Registration
- Comprehensive registration form
- Child and parent information
- Emergency contact details
- Medical information and special needs

## Notes

- Login, registration, students, parents, users, activities, activity logs and attendance are stored by the backend
- A student has one attendance record per day: recording the same day again replaces it, but keeps its photo until a new one is added or the student is marked absent
- The camera only shows on the page over HTTPS or on localhost; elsewhere the button opens the phone's own camera app
- Photos are private: they open with a signed link that expires after an hour. Only teachers' photos are linked publicly, on the Contacts page
- Child registrations are sample data held in memory: the backend has no API for them yet

## License

This project is for demonstration purposes.
# kindergarten-system
