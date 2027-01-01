import {
    getUserWishlist,
    addToWishlist,
    removeFromWishlist
} from "../models/wishlistModel.js";

// GET USER WISHLIST
export const getWishlist = (req, res) => {
    const userId = req.user.id;

    getUserWishlist(userId, (err, data) => {
        if (err) {
            return res.status(500).json({
                message: "Error retrieving wishlist!"
            });
        }

        return res.status(200).json(data);
    });
};

// ADD BOOK TO WISHLIST
export const createWishlist = (req, res) => {
    const userId = req.user.id;
    const body = req.body || {};

    if (
        body.book_id === undefined ||
        body.book_id === null ||
        body.book_id === ""
    ) {
        return res.status(400).json({
            message: "A valid book ID is required!"
        });
    }

    const bookId = Number(body.book_id);

    if (!Number.isInteger(bookId) || bookId <= 0) {
        return res.status(400).json({
            message: "A valid book ID is required!"
        });
    }

    addToWishlist(userId, bookId, (err, result) => {
        if (err) {
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "This book is already in your wishlist!"
                });
            }

            if (err.code === "ER_NO_REFERENCED_ROW_2") {
                return res.status(404).json({
                    message: "Book not found!"
                });
            }

            return res.status(500).json({
                message: "Error adding book to wishlist!"
            });
        }

        return res.status(201).json({
            message: "Book added to wishlist successfully!"
        });
    });
};

// REMOVE BOOK FROM WISHLIST
export const deleteWishlist = (req, res) => {
    const userId = req.user.id;
    const bookId = Number(req.params.bookId);

    if (!Number.isInteger(bookId) || bookId <= 0) {
        return res.status(400).json({
            message: "Invalid book ID!"
        });
    }

    removeFromWishlist(userId, bookId, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error removing book from wishlist!"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Book not found in your wishlist!"
            });
        }

        return res.status(200).json({
            message: "Book removed from wishlist successfully!"
        });
    });
};