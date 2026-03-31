# 🎟️ Event Management System

A full-stack event management platform that allows users to browse events, book tickets, and make payments via eSewa. Admins can manage events, approve registrations, and track bookings through a dedicated admin dashboard.

---

## 📁 Project Structure

```
├── backendEvent/          # Node.js + Express REST API
├── frontendEvents/        # User-facing React app (Vite)
└── adminfrontend/         # Admin dashboard React app (Vite)
```

---

## ✨ Features

### User Frontend
- Browse and search events
- View event details
- Register and book tickets
- Pay via **eSewa** payment gateway
- View purchased tickets and booking status

### Admin Dashboard
- Secure admin login
- Dashboard with booking/event overview
- Add and manage events
- Approve/reject event requests
- View and manage all bookings
- Registration management
- Settings management

### Backend API
- JWT-based authentication
- Role-based access control (Admin / User)
- Event CRUD operations
- Booking and ticket management
- eSewa payment integration
- Event request/approval workflow

---

## 🛠️ Tech Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| Frontend    | React, Vite, React Router         |
| Admin Panel | React, Vite, React Router         |
| Backend     | Node.js, Express.js               |
| Database    | MongoDB (Mongoose)                |
| Auth        | JWT (JSON Web Tokens)             |
| Payment     | eSewa Payment Gateway             |
| Styling     | CSS                               |

---

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.x
- MongoDB (local or Atlas)
- npm or yarn

---

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name
```

---

### 2. Backend Setup

```bash
cd backendEvent
npm install
```

Create a `.env` file in `backendEvent/`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
ESEWA_SECRET_KEY=your_esewa_secret_key
CLIENT_URL=http://localhost:5173
ADMIN_URL=http://localhost:5174
```

Start the backend server:

```bash
npm run dev
```

The API will run at `http://localhost:5000`.

---

### 3. User Frontend Setup

```bash
cd frontendEvents
npm install
npm run dev
```

The user app will run at `http://localhost:5173`.

---

### 4. Admin Frontend Setup

```bash
cd adminfrontend
npm install
npm run dev
```

The admin panel will run at `http://localhost:5174`.

---

## 🔌 API Endpoints Overview

### Auth / Users
| Method | Endpoint              | Description         |
|--------|-----------------------|---------------------|
| POST   | `/api/users/register` | Register a new user |
| POST   | `/api/users/login`    | User login          |

### Events
| Method | Endpoint             | Description         |
|--------|----------------------|---------------------|
| GET    | `/api/events`        | Get all events      |
| POST   | `/api/events`        | Create an event     |
| PUT    | `/api/events/:id`    | Update an event     |
| DELETE | `/api/events/:id`    | Delete an event     |

### Bookings
| Method | Endpoint              | Description           |
|--------|-----------------------|-----------------------|
| POST   | `/api/bookings`       | Create a booking      |
| GET    | `/api/bookings`       | Get all bookings      |

### Admin
| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | `/api/admin/login`          | Admin login              |
| GET    | `/api/admin/dashboard`      | Dashboard stats          |

### Payments
| Method | Endpoint          | Description              |
|--------|-------------------|--------------------------|
| POST   | `/api/esewa`      | Initiate eSewa payment   |

---

## 🗂️ Folder Structure (Detailed)

```
backendEvent/
├── config/
│   └── dbConnection.js          # MongoDB connection
├── controllers/
│   ├── adminController.js
│   ├── bookingController.js
│   ├── dashboardController.js
│   ├── eventController.js
│   ├── eventRequestController.js
│   ├── settingController.js
│   ├── ticketController.js
│   └── userController.js
├── middleware/
│   ├── adminOnly.js
│   ├── errorHandler.js
│   ├── privateRoute.js
│   └── verifyAdmin.js
├── models/
│   ├── AdminModel.js
│   ├── bookingModel.js
│   ├── eventModel.js
│   ├── eventRequestModel.js
│   ├── userModel.js
│   └── viewRegistration.js
├── routes/
│   ├── adminRoutes.js
│   ├── adminApproval.js
│   ├── bookingRoutes.js
│   ├── esewa.js
│   ├── eventRequestRoute.js
│   ├── eventRoutes.js
│   ├── settingRoutes.js
│   └── userRoutes.js
└── server.js

frontendEvents/
├── public/                      # Static assets
└── src/
    ├── assets/pages/            # Page components
    ├── components/              # Reusable components
    ├── App.jsx
    └── main.jsx

adminfrontend/
└── src/
    ├── assets/
    │   ├── components/          # Header, Footer, Sidebar
    │   └── pages/               # Admin pages
    ├── App.jsx
    └── main.jsx
```

---

## 🔐 Environment Variables

> ⚠️ Never commit your `.env` file. Use `.env.example` as a template.

```env
# Backend
PORT=5000
MONGO_URI=
JWT_SECRET=
ESEWA_SECRET_KEY=
CLIENT_URL=
ADMIN_URL=
```

---

## 🧪 Scripts

| Command         | Description                  |
|-----------------|------------------------------|
| `npm run dev`   | Start development server     |
| `npm run build` | Build for production         |
| `npm start`     | Start production server      |

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request


## 👥 Authors

- **Your Name** — [GitHub](https://github.com/SuchinaRaut
