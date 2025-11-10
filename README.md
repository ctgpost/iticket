# Air Travel Management System

A comprehensive air travel ticket management system designed for travel agencies to manage bookings, sales, Umrah pilgrimages, and wholesale ticket purchases.

## Features

- **Dashboard**: Real-time statistics and quick actions
- **Countries Module**: Interactive country listings with ticket availability
- **Ticket Purchase**: Multi-ticket wholesale purchasing with variants
- **Umrah Group Tickets**: Manage group bookings for Umrah pilgrimage
- **Booking & Sales**: Complete booking workflow
- **Umrah Module**: Package and non-package pilgrimage management
- **Reports**: Detailed reporting with filtering and export
- **User Management**: Role-based access control
- **Settings**: System configuration and data backup/restore

## Technology Stack

- React 18 (Production)
- TailwindCSS
- Lucide Icons
- Trickle Database
- **Progressive Web App (PWA)** - Fully installable with offline support

## Demo Credentials

- **Admin**: username: `admin`, password: `admin123`
- **Manager**: username: `manager`, password: `manager123`
- **Staff**: username: `staff`, password: `staff123`

## Deploy to Vercel

### Quick Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone)

### Manual Deployment

1. **Install Vercel CLI** (if not already installed):
   ```bash
   npm install -g vercel
   ```

2. **Navigate to project directory**:
   ```bash
   cd air-travel-management
   ```

3. **Login to Vercel**:
   ```bash
   vercel login
   ```

4. **Deploy**:
   ```bash
   vercel
   ```

5. **For production deployment**:
   ```bash
   vercel --prod
   ```

### Configuration

The project includes:
- `vercel.json` - Vercel configuration for routing
- `package.json` - Project metadata
- `.gitignore` - Git ignore rules

### Environment Setup

No environment variables are required as the application uses:
- CDN-hosted libraries (React, TailwindCSS)
- Trickle Database for data persistence

## Local Development

Simply open `index.html` in a modern web browser. No build step required.

For a better development experience with live reload:
```bash
npx serve .
```

## Project Structure

```
air-travel-management/
├── index.html              # Main entry point
├── app.js                  # Main application logic
├── components/             # React components
│   ├── Dashboard.js
│   ├── Header.js
│   ├── Sidebar.js
│   ├── Modal.js
│   ├── Alert.js
│   └── MobileBottomNav.js
├── modules/                # Feature modules
│   ├── CountriesModule.js
│   ├── PurchaseModule.js
│   ├── BookingModule.js
│   ├── UmrahModule.js
│   ├── UmrahGroupTicketModule.js
│   ├── ReportsModule.js
│   ├── UsersModule.js
│   └── SettingsModule.js
├── utils/                  # Utility functions
│   └── auth.js
├── trickle/                # Project metadata
│   ├── notes/
│   │   └── README.md
│   └── rules/
│       └── rule_for_readme_maintenance.md
├── vercel.json            # Vercel configuration
├── package.json           # Project metadata
└── README.md              # This file
```

## Database Schema

The application uses Trickle Database with the following tables:
- `booking` - Flight bookings
- `ticket_purchase` - Wholesale ticket purchases
- `umrah_package` - Umrah package bookings
- `umrah_non_package` - Umrah non-package bookings
- `umrah_group_ticket` - Group Umrah tickets
- `country` - Country information
- `airport` - Airport details (25+ airports)
- `airline` - Airline information (50+ airlines)
- `user` - User accounts
- `system_setting` - System configuration

## User Roles & Permissions

### Admin
- Full system access
- Ticket purchases and inventory management
- User management
- System settings and backup/restore

### Manager
- Booking and sales
- Umrah module access
- Reports viewing
- Limited system settings

### Staff
- Booking creation
- Reports viewing
- Customer data entry

## Support

For technical support or inquiries, contact: support@trickle.so

## License

MIT License - © 2025 AirTravel Management