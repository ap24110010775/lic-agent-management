# LIC Premium Tracker

A complete full-stack responsive web application for LIC agents to manage customers, policies, premium due dates, and payments.

## Tech Stack
* **Frontend:** React.js, Vite, Tailwind CSS, Recharts, Framer Motion, Lucide React
* **Backend:** Node.js, Express.js
* **Database:** MongoDB
* **Authentication:** JWT (JSON Web Tokens)

## Getting Started

### Prerequisites
* Node.js installed
* MongoDB installed and running locally, or a MongoDB Atlas URI.

### 1. Backend Setup
Navigate to the backend directory:
```bash
cd backend
```

Install dependencies:
```bash
npm install
```

Configure Environment Variables:
The `.env` file is already created. By default, it connects to a local MongoDB instance:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/lic-tracker
JWT_SECRET=supersecretlictracker2026
```

Start the backend server:
```bash
npm run dev
# Server will start on http://localhost:5000
```

### 2. Frontend Setup
Navigate to the frontend directory:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Start the React development server:
```bash
npm run dev
# App will start on http://localhost:5173
```

## Features
- **JWT Authentication:** Secure login and registration.
- **Dashboard:** Overview of collections, active policies, and due payments.
- **Customers:** Add and manage customer details.
- **Policies:** Link policies to customers and track premium amounts and frequencies.
- **Payments:** Record payments and view historical transactions.
