# 🏢 Apartment Maintenance & Billing Portal

A comprehensive, production-ready MERN stack application designed for seamless management of apartment complexes. This portal streamlines billing, resident complaints, payments, and notices with dedicated dashboards for both Administrators and Residents.

---

## 🔗 Deployment Link
> **Live Demo:** [Real link will be added here]

---

## ❓ Problem Statement
Traditional apartment management often suffers from fragmented communication, manual billing errors, and untracked maintenance requests. This project provides a unified digital solution to bridge the gap between residents and management, ensuring transparency, timely payments, and efficient resolution of community issues.


---

## 🌟 Visual Tour

### 🔐 Login Dashboard
Experience a sleek and secure authentication interface with role-based access control.
![Login Dashboard](./assets/login_dashboard.png)

---

### 👑 Admin Dashboard
The command center for apartment administrators to monitor operations and manage resources.

#### 📊 Admin Overview
A high-level view of system activity, pending tasks, and summary statistics.
![Admin Dashboard](./assets/admin_dashboard.png)

#### 👥 Resident Management
Manage resident profiles, contact details, and account statuses efficiently.
![Resident Management](./assets/resident_page.png)

#### 🏠 Apartment Management
Organize apartment units by building blocks and track occupancy.
![Apartment Management](./assets/apartment_page.png)

#### 🧾 Invoice Management
Generate monthly invoices, manage fee tiers, and track payment statuses across the community.
![Invoice Management](./assets/invoice_page.png)

#### 🛠️ Complaint Management
Centralized system to track, assign, and resolve resident complaints with real-time status updates.
![Complaint Management](./assets/complain_page.png)

#### 📢 Notice Board Management
Post and pin important community announcements and updates for all residents.
![Notice Management](./assets/notice_page.png)

---

### 🏠 Resident Dashboard
A personalized portal for residents to manage their home-related tasks and stay informed.

#### 📈 Resident Overview
Quick access to pending invoices, recent notices, and complaint statuses.
![Resident Dashboard](./assets/resident_dashboard.png)

#### 📝 My Invoices
View detailed billing history and download official invoice PDFs.
![Invoice Section](./assets/invoice_page(r).png)

#### 📣 My Complaints
Submit new maintenance requests and track the progress of existing complaints.
![Complaint Section](./assets/complain_page(r).png)

#### 🔔 Notice Board
Stay updated with the latest news and pinned announcements from the management.
![Notice Section](./assets/notice_page(r).png)

#### 💳 Payment Portal
Securely process payments for pending invoices and view transaction history.
![Payment Section](./assets/payment_page(r).png)

---

## 🛠️ Technology Stack

- **Frontend**: React.js with Vite, Tailwind CSS (Glassmorphism UI)
- **Backend**: Node.js & Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens) & Bcrypt for password hashing
- **State Management**: React Hooks & Context API
- **Notifications**: Toast notifications for real-time feedback

---

## 📂 Project Structure

- `/backend`: Express REST API, MongoDB models, JWT middleware, and database seeding scripts.
- `/frontend`: Vite React application featuring a modern UI, theme persistence, and role-based routing.
- `/assets`: Project screenshots and media resources.

---

## ⚙️ Setup Instructions

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env # Create your local environment file
# Fill in your actual MONGO_URI and JWT_SECRET in .env
node seed.js # Seed initial data
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env # Create your local environment file
# Set VITE_API_URL in .env if backend is not on port 5000
npm run dev
```

---

## 🔌 API Documentation

The backend provides a secure RESTful API with the following key endpoints:

### Auth
- `POST /api/auth/login` - Authenticate user and return JWT
- `POST /api/auth/register` - Register a new resident account

### Apartments & Residents
- `GET /api/apartments` - Fetch all apartment units (Admin)
- `GET /api/residents` - Manage resident profiles (Admin)

### Invoices & Payments
- `GET /api/invoices` - List invoices (Scoped by role)
- `POST /api/invoices/generate` - Bulk generate monthly invoices (Admin)
- `PATCH /api/invoices/:id/pay` - Record a payment

### Complaints & Notices
- `POST /api/complaints` - Submit a maintenance request with image
- `GET /api/notices` - Fetch active community announcements

---


## 🔑 Test Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@portal.com` | `Admin@1234` |
| **Resident (Ravi)** | `ravi@portal.com` | `Ravi@1234` |
| **Resident (Priya)** | `priya@portal.com` | `Priya@1234` |
| **Resident (Arjun)** | `arjun@portal.com` | `Arjun@1234` |

---

## 🚀 Key Features

### ✅ Authentication & Security
- Role-Based Access Control (Admin vs. Resident)
- Secure JWT-based session management
- Password encryption using Bcrypt

### ✅ Financial Management
- Dynamic Invoice Generation (Monthly/Resident-specific)
- Fee Tier Management
- PDF Invoice Downloads
- Secure Payment Status Tracking

### ✅ Operations & Communication
- Maintenance Complaint Tracking with Image Uploads
- Pinned Community Notices
- Automated Activity Logs for Admins
- Real-time Toast Notifications

### ✅ User Experience
- Responsive Glassmorphism Design
- Persistent Dark/Light Mode
- Interactive Dashboard Summaries
- Character Counters & Image Previews for Forms

---

## 🔮 Future Improvements
- **Payment Gateway**: Integration with Stripe or Razorpay for automated online payments.
- **Real-time Chat**: Direct messaging between residents and the management committee.
- **Mobile App**: Dedicated Android/iOS application using React Native.
- **Visitor Management**: Digital check-in/out system for guests with QR code generation.
- **Smart Metering**: Integration with IoT devices for automated water and electricity billing.

