# Happy Nursery - Kindergarten Website

A modern nursery management website built with Angular v19 and TailwindCSS.

## Features

1. **Home Page** - Welcome page with information about the nursery
2. **Public Activities Dashboard** - View all available activities (accessible to everyone)
3. **Attendance Dashboard** - Monitor client attendance (requires authentication)
4. **Activity Logs** - View activity logs for children (for authenticated users and parents)
5. **Parent Registration Form** - Form for new parents to register their children
6. **Authentication** - Login/Register system with role-based access
7. **Contacts** - Contact information and team details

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

## Demo Accounts

For testing purposes, you can use these demo accounts:

- **Admin**: admin@nursery.com / password
- **Staff**: staff@nursery.com / password
- **Parent**: parent@example.com / password

Or register a new account with any email and password "password".

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── activities-dashboard/    # Public activities view
│   │   ├── attendance-dashboard/     # Attendance monitoring (authenticated)
│   │   ├── activities-logs/          # Activity logs (authenticated)
│   │   ├── auth/                      # Login/Register
│   │   ├── contacts/                  # Contact information
│   │   ├── home/                      # Home page
│   │   └── parent-registration/       # Registration form
│   ├── guards/
│   │   └── auth.guard.ts              # Route protection
│   ├── services/
│   │   ├── activities.service.ts      # Activities data service
│   │   ├── attendance.service.ts     # Attendance data service
│   │   └── auth.service.ts            # Authentication service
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
- Role-based access control (Admin, Staff, Parent)
- Protected routes using guards
- Session management with localStorage

### Activities Dashboard
- Public view of all nursery activities
- Activity categories (Art, Music, Sports, Learning, Outdoor)
- Activity descriptions and dates

### Attendance Dashboard
- View attendance records by date
- Track check-in/check-out times
- Status indicators (Present, Absent, Late, Early Pickup)
- Summary statistics

### Activity Logs
- View activity participation logs
- Filter by activity type
- Notes and photos (when available)
- Role-based filtering (parents see their children's logs)

### Parent Registration
- Comprehensive registration form
- Child and parent information
- Emergency contact details
- Medical information and special needs

## Notes

- This is a demo application with mock data
- Authentication is simplified for demonstration
- Data is stored in-memory (not persisted)
- In a production environment, you would connect to a backend API

## License

This project is for demonstration purposes.
# kindergarten-system
