import express from "express";

import {
    getReviews,
    createReview,
    editReview,
    removeReview
} from "../controllers/reviewController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET ALL REVIEWS FOR A BOOK
router.get("/:bookId", getReviews);

// ADD A REVIEW
router.post("/", verifyToken, createReview);

// UPDATE A REVIEW
router.put("/:id", verifyToken, editReview);

// DELETE A REVIEW
router.delete("/:id", verifyToken, removeReview);

export default router;