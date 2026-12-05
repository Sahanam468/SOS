# 🚨 HelpLink(SOS) – Real-Time Rural Emergency Assistance Platform

<p align="center">
  <strong>Connecting people in need with volunteers who can help.</strong>
</p>

HelpLink is a web-based emergency assistance platform designed to bridge the gap between rural patients facing medical emergencies and available volunteers. It provides a centralized digital platform where users can request medical assistance, share their location, and track help requests while volunteers can discover requests, accept or decline them, and update assistance status.

The application focuses on simplifying emergency coordination through real-time communication, location sharing, and role-based access.

---

## 🌍 Problem Statement

People in rural communities may face difficulties accessing timely assistance during medical emergencies. Finding available volunteers, communicating emergency details, and coordinating support can become challenging, especially when access to organized assistance is limited.

**HelpLink aims to address this problem** by providing a simple digital platform that connects people requesting help with volunteers willing to assist.

## ✨ Key Features

### 👤 User / Patient Module

- User registration and login.
- Create emergency medical assistance requests.
- Share current geographical location using browser GPS.
- Provide emergency details and descriptions.
- View submitted help requests.
- Track request and assistance status.
- Cancel requests when necessary.
- Access volunteer assignment information.

### 🤝 Volunteer Module

- Volunteer registration and login.
- Dedicated volunteer dashboard.
- Toggle volunteer availability.
- View incoming emergency requests.
- Accept or decline assistance requests.
- View assigned patient and emergency details.
- Access Google Maps directions to the patient's shared location.
- Update assistance status.
- Manage assigned requests.

### ⚡ Real-Time Communication

- Socket.IO integration for real-time request change notifications.
- Server-side event broadcasting when help requests are updated.
- Client-side event listeners to refresh request information.
- Periodic API polling as a fallback mechanism.
- Improved coordination between users and volunteers.

### 🔐 Authentication & Security

- JWT-based authentication.
- Password hashing using bcrypt.
- Protected frontend routes.
- Backend authentication middleware.
- Role-based access for users and volunteers.
- Token-based access to protected API endpoints.
- Logout functionality.

### 📝 Additional Features

- Feedback submission.
- Profile management.
- Password update functionality.
- Application settings.
- Responsive user interface.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend development |
| Vite | Frontend build tool |
| JavaScript | Application logic |
| Node.js | Backend runtime |
| Express.js 5 | REST API development |
| MongoDB | Database |
| Mongoose | Database modelling and operations |
| Socket.IO | Real-time communication |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Axios | HTTP requests |
| React Router | Frontend navigation |
| Git & GitHub | Version control |
| Vercel | Frontend deployment configuration |

---

## 🏗️ Application Architecture

HelpLink follows a client-server architecture using the MERN stack.

```text
             USER / VOLUNTEER
                     |
                     v
          REACT FRONTEND (VITE)
                     |
          -----------------------
          |                     |
          v                     v
      REST API             SOCKET.IO
          |                     |
          v                     v
       EXPRESS SERVER <--- REAL-TIME EVENTS
          |
          v
       JWT AUTH
          |
          v
       MONGODB
          |
          v
    REQUEST & USER DATA
```

### Architecture Overview

1. The React frontend provides separate interfaces for users and volunteers.
2. Axios communicates with the backend through REST APIs.
3. Express handles authentication, request management, and application logic.
4. JWT middleware protects authenticated routes.
5. MongoDB stores user, help request, and feedback information.
6. Socket.IO broadcasts request-change events to connected clients.
7. The frontend listens for updates and refreshes relevant request information.

---

## 🔄 How HelpLink Works

### User Workflow

1. Register or log in as a user.
2. Access the user dashboard.
3. Create an emergency assistance request.
4. Provide emergency details and share geographical coordinates.
5. Submit the request to the backend.
6. View request updates through the dashboard.
7. Track the assistance status.

### Volunteer Workflow

1. Register or log in as a volunteer.
2. Access the volunteer dashboard.
3. Set availability.
4. View incoming assistance requests.
5. Accept or decline a request.
6. View patient information and location.
7. Navigate using Google Maps directions.
8. Update assistance status as the request progresses.

---

## 🔐 Authentication Flow

HelpLink uses JSON Web Tokens (JWT) to authenticate users and protect application resources.

```text
      USER / VOLUNTEER
              |
              v
       LOGIN / REGISTER
              |
              v
       EXPRESS BACKEND
              |
              v
     VERIFY CREDENTIALS
              |
              v
        JWT GENERATED
              |
              v
      TOKEN STORED CLIENT-SIDE
              |
              v
       PROTECTED ROUTES
              |
              v
       AUTHORIZED ACCESS
```

- Passwords are hashed using bcryptjs.
- JWT tokens are generated after successful authentication.
- Protected API routes verify the authentication token.
- Frontend protected routes restrict access to authenticated users.
- Role-based access separates user and volunteer experiences.

---

## ⚡ Real-Time Communication

Socket.IO is used to support real-time request-change notifications.

When a help request is created or updated:

1. The backend processes the request.
2. The request information is updated in MongoDB.
3. The server emits a `help:changed` event.
4. Connected frontend clients listen for the event.
5. The relevant request information is refreshed.

The frontend also uses periodic API polling as a fallback to retrieve updated request information.

This helps reduce the need for users and volunteers to manually refresh their dashboards.

---

## 📍 Location Sharing

HelpLink uses the browser Geolocation API to obtain the user's geographical coordinates.

The location information is associated with the emergency request and can be accessed by the volunteer handling the request.

Volunteers can use Google Maps directions to navigate to the shared coordinates.

---

## 📂 Project Structure

```text
SOS/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Auth.jsx
│   │   │   ├── Feedback.jsx
│   │   │   ├── Settings.jsx
│   │   │   ├── UserDashboard.jsx
│   │   │   └── VolunteerDashboard.jsx
│   │   │
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── useRealtime.js
│   │   └── main.jsx
│   │
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json
│
├── server/
│   ├── middleware/
│   │   └── auth.js
│   │
│   ├── models/
│   │   ├── Feedback.js
│   │   ├── HelpRequest.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── auth.js
│   │   ├── feedback.js
│   │   └── help.js
│   │
│   ├── server.js
│   └── package.json
│
└── README.md
```

---

## 🔗 API Endpoints

The backend exposes REST APIs for authentication, help requests, and feedback.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user or volunteer |
| POST | `/api/auth/login` | Authenticate and obtain a JWT |

### Emergency Help Requests

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/help/request` | Create a help request |
| GET | `/api/help/requests` | Retrieve help requests |
| PATCH | `/api/help/update/:id` | Update a help request |

### Feedback

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/feedback` | Submit feedback |

*Note: These are the primary documented endpoints. Refer to the backend route files for the complete endpoint list and request parameters.*

---

## 🎨 UI/UX Design

The application interface was designed with simplicity and accessibility in mind, keeping the needs of users in rural communities as a priority.

The design uses separate dashboards for users and volunteers to provide a clear and focused experience.

**Figma Prototype:**  
[View HelpLink UI Design](https://www.figma.com/proto/6mGJdtpzE83sPwZwkw0BT3/HelpLink?node-id=4-35&t=Yxv4nydwg0ztK0DI-1)

---

## ⚙️ Installation & Setup

Follow these steps to run HelpLink locally.

### Prerequisites

- Node.js and npm
- MongoDB database
- Git
- Modern web browser

### 1. Clone the repository

```bash
git clone https://github.com/Sahanam468/SOS.git
```

### 2. Navigate to the project

```bash
cd SOS
```

### 3. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory.

Example configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Use the exact environment variable names expected by your server implementation.

Start the backend:

```bash
npm run dev
```

### 4. Configure the frontend

Open another terminal:

```bash
cd SOS/client
npm install
```

Create a `.env` file inside the `client` directory.

Example:

```env
VITE_API_URL=http://localhost:5000
```

Confirm the API environment variable used in `client/src/api.js`.

Start the frontend:

```bash
npm run dev
```

### 5. Access the application

Open the local development URL displayed by Vite, usually:

```text
http://localhost:5173
```

---

## 🚀 Future Enhancements

The following improvements are planned for future development:

- GPS-based nearby volunteer discovery.
- Automatic volunteer matching based on distance and availability.
- Continuous live location tracking with user consent.
- Push notifications for emergency requests.
- Volunteer rating and review system.
- Multi-language support for rural communities.
- Dedicated mobile application.
- Improved emergency prioritization.
- Enhanced volunteer verification.

---

## 💡 Project Highlights

- Developed a full-stack MERN application addressing a real-world healthcare assistance problem.
- Implemented role-based authentication and separate user and volunteer dashboards.
- Integrated Socket.IO for real-time help-request change notifications.
- Implemented browser-based GPS location sharing.
- Built REST APIs for authentication, emergency request management, and feedback.
- Integrated JWT authentication and password hashing for protected access.

---

<img width="1710" height="1112" alt="image" src="https://github.com/user-attachments/assets/fe59bd0d-dc92-4cd6-b2fa-947ee0b367e8" />
<img width="1710" height="1112" alt="image" src="https://github.com/user-attachments/assets/27f440e0-21a0-4c44-9713-00eac1380722" />
<img width="1710" height="1112" alt="image" src="https://github.com/user-attachments/assets/7448fc47-4d2d-4049-9fda-8ed3594673e3" />
<img width="1710" height="1112" alt="image" src="https://github.com/user-attachments/assets/f4e11baa-a4c6-43b1-89e3-2524d0144873" />
<img width="1710" height="1112" alt="image" src="https://github.com/user-attachments/assets/b26bc31b-fe79-402e-aa48-662a7629b5b8" />
<img width="1710" height="1112" alt="image" src="https://github.com/user-attachments/assets/49cc071b-dbb5-4cc0-8997-ef1b8dedded8" />
<img width="1710" height="1112" alt="image" src="https://github.com/user-attachments/assets/ee86e0ad-9e80-48d8-9f01-15899c72b078" />
<img width="1710" height="1112" alt="image" src="https://github.com/user-attachments/assets/39c79e19-b15c-4b24-9acc-5925aaae95d5" />
<img width="1710" height="1112" alt="image" src="https://github.com/user-attachments/assets/216eb5a4-3afb-4857-a8cc-d6f615a0ba36" />
<img width="1710" height="1112" alt="image" src="https://github.com/user-attachments/assets/778512b4-51f6-4190-90ed-06afb4dcf5a4" />
<img width="3420" height="2224" alt="image" src="https://github.com/user-attachments/assets/c236133e-5f1c-4103-be87-b38299154d6c" />




## ❤️ Acknowledgments

- MERN Stack community.
- Open-source contributors.
- Figma for UI/UX design and prototyping.
- AI assistance for development guidance and documentation.

---


GitHub: [@Sahanam468](https://github.com/Sahanam468)

Project Repository: [HelpLink – SOS](https://github.com/Sahanam468/SOS)

---

<p align="center">
  <strong>HelpLink – Making emergency assistance more accessible, one connection at a time. ❤️</strong>
</p>
