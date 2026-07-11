<<<<<<< HEAD
# ExamPrep Hub 📚

A full-stack ECE Exam Preparation Platform built with **Node.js**, **Express**, and **MongoDB**.

## Features

- 🔐 **JWT Authentication** — Student login via Roll Number, Admin login via Email
- 📚 **Subject & Topic Navigation** — Browse subjects, topics, and study materials
- 🗂️ **Study Resources** — Lecture notes (PDF), Previous papers, YouTube videos
- ⚡ **2-Marks Question Bank** — Flashcard-style 2-mark question hub
- ⭐ **Important Questions** — Subject-wide important question bank
- 🛡️ **Admin Dashboard** — Upload resources, manage subjects and topics
- 🔍 **Global Search** — Instant search across topics and subjects

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| File Uploads | Multer |
| Frontend | HTML5, Bootstrap 5, Vanilla JS |

## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/PrepNext.git
cd PrepNext
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
```bash
cp .env.example .env
```
Edit `.env` and fill in your values.

### 4. Seed the database (optional — loads demo subjects & topics)
```bash
node scripts/seed.js
```

### 5. Start the server
```bash
npm start
```

Open [http://localhost:5000](http://localhost:5000)

## Default Login Credentials (after seeding)

| Role | Login Field | Value | Password |
|------|------------|-------|----------|
| Admin | Email | admin@example.com | admin123 |
| Student | Roll Number | (register first) | your password |

## Project Structure

```
PrepNext/
├── controllers/       # Route handlers
├── middleware/        # Auth, error handler, upload
├── models/            # Mongoose schemas
├── routes/            # Express routers
├── public/            # Frontend HTML, CSS, JS
│   ├── admin/         # Admin portal pages
│   ├── student/       # Student pages
│   ├── css/
│   └── js/
├── scripts/           # Seed script
├── uploads/           # Uploaded files (git-ignored)
├── server.js
└── .env.example
```

## Environment Variables

See `.env.example` for required variables.

## License

MIT
=======
# PrepNext
>>>>>>> f35b1517b9082aac00d0cef051a0311e17ac07c1
