import express from "express";

import {
    getGoal,
    updateGoal
} from "../controllers/readingGoalController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET USER'S READING GOAL
router.get("/", verifyToken, getGoal);

// SAVE OR UPDATE READING GOAL
router.post("/", verifyToken, updateGoal);

export default router;