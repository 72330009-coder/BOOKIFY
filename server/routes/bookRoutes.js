import express from "express";

import {
    getBooks,
    getBook,
    createBook,
    editBook,
    removeBook
} from "../controllers/bookController.js";

import {
    verifyToken,
    verifyAdmin
} from "../middleware/authMiddleware.js";

import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getBooks);

router.get("/:id", getBook);

// ADD BOOK
router.post(
    "/",
    (req, res, next) => {
        console.log("POST /books REQUEST RECEIVED");
        next();
    },
    verifyToken,
    verifyAdmin,
    upload.single("cover"),
    createBook
);

// UPDATE BOOK
router.put(
    "/:id",
    verifyToken,
    verifyAdmin,
    upload.single("cover"),
    editBook
);

// DELETE BOOK
router.delete("/:id", verifyToken, verifyAdmin, removeBook);

export default router;