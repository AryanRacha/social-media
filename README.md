# Social Media
A full-stack social media web application built with **Node.js**, **Express.js**, **EJS**, and **MongoDB**.  
It features user authentication, posting, liking, and profile picture uploads — all in a clean, responsive interface.

## 🚀 Features
- **User Authentication** (Sign up, login, logout) with secure password hashing
- **Create Posts** with text and images
- **Like / Unlike Posts**
- **Profile Picture Upload & Display**
- **User Profiles** with bio and posts
- **Responsive EJS Templates** for server-side rendering
- **MongoDB Integration** for persistent storage

## 🛠 Tech Stack
**Frontend:**
- EJS
- HTML5 / CSS3
- JavaScript

**Backend:**
- Node.js
- Express.js

**Database:**
- MongoDB (via Mongoose)

**Authentication:**
- bcrypt for password hashing

**File Upload:**
- Multer (for handling image uploads)

## ⚙️ Installation & Setup

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/social-media-app.git
cd social-media-app
```

2. **Install dependencies**
```bash
npm install
```

3. **Setup up the .env file based on the .env.example**
```bash
PORT=3000
MONGODB_URI=mongodb://localhost:27017/social-media
SECRET=your_secret_key
```

4. **Run the Server**
```bash
npm start
```
Visit http://localhost:3000
