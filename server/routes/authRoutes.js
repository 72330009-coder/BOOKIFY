import express from "express";

import {
    register,
    login
} from "../controllers/authController.js";

const router = express.Router();

// USER REGISTRATION
router.post("/register", register);

// USER LOGIN
router.post("/login", login);

export default router;