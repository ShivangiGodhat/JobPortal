# Job Portal - Full Stack MERN Application

A modern, full-stack job portal application built with the MERN stack (MongoDB, Express.js, React, Node.js).

## Features

- 🎨 Modern UI with dark/light mode toggle
- 🔐 User authentication (JWT-based)
- 👥 Dual user types (Job Seekers & Employers)
- 🔍 Advanced job search with filters
- 📝 Job application management
- 📊 Dashboard for both user types
- 👤 Profile management
- ✨ Smooth animations and transitions
- 📱 Fully responsive design

## Project Structure

```
internship/
├── backend/          # Node.js/Express backend
│   ├── models/      # MongoDB models
│   ├── routes/      # API routes
│   ├── middleware/  # Auth middleware
│   └── server.js    # Express server
├── frontend/        # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── styles/
│   │   └── utils/
│   └── public/
└── package.json     # Root package.json
```

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

## Installation

1. **Install all dependencies:**
   ```bash
   npm run install-all
   ```

2. **Set up environment variables:**
   - Create a `.env` file in the `backend` folder:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/jobportal
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   NODE_ENV=development
   ```

3. **Start MongoDB:**
   - Make sure MongoDB is running on your system
   - Or update `MONGODB_URI` in `.env` to your MongoDB Atlas connection string

## Running the Application

### Development Mode (Both Frontend & Backend)

```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend development server on `http://localhost:3000`

### Run Separately

**Backend only:**
```bash
npm run server
```

**Frontend only:**
```bash
npm run client
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Jobs
- `GET /api/jobs` - Get all jobs (with optional filters)
- `GET /api/jobs/:id` - Get single job
- `POST /api/jobs` - Create job (employer only, protected)
- `PUT /api/jobs/:id` - Update job (employer only, protected)
- `DELETE /api/jobs/:id` - Delete job (employer only, protected)

### Applications
- `GET /api/applications` - Get applications (protected)
- `GET /api/applications/:id` - Get single application (protected)
- `POST /api/applications` - Create application (job seeker only, protected)
- `PUT /api/applications/:id/status` - Update application status (employer only, protected)

### Users
- `GET /api/users/profile` - Get user profile (protected)
- `PUT /api/users/profile` - Update user profile (protected)

## Technologies Used

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- CORS for cross-origin requests

### Frontend
- React 18
- React Router DOM
- Axios for API calls
- Modern CSS with CSS Variables
- Responsive design

## Features in Detail

### User Types
- **Job Seekers**: Can search jobs, apply for positions, manage applications
- **Employers**: Can post jobs, manage job listings, review applications

### Authentication
- Secure JWT-based authentication
- Password hashing with bcrypt
- Protected routes
- Auto-logout on token expiration

### Job Management
- Create, read, update, delete jobs
- Advanced search with keyword, location, and type filters
- Job details with full description and requirements

### Application System
- Job seekers can apply with cover letters
- Employers can review and update application status
- Status tracking (Pending, Accepted, Rejected)

## Environment Variables

Create a `.env` file in the `backend` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/jobportal
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

## Production Build

1. Build the frontend:
   ```bash
   cd frontend
   npm run build
   ```

2. The built files will be in `frontend/build/`

3. You can serve the frontend build with a static file server or configure the backend to serve it.

## License

This project is for educational purposes.
