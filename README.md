# Stone & Machine Enterprise

A comprehensive full-stack enterprise management system designed for Stone & Machine businesses. This application provides integrated solutions for project management, finance tracking, inventory control, procurement, and customer support.

## 📋 Project Overview

Stone & Machine Enterprise is a modern, scalable web application built with a **Node.js/Express** backend and a **React** frontend. It offers a complete suite of tools for managing all aspects of a stone and machinery enterprise, including client management, project tracking, financial operations, and administrative controls.

## 🏗️ Architecture

### Frontend
- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS v4
- **State Management**: React Context (AuthContext, ThemeContext)
- **HTTP Client**: Axios
- **Real-time Communication**: Socket.io Client
- **Charts & Analytics**: Chart.js with react-chartjs-2
- **PDF Generation**: jsPDF with autotable
- **UI Components**: Lucide React, Framer Motion
- **Routing**: React Router v7

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js v5
- **Database**: MySQL with Prisma ORM
- **Authentication**: JWT + MFA (TOTP with Speakeasy)
- **Password Hashing**: Argon2 & bcryptjs
- **Real-time**: Socket.io
- **Security**: CORS, QR Code generation
- **Decimal Precision**: Decimal.js for financial calculations

## 📁 Project Structure

```
root/
├── backend/                    # Express.js backend
│   ├── src/
│   │   ├── index.ts           # Server entry point
│   │   ├── prisma.ts          # Prisma client
│   │   ├── controllers/       # Business logic handlers
│   │   ├── routes/            # API endpoints
│   │   ├── middleware/        # Auth, error handling
│   │   ├── services/          # Business services
│   │   └── utils/             # Utility functions
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema
│   │   ├── seed.ts            # Database seeding
│   │   └── migrations/        # Database migrations
│   └── package.json
│
├── frontend/                   # React + Vite frontend
│   ├── src/
│   │   ├── main.tsx           # React entry point
│   │   ├── App.tsx            # Root component
│   │   ├── pages/             # Page components
│   │   ├── components/        # Reusable components
│   │   ├── context/           # React Context
│   │   ├── services/          # API services
│   │   └── assets/            # Static assets
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md                   # This file
```

## 🔑 Key Features

### User Management
- Multi-role authentication (Admin, Manager, Finance, Operations, Customer)
- JWT-based session management
- Two-Factor Authentication (2FA/MFA) with TOTP
- User profile management with theme preferences (Light/Dark/System)
- Password reset functionality with token-based verification
- Profile image support

### Finance & Accounting
- **Invoice Management**: Create, track, and manage invoices
- **Expense Tracking**: Categorize expenses (Salary, Utilities, Rent, Raw Material, Maintenance)
- **Financial Analytics**: Real-time dashboards with Chart.js visualizations
- **Payment Tracking**: Multiple payment methods (Cash, Bank Transfer, Cheque)
- **Payment Status**: Track payment status (Paid, Partial, Pending)

### Project Management
- **Project Lifecycle**: Track projects from enquiry to completion
- **Status Tracking**: Enquiry → Processing → Installing → Completed/On-Hold/Cancelled
- **Project Requirements**: Detailed requirement management with priority levels
- **Requirements Status**: Submitted → Review → In-Progress → Completed/Cancelled
- **Priority System**: Low, Medium, High, Urgent

### Machinery & Inventory
- **Machinery Catalog**: Manage machinery inventory by category
- **Categories**: Routing, Cutting, Polishing, Logistics, Other
- **Inventory Tracking**: Real-time inventory management
- **Gallery Management**: Visual documentation of machinery

### Procurement
- Procurement request management
- Supplier tracking
- Purchase order handling
- Procurement analytics and reporting

### Customer Relations
- **Leads Management**: Track potential and active leads
- **Client Management**: Comprehensive client database
- **Studio Requests**: Handle studio-related client requests
- **Support Tickets**: Integrated support ticketing system
- **Admin Chat Manager**: Real-time communication with customers

### Notifications & Communication
- Real-time notifications system
- Email notifications (integrated framework)
- Broadcast messaging to multiple users
- In-app notification center
- Socket.io-powered live updates

### Admin & Operations
- **Admin Dashboard**: Comprehensive admin panel
- **System Settings**: Configure system-wide parameters
- **User Management**: Manage user accounts and permissions
- **Menu Permissions**: Role-based access control (RBAC)
- **Broadcast System**: Send system-wide messages
- **Audit Logging**: Track user actions and system changes
- **Security Logs**: Monitor security events and access logs

### Security Features
- Role-based access control (RBAC)
- JWT token-based authentication
- Multi-Factor Authentication (MFA/2FA)
- Password encryption with Argon2
- Audit trail logging
- Security logs monitoring
- CORS protection
- Request validation and sanitization
- Secure password reset tokens with expiry

## 🗄️ Database Models

The application uses Prisma ORM with MySQL. Key models include:

- **User**: Core user entity with roles and preferences
- **Project**: Project lifecycle management
- **Invoice**: Financial invoice tracking
- **Expense**: Expense categorization and tracking
- **Machinery**: Equipment inventory
- **Procurement**: Purchase order management
- **SupportTicket**: Customer support tickets
- **StudioRequest**: Studio-related requests
- **Notification**: User notification system
- **ChatMessage**: Real-time messaging
- **Broadcast**: System-wide announcements
- **AuditLog**: Activity tracking
- **SecurityLog**: Security event logging
- **SystemConfig**: System configuration
- **Requirement**: Project requirements tracking

**Enums**:
- `Role`: ADMIN, MANAGER, FINANCE, OPERATIONS, CUSTOMER
- `ProjectStatus`: ENQUIRY, PROCESSING, INSTALLING, COMPLETED, ON_HOLD, CANCELLED
- `RequirementStatus`: SUBMITTED, REVIEW, IN_PROGRESS, COMPLETED, CANCELLED
- `RequirementPriority`: LOW, MEDIUM, HIGH, URGENT
- `PaymentStatus`: PAID, PARTIAL, PENDING
- `PaymentMethod`: CASH, BANK_TRANSFER, CHEQUE
- `ExpenseCategory`: SALARY, UTILITIES, RENT, RAW_MATERIAL, MAINTENANCE, OTHER
- `MachineryCategory`: ROUTING, CUTTING, POLISHING, LOGISTICS, OTHER
- `Theme`: LIGHT, DARK, SYSTEM

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn
- MySQL database
- Environment variables configured

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
Create a `.env` file with:
```env
DATABASE_URL=mysql://user:password@localhost:3306/stone_machine
PORT=5000
JWT_SECRET=your_jwt_secret_key
```

4. Run database migrations:
```bash
npx prisma migrate dev
```

5. Seed the database (optional):
```bash
npm run seed
```

6. Start the development server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

The frontend will run on `http://localhost:5173`

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Refresh JWT token

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile
- `DELETE /api/users/:id` - Delete user (Admin only)

### Projects
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Invoices
- `GET /api/invoices` - Get all invoices
- `POST /api/invoices` - Create invoice
- `GET /api/invoices/:id` - Get invoice details
- `PUT /api/invoices/:id` - Update invoice

### Machinery
- `GET /api/machinery` - Get all machinery
- `POST /api/machinery` - Add machinery
- `GET /api/machinery/:id` - Get machinery details
- `PUT /api/machinery/:id` - Update machinery

### Notifications
- `GET /api/notifications` - Get notifications
- `POST /api/notifications/mark-read/:id` - Mark as read

### Support
- `GET /api/support` - Get support tickets
- `POST /api/support` - Create support ticket
- `PUT /api/support/:id` - Update ticket status

### Admin
- `GET /api/admin/dashboard` - Admin dashboard stats
- `GET /api/admin/users` - Manage users
- `GET /api/admin/audit-logs` - View audit logs
- `GET /api/admin/security-logs` - View security logs

## 🔌 Real-time Features (Socket.io)

The application supports real-time communication:

- **Chat**: Real-time messaging between users
- **Notifications**: Instant notification delivery
- **Broadcasts**: System-wide announcements
- **Status Updates**: Live project and order status updates

Socket events:
- `join_chat` - Join a chat room
- `send_message` - Send real-time message
- `receive_message` - Receive message
- `notification` - Receive notification
- `broadcast` - System broadcast

## 🔐 Security Implementation

1. **Authentication**: JWT tokens with configurable expiry
2. **Multi-Factor Authentication**: TOTP-based 2FA
3. **Password Security**: Argon2 hashing with salt
4. **Password Reset**: Token-based with expiry validation
5. **Audit Trail**: All user actions logged
6. **Role-Based Access**: Fine-grained permission control
7. **CORS**: Configured for secure cross-origin requests
8. **Input Validation**: Server-side request validation
9. **Error Handling**: Comprehensive error middleware

## 📊 Frontend Pages

- **Dashboard**: Main overview and analytics
- **Login/Register**: Authentication pages
- **Forgot Password**: Password recovery
- **Profile**: User profile management
- **Projects**: Project listing and management
- **Project Detail**: Detailed project view
- **Project Requirements**: Requirement tracking
- **Finance**: Financial tracking and invoices
- **Expense Analytics**: Expense visualization
- **Leads**: Lead management
- **Clients**: Client database
- **Machinery/Inventory**: Equipment management
- **Studio**: Studio management
- **Procurement**: Purchase order management
- **Operations**: Operational tasks
- **Notifications**: Notification center
- **Support**: Support ticket system
- **Broadcast**: System announcements
- **Menu Management**: Navigation and permissions
- **Users**: User management (Admin)
- **System Settings**: System configuration (Admin)
- **Security Logs**: Security monitoring (Admin)
- **Gallery**: Media gallery

## 🛠️ Development Scripts

### Backend
```bash
npm run dev      # Start development server
npm run seed     # Seed database
npm run build    # Build TypeScript
```

### Frontend
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## 📦 Key Dependencies

### Backend
- express: Web framework
- @prisma/client: ORM
- jsonwebtoken: JWT authentication
- argon2: Password hashing
- socket.io: Real-time communication
- speakeasy: TOTP generation
- qrcode: QR code generation

### Frontend
- react: UI framework
- react-router-dom: Routing
- axios: HTTP client
- chart.js: Data visualization
- tailwindcss: CSS framework
- socket.io-client: Real-time client

## 🔄 Database Migrations

View existing migrations:
```bash
cd backend
npx prisma migrate status
```

Create a new migration:
```bash
npx prisma migrate dev --name migration_name
```

## 📝 Environment Configuration

Create a `.env` file in the backend directory:

```env
# Database
DATABASE_URL=mysql://username:password@localhost:3306/stone_machine

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRY=7d

# Email (if configured)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_email_password

# Frontend URL
FRONTEND_URL=http://localhost:5173

# Socket.io
SOCKET_PORT=5000
```

## 🧪 Testing

Currently, no test suite is configured. Consider adding:
- Jest for unit testing
- Supertest for API testing
- React Testing Library for frontend testing

## 📚 Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs/)
- [Express.js Guide](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Socket.io Documentation](https://socket.io/docs/)

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -am 'Add your feature'`
3. Push to branch: `git push origin feature/your-feature`
4. Submit a pull request

## 📄 License

ISC License - See package.json for details

## 👥 Team

Developed for Stone & Machine Enterprise

## 📞 Support

For support and issues, please contact the development team or open an issue in the repository.

---

**Last Updated**: 2026-06-22
**Version**: 1.0.0
