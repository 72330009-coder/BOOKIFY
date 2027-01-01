import express from "express";

import {
    getWishlist,
    createWishlist,
    deleteWishlist
} from "../controllers/wishlistController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET USER WISHLIST
router.get("/", verifyToken, getWishlist);

// ADD BOOK TO WISHLIST
router.post("/", verifyToken, createWishlist);

// REMOVE BOOK FROM WISHLIST
router.delete("/:bookId", verifyToken, deleteWishlist);

export default router;