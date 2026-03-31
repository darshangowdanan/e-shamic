# 📚 E-Learning Platform Backend

A complete backend system for an e-learning platform built using **Node.js, Express, and PostgreSQL**.
This API supports authentication, course management, lessons, enrollments, quizzes, progress tracking, and certificate generation.

---

## 🚀 Tech Stack

* **Node.js**
* **Express.js**
* **PostgreSQL**
* **JWT Authentication**
* **Multer (File Uploads)**
* **PDFKit (Certificates)**

---

## 📦 Features

* 🔐 User Authentication (JWT-based)
* 👨‍🏫 Instructor & Learner Roles
* 📘 Course Management
* 🎥 Lesson Management
* 📊 Progress Tracking
* 📝 Quiz System (with scoring)
* 🎓 Certificate Generation (PDF)
* 📁 File Upload Support

---

## 📁 Project Structure

```
backend/
│
├── config/              # Database connection
├── controllers/         # Business logic
├── routes/              # API routes
├── middleware/          # Auth & upload middleware
├── utils/               # Helpers (response, validation)
├── uploads/             # Uploaded files
├── schema.sql           # Database schema
├── server.js            # Entry point
```

---

## ⚙️ Setup Instructions

### 1️⃣ Clone Repository

```
git clone 
cd backend
```

---

### 2️⃣ Install Dependencies

```
npm install
```

---

### 3️⃣ Setup Environment Variables

Create a `.env` file in the root:

```
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/e_learning_db
JWT_SECRET=your_secret_key
```

---

### 4️⃣ Setup Database

#### Create database:

```
CREATE DATABASE e_learning_db;
```

#### Run schema:

```
psql -U postgres -d e_learning_db -f schema.sql
```

---

### 5️⃣ Run Server

```
npm run dev
```

Server will run on:

```
http://localhost:5000
```

---

## 🔑 API Endpoints

### 🔐 Auth

* `POST /api/auth/register`
* `POST /api/auth/login`

---

### 📘 Courses

* `POST /api/courses` (Instructor only)
* `GET /api/courses`
* `GET /api/courses/:id`

---

### 🎥 Lessons

* `POST /api/lessons` (Instructor only)
* `GET /api/lessons/:courseId`

---

### 📊 Enrollment

* `POST /api/enrollments`
* `GET /api/enrollments`

---

### 📈 Progress

* `POST /api/progress`
* `GET /api/progress/:courseId`

---

### 📝 Quiz

* `POST /api/quiz` (Instructor only)
* `GET /api/quiz/:lessonId`
* `POST /api/quiz/submit`

---

### 🎓 Certificate

* `POST /api/certificate/generate`

---

## 📌 Important Notes

* ⚠️ PostgreSQL must be running locally
* ⚠️ Use valid `course_id` and `lesson_id` when making requests

---

## 🧪 Testing

Use **Postman** or any API client.

Example login request:

```
POST /api/auth/login
```

```
{
  "email": "aarush@test.com",
  "password": "123456"
}
```

---

## 👨‍💻 Author

**Aarush B Nair**

