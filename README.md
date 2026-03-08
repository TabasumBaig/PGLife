[README.md](https://github.com/user-attachments/files/25825220/README.md)
# PG Life - Paying Guest House Management System (MERN Stack)

A modern, full-stack management system for Paying Guest House and Restaurant (PGHR) operations, built using the MERN stack (MongoDB, Express, React, Node.js).

## 🚀 Features

### For Admin
- **Room Management**: Create, view, and delete room listings with details (size, price, bathroom status).
- **Mess Management**: Manage mess plans and daily menus.
- **Booking Control**: Approve or cancel room and mess bookings.
- **Support Tickets**: Respond to and close support tickets raised by residents.
- **Announcements**: Post system-wide news and updates.
- **Dashboard Overview**: View key statistics like total users, estimated revenue, and open tickets.

### For Students/Users (In construction)
- **Bookings**: Request room accommodations and mess plans.
- **Support**: Raise tickets for maintenance or issues.
- **Announcements**: Stay updated with PG news.

## 🛠️ Technology Stack

- **Frontend**: React, Vite, Tailwind CSS, Lucide icons.
- **Backend**: Node.js, Express.
- **Database**: MongoDB Atlas (Mongoose ODM).
- **Authentication**: JWT (JSON Web Tokens).

## 📦 Installation & Setup

### 1. Prerequisites
- Node.js (v16+)
- MongoDB Atlas account (or local MongoDB instance)

### 2. Clone the Repository
```bash
cd PG_Life
```

### 3. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in the `backend` folder:
```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
NODE_ENV=development
```
Run the server:
```bash
node server.js
```

### 4. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```

## 🏗️ Project Structure
```
├── backend/
│   ├── config/         # Database connection
│   ├── controllers/    # API logic
│   ├── middleware/     # Auth & Error handling
│   ├── models/         # Mongoose schemas
│   ├── routes/         # API endpoints
│   └── server.js       # Entry point
├── frontend/
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── pages/      # Main application views
│   │   ├── App.jsx     # Routing
│   │   └── index.css   # Global styles & Tailwind
│   └── vite.config.js
└── README.md
```

## 📄 License
This project is licensed under the Apache License.
