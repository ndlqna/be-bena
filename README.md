# TravelVietnam Backend API

Backend Express.js API for TravelVietnam Flutter application using MySQL/XAMPP.

## 🚀 Features

- **Authentication**: User registration & login with JWT and bcrypt password hashing
- **Trips Management**: Create, read, update, delete user trips with AI itineraries
- **Destinations**: Browse, search, filter destinations by region/category
- **Favorites**: Save and manage favorite destinations
- **Database**: MySQL with proper relationships and indexing

## 📋 Prerequisites

- **Node.js** (v14 or higher)
- **XAMPP** with MySQL running
- **npm** or **yarn**

## 🛠 Installation & Setup

### 1. Start MySQL in XAMPP
- Open XAMPP Control Panel
- Click **Start** for Apache and MySQL
- Open phpMyAdmin: http://localhost/phpmyadmin

### 2. Create Database
```sql
-- Copy and paste content from database.sql into phpMyAdmin SQL tab
-- Or run via command line:
mysql -u root < database.sql
```

### 3. Install Node Dependencies
```bash
cd travelvietnam-backend
npm install
```

### 4. Configure Environment Variables
Edit `.env` file and update if needed:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=          # Leave empty if XAMPP has no password
DB_NAME=travelvietnam
DB_PORT=3306

PORT=3000
NODE_ENV=development

JWT_SECRET=your_secret_key_change_this_in_production
JWT_EXPIRE=7d
```

### 5. Populate Destinations Data
Before running, you need to import destination data from `assets/data/destinations.json` into the database.

Option A: Use a seed script (recommended)
```bash
# Create a script to read destinations.json and insert into DB
# Or contact support for a seed SQL file
```

Option B: Manual insert
- Copy destination data from `travelvietnam-main/assets/data/destinations.json`
- Insert into MySQL via phpMyAdmin

### 6. Start Server
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

Server will run on: **http://localhost:3000**

## 📡 API Endpoints

### Health Check
```
GET /api/health
```

### Authentication
```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/profile         (requires JWT token)
PUT    /api/auth/profile         (requires JWT token)
```

### Trips (require authentication)
```
GET    /api/trips                (get all user trips)
POST   /api/trips                (create new trip)
GET    /api/trips/:id            (get trip details)
PUT    /api/trips/:id            (update trip)
DELETE /api/trips/:id            (delete trip)
```

### Destinations
```
GET    /api/destinations          (get all destinations)
GET    /api/destinations/:id      (get destination details)
GET    /api/destinations/search?q=... (search destinations)
GET    /api/destinations/regions/all (get all regions)
GET    /api/destinations/filter?region=... (filter by region)
POST   /api/destinations          (add user destination)
```

### Favorites (require authentication)
```
GET    /api/favorites             (get all favorites)
GET    /api/favorites/:destinationId (check if favorite)
POST   /api/favorites/:destinationId (add to favorites)
DELETE /api/favorites/:destinationId (remove from favorites)
```

## 📝 Example Requests

### Register
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "displayName": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

Response:
```json
{
  "message": "Đăng nhập thành công",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "username": "john",
    "email": "john@example.com",
    "displayName": "John Doe",
    "createdAt": "2024-01-01T10:00:00.000Z"
  }
}
```

### Create Trip (with JWT token)
```bash
curl -X POST http://localhost:3000/api/trips \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN_HERE" \
  -d '{
    "name": "Hà Nội 3 ngày",
    "destinationId": "hanoi-1",
    "destinationName": "Hà Nội",
    "days": 3,
    "budget": "medium",
    "startDate": "2024-06-01",
    "endDate": "2024-06-03",
    "notes": "Trip notes here"
  }'
```

## 🔐 Security Notes

- Passwords are hashed using **bcryptjs** (10 rounds)
- JWT tokens expire after 7 days (configurable)
- All user data is isolated by userId
- Change `JWT_SECRET` in production
- Use HTTPS in production
- Never commit `.env` with real secrets

## 📦 Project Structure

```
travelvietnam-backend/
├── config/
│   └── database.js           # MySQL pool connection
├── controllers/
│   ├── authController.js     # Auth logic (register, login, profile)
│   ├── tripsController.js    # Trips CRUD operations
│   ├── favoritesController.js # Favorites management
│   └── destinationsController.js # Destinations operations
├── middleware/
│   └── auth.js               # JWT authentication middleware
├── routes/
│   ├── auth.js              # Auth endpoints
│   ├── trips.js             # Trips endpoints
│   ├── favorites.js         # Favorites endpoints
│   └── destinations.js      # Destinations endpoints
├── uploads/                 # File upload directory
├── app.js                   # Express app setup
├── server.js                # Entry point
├── database.sql             # Database schema
├── .env                     # Environment variables
└── package.json
```

## 🆘 Troubleshooting

### MySQL Connection Error
- Check if MySQL is running in XAMPP
- Verify DB_HOST, DB_USER, DB_PASSWORD in `.env`
- Make sure database `travelvietnam` exists

### Authentication Error
- Ensure JWT token is included in Authorization header
- Format: `Authorization: Bearer <token>`
- Check if token has expired

### Data Not Appearing
- Import destination data from `destinations.json`
- Check database using phpMyAdmin
- Verify user owns the data (userId match)

## 📞 Support

For issues or questions, contact development team or check Flutter app logs.

---

**Happy Coding! 🎉**
