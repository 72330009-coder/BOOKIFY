import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

import bookRoutes from "./routes/bookRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import borrowingRoutes from "./routes/borrowingRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import readingProgressRoutes from "./routes/readingProgressRoutes.js";
import readingGoalRoutes from "./routes/readingGoalRoutes.js";

const app = express();

// GET CURRENT BACKEND DIRECTORY
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// CREATE UPLOADS FOLDER
const uploadFolder = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true });
}

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// MONITOR ALL REQUESTS
app.use((req, res, next) => {
    console.log("REQUEST RECEIVED:", req.method, req.originalUrl);
    next();
});

// MAKE UPLOADED IMAGES ACCESSIBLE
app.use("/uploads", express.static(uploadFolder));

// TEST ROUTE
app.get("/", (req, res) => {
    res.send("Welcome to BOOKIFY Backend!");
});

// API ROUTES
app.use("/books", bookRoutes);
app.use("/auth", authRoutes);
app.use("/borrowings", borrowingRoutes);
app.use("/reviews", reviewRoutes);
app.use("/wishlist", wishlistRoutes);
app.use("/reading-progress", readingProgressRoutes);
app.use("/reading-goal", readingGoalRoutes);

// SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`BOOKIFY Server is running on port ${PORT}`);
});