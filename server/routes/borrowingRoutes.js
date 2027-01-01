import express from "express";

import {
    getBorrowings,
    borrowBook,
    returnBook
} from "../controllers/borrowingController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET USER BORROWINGS
router.get("/", verifyToken, getBorrowings);

// BORROW A BOOK
router.post("/", verifyToken, borrowBook);

// RETURN A BOOK
router.put("/return/:id", verifyToken, returnBook);

export default router;