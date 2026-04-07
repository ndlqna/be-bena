# 🚀 QUICK START GUIDE

## ⚡ 30 Second Setup

### 1. **Start XAMPP MySQL**
   - Open XAMPP Control Panel
   - Click **Start** next to MySQL

### 2. **Create Database**
   - Open http://localhost/phpmyadmin
   - Go to **SQL** tab
   - Copy all content from `database.sql` file
   - Paste and execute

### 3. **Install & Run Backend**
```bash
cd d:\travelvietnam-backend
npm install
npm run dev
```

✅ Server running on: **http://localhost:3000**

---

## 📝 Next Steps

### 4. **Import Destination Data**
You need to import destinations from Flutter app's JSON file into the database.

**Option A: Using Node Script** (Recommended)
```bash
# Create a file named seed.js in backend root with this content:
# (I'll create this for you if needed)
```

**Option B: Manual SQL**
- Extract destination data from `d:\travelvietnam-main\assets\data\destinations.json`
- Open phpMyAdmin → travelvietnam database
- Use import feature to load the data

### 5. **Test API**
```bash
# Health check
curl http://localhost:3000/api/health

# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"displayName":"Test","email":"test@example.com","password":"123456","confirmPassword":"123456"}'
```

### 6. **Update Flutter App**
In your Flutter code, change API base URL from local storage to:
```
http://localhost:3000/api
```
(For emulator use `http://10.0.2.2:3000` instead of localhost)

---

## 🆘 Common Issues

**"Cannot connect to MySQL"**
- Is XAMPP running? Check MySQL is green
- Check `.env` DB credentials match your XAMPP setup

**"Destinations not appearing"**
- Did you import destination data? Check phpmyadmin
- Run SELECT * FROM destinations;

**"JWT Error"**
- Did you get a token from login?
- Include in header: `Authorization: Bearer <token>`

---

## 📚 Database Tables

Created automatically by `database.sql`:
- `users` - User accounts with bcrypt passwords
- `destinations` - All travel destinations
- `trips` - User trips with itineraries
- `favorites` - User's favorite destinations

---

## 🔒 Security Reminders

✅ **Done in Backend:**
- Passwords are hashed using bcryptjs
- JWT tokens for authentication
- User data isolation (can't access other users' data)

⚠️ **You should do:**
- Change JWT_SECRET in `.env` before production
- Use HTTPS in production
- Keep `.env` file private (in `.gitignore`)

---

## 📞 Need Help?

Check the full README.md for detailed API documentation.

---

**Backend is ready! Let's connect it to Flutter 🎯**
