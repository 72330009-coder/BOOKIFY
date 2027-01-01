# 📖 BOOKIFY – Digital Library Platform

## Project Description

BOOKIFY is a full-stack digital library platform developed as part of CSCI426 – Advanced Web Programming.

The platform allows users to discover books, borrow available books, manage their personal libraries, create wishlists, write reviews, and track their reading progress.

BOOKIFY uses a React frontend, a Node.js and Express backend, and a MySQL database to provide a dynamic and interactive library experience.

## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- React Router
- Axios

### Backend
- Node.js
- Express.js
- MySQL
- MySQL2
- JSON Web Tokens (JWT)
- bcryptjs
- Multer
- dotenv
- CORS

### Development and Deployment
- Git and GitHub
- GitHub Pages
- Render
- Railway MySQL

## Main Features

### User Authentication
- User registration and login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Role-Based Access Control (RBAC).

### Book Management
- Browse and search books.
- Filter books by category and rating.
- View detailed book information.
- Add, edit, and delete books through the Admin Dashboard.
- Upload book cover images.
- Manage book availability and copies.

### Borrowing System
- Borrow available books.
- Return borrowed books.
- Track borrowing information.

### Reviews and Ratings
- Submit book reviews.
- Edit and delete personal reviews.
- Display book ratings.

### Personal Library
- Manage borrowed books.
- Add and remove wishlist books.
- Track reading progress.
- Set reading goals.

### Admin Dashboard
- Manage the book collection.
- Add new books with cover images.
- Edit book information.
- Delete books.
- Manage availability and copies.

## Database Design

BOOKIFY uses a MySQL relational database.

The database contains seven main tables:

1. users
2. books
3. borrowings
4. reviews
5. wishlist
6. reading_progress
7. reading_goals

Foreign keys and relationships connect the tables and maintain data consistency.

## Website Pages

1. **Home:** Introduces BOOKIFY and displays featured content.
2. **Explore Books:** Allows users to browse, search, and filter books.
3. **Book Details:** Displays detailed information and reviews.
4. **My Library:** Manages borrowed books, wishlist, and reading activity.
5. **Login and Sign Up:** Handles user authentication.
6. **Admin Dashboard:** Allows administrators to manage books.

## Screenshots

The repository includes screenshots demonstrating the BOOKIFY interface.

- Home Page
- Explore Books
- Book Details
- My Library

## Installation and Setup

### Prerequisites
- Node.js and npm
- MySQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/72330009-coder/BOOKIFY.git
```

### 2. Open the project directory

```bash
cd BOOKIFY
```

### 3. Install frontend dependencies

```bash
npm install
```

### 4. Install backend dependencies

```bash
cd server
npm install
```

### 5. Configure environment variables

Create a `.env` file inside the server folder and configure:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=bookify
DB_PORT=3306
JWT_SECRET=your_private_secret
PORT=5000
```

Use your own local MySQL credentials. Never upload the `.env` file to GitHub.

### 6. Start the backend

From the server folder:

```bash
npm start
```

### 7. Start the frontend

Open another terminal in the main project directory and run:

```bash
npm start
```

Open your browser at:

http://localhost:3000

## Deployment Links

**Live Website:**

https://72330009-coder.github.io/BOOKIFY/

**Backend API:**

https://bookify-api-d1rf.onrender.com/

**GitHub Repository:**

https://github.com/72330009-coder/BOOKIFY

## Project Information

- **Project Name:** BOOKIFY – Digital Library Platform
- **Course:** CSCI426 – Advanced Web Programming
- **Instructor:** Ghadir M Khalil
- **Student:** Rana Sweid
- **Project Type:** Individual Project

## Conclusion

BOOKIFY demonstrates the development of a full-stack web application using modern frontend and backend technologies.

The project integrates database management, authentication, authorization, CRUD operations, image uploads, and deployment to provide a complete digital library experience.
