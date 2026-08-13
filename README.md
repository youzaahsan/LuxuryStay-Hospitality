<div align="center">

# 🏨 LuxuryStay Hospitality

### Luxury Hotel & Hospitality Management System

<img src="https://readme-typing-svg.demolab.com?font=Inter&weight=700&size=24&duration=3000&pause=1000&color=D4AF37&center=true&vCenter=true&width=750&lines=Luxury+Hotel+Management+System;Smart+Hospitality+Operations;Modern+Guest+Experience;Powerful+Business+Analytics" alt="LuxuryStay Animation" />

<br/>

*A complete digital platform for modern hotel operations, guest management, reservations, services, and business analytics.*

<br/>

<img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
<img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
<img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" />
<img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
<img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" />
<img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" />
<img src="https://img.shields.io/badge/Gemini_AI-8E75B2?style=for-the-badge&logo=google&logoColor=white" />

</div>

---

## 💼 Project Category

### 🏨 Luxury Hotel & Hospitality Management System

LuxuryStay is a complete digital hospitality platform designed to simplify hotel operations, improve guest experiences, and provide powerful business management tools.

---

# 🌟 Project Overview

**LuxuryStay Hospitality** is a full-stack hotel management platform designed to centralize modern hospitality operations into a single system.

The platform manages:

- 🛏️ Room reservations
- 👤 Guest management
- 🟢 Check-in / Check-out
- 🧹 Housekeeping
- 🔧 Maintenance
- 🛎️ Hotel services
- 🧾 Invoices
- 💳 Payments
- ⭐ Guest feedback
- 🔔 Notifications
- 👥 Staff management
- 📊 Business analytics
- 📈 Revenue and booking reports

The application provides dedicated dashboards for different hotel roles while maintaining secure authentication and role-based access control.

---

# ✨ Key Features

### 🏨 Luxury Hotel Landing Page

Premium hotel experience with modern UI and responsive design.

### 🛏️ Room Catalog and Availability

Browse available rooms, room types, pricing, and availability.

### 📅 Online Reservations

Create and manage hotel reservations through a streamlined booking workflow.

### 👤 Guest Management

Manage guest profiles, reservation information, and activity.

### 🟢 Check-In System

Handle guest arrivals and check-in operations efficiently.

### 🔴 Check-Out System

Process departures, invoices, payments, and room status updates.

### 🏠 Room Management

Manage room information, availability, room types, and status.

### 👥 Staff Management

Manage hotel employees and role-based access.

### 🧹 Housekeeping Management

Track housekeeping tasks and room cleaning operations.

### 🔧 Maintenance Requests

Create and manage room maintenance requests.

### 🛎️ Hotel Services

Manage available hotel services and service requests.

### 🧾 Invoice Management

Generate and manage guest invoices.

### 💳 Payment Management

Track and manage payment records.

### ⭐ Guest Feedback

Collect ratings and feedback from guests.

### 🔔 Notifications

Provide users with important system and hotel notifications.

### 📝 Activity Logs

Track important activities throughout the system.

### 📊 Business Analytics

Monitor hotel performance through interactive dashboards.

### 📈 Revenue and Booking Reports

Analyze revenue, reservations, bookings, and business performance.

### 🔐 Role-Based Access Control

Different users receive access based on their assigned roles.

---

# 👥 User Roles

| Role | Responsibilities |
|---|---|
| 👨‍💼 **Admin** | Complete system and user management |
| 📊 **Manager** | Business operations and analytics |
| 🧑‍💻 **Receptionist** | Reservations, guests, check-in and check-out |
| 🧹 **Housekeeping Staff** | Cleaning and housekeeping operations |
| 👤 **Guest** | Reservations, services, feedback and profile |

Each role receives access to specific features and dashboards based on its permissions.

---

# 🔐 Security and Authentication

LuxuryStay includes a secure authentication architecture with:

- 🔑 JWT Authentication
- 🛡️ Role-Based Authorization
- 🔒 Protected Routes
- 🔐 Password Hashing with bcrypt
- 👥 Role-Based Dashboard Access
- 🚫 Unauthorized Route Protection

---

# 📊 Analytics

The management dashboards provide visual business insights including:

- 💰 Revenue Trends
- 📅 Booking Trends
- 🛏️ Room Status Analytics
- 🛎️ Service Revenue
- ⭐ Guest Feedback Ratings
- 📈 Business Performance Reports

---

# 🛠️ Technologies Used

## Frontend

- React.js
- TypeScript
- Vite
- Tailwind CSS
- Axios
- Recharts
- Lucide React

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose

## Authentication and Security

- JWT Authentication
- bcrypt.js
- Role-Based Authorization
- Protected Routes

## AI

- Google Gemini AI

---

# 📂 Project Structure

```text
luxurystay-hospitality/
│
├── assets/
│   └── .aistudio/
│       └── .gitignore
│
├── server/
│   ├── middleware/
│   │   └── auth.ts
│   │
│   ├── models/
│   │   ├── ActivityLog.ts
│   │   ├── Feedback.ts
│   │   ├── Guest.ts
│   │   ├── HousekeepingTask.ts
│   │   ├── Invoice.ts
│   │   ├── MaintenanceRequest.ts
│   │   ├── Notification.ts
│   │   ├── Payment.ts
│   │   ├── Reservation.ts
│   │   ├── Room.ts
│   │   ├── RoomType.ts
│   │   ├── Service.ts
│   │   ├── ServiceRequest.ts
│   │   ├── SystemSetting.ts
│   │   └── User.ts
│   │
│   ├── routes/
│   │   ├── activityLogs.ts
│   │   ├── analytics.ts
│   │   ├── auth.ts
│   │   ├── checkin.ts
│   │   ├── checkout.ts
│   │   ├── feedback.ts
│   │   ├── guests.ts
│   │   ├── housekeeping.ts
│   │   ├── invoices.ts
│   │   ├── maintenance.ts
│   │   ├── notifications.ts
│   │   ├── payments.ts
│   │   ├── reports.ts
│   │   ├── reservations.ts
│   │   ├── rooms.ts
│   │   ├── roomTypes.ts
│   │   ├── serviceRequests.ts
│   │   ├── services.ts
│   │   ├── settings.ts
│   │   ├── staff.ts
│   │   └── users.ts
│   │
│   ├── db.ts
│   └── seed.ts
│
├── src/
│   ├── components/
│   │   ├── Modal.tsx
│   │   ├── Navbar.tsx
│   │   ├── NotificationDrawer.tsx
│   │   ├── Sidebar.tsx
│   │   └── Toast.tsx
│   │
│   ├── context/
│   │   └── AuthContext.tsx
│   │
│   ├── pages/
│   │   ├── AdminDashboard.tsx
│   │   ├── CheckInPage.tsx
│   │   ├── CheckOutPage.tsx
│   │   ├── FeedbackPage.tsx
│   │   ├── GuestDashboard.tsx
│   │   ├── GuestsPage.tsx
│   │   ├── HousekeepingDashboard.tsx
│   │   ├── InvoicesPage.tsx
│   │   ├── LandingPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── ManagerDashboard.tsx
│   │   ├── PublicRoomsPage.tsx
│   │   ├── ReceptionistDashboard.tsx
│   │   ├── RegisterPage.tsx
│   │   ├── ReservationPage.tsx
│   │   ├── RoomsPage.tsx
│   │   ├── ServicesPage.tsx
│   │   └── StaffPage.tsx
│   │
│   ├── services/
│   │   └── api.ts
│   │
│   ├── types/
│   │   └── index.ts
│   │
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
│
├── .env.example
├── .gitignore
├── bun.lock
├── index.html
├── metadata.json
├── package.json
├── README.md
├── server.ts
├── tsconfig.json
└── vite.config.ts
```

---

# 🏗️ Architecture Overview

### Frontend

React.js, TypeScript, Vite, and Tailwind CSS power the user-facing hotel management interface.

### Backend

Node.js and Express.js handle server-side operations and REST API endpoints.

### Database

MongoDB with Mongoose manages hotel, guest, reservation, room, service, payment, invoice, and staff data.

### Authentication

JWT-based authentication and bcrypt password hashing provide secure user access.

### Role Management

Role-based authorization provides different dashboards and permissions for Admin, Manager, Receptionist, Housekeeping Staff, and Guest users.

### API Layer

Centralized API communication is handled through the `services/api.ts` layer.

### Analytics

Recharts provides visual representations of revenue, bookings, room status, and business performance.

---

# 💼 Project Type

**Full-Stack Hospitality and Hotel Management Platform**

---

# 🎯 Skills Demonstrated

- Full-Stack Development
- React Development
- TypeScript Development
- Node.js and Express.js
- MongoDB Database Design
- REST API Development
- Authentication and Authorization
- Role-Based Access Control
- Dashboard Development
- Hotel Management System Development
- Data Visualization
- Responsive UI/UX Design
- API Integration
- Database Management

---

# 📝 Portfolio Description

Developed a full-stack luxury hotel and hospitality management platform that centralizes hotel operations into a single system.

The application manages reservations, guests, rooms, check-in and check-out, housekeeping, maintenance, services, invoices, payments, feedback, notifications, and analytics through role-specific dashboards.

Built with **React, TypeScript, Node.js, Express.js, and MongoDB** to provide a scalable and professional hospitality management experience.



<div align="center">

## 🏨 LuxuryStay Hospitality

### Designed & Developed by [Youza Ahsan](https://github.com/youzaahsan)

*Frontend Developer • UI/UX Designer*

**Modern • Scalable • Interactive • User-Focused**

<br/>

**Built with ❤️ using**

React • TypeScript • Vite • Tailwind CSS • Node.js • Express.js • MongoDB

<br/>

⭐ **Star this repository if you enjoyed the project**

</div>
