import express from "express";

import {
    getProgress,
    updateProgress
} from "../controllers/readingProgressController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET READING PROGRESS
router.get("/", verifyToken, getProgress);

// SAVE OR UPDATE READING PROGRESS
router.post("/", verifyToken, updateProgress);

export default router;