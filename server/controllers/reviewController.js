import {
    getBookReviews,
    addReview,
    updateReview,
    deleteReview
} from "../models/reviewModel.js";

// GET ALL REVIEWS FOR A BOOK
export const getReviews = (req, res) => {
    const bookId = Number(req.params.bookId);

    if (!Number.isInteger(bookId) || bookId <= 0) {
        return res.status(400).json({
            message: "Invalid book ID!"
        });
    }

    getBookReviews(bookId, (err, data) => {
        if (err) {
            return res.status(500).json({
                message: "Error retrieving reviews!"
            });
        }

        return res.status(200).json(data);
    });
};

// ADD A REVIEW
export const createReview = (req, res) => {
    const userId = req.user.id;
    const body = req.body || {};

    const bookId = Number(body.book_id);
    const rating = body.rating;
    const comment = body.comment;

    if (
        body.book_id === undefined ||
        body.book_id === null ||
        body.book_id === "" ||
        !Number.isInteger(bookId) ||
        bookId <= 0 ||
        rating === undefined
    ) {
        return res.status(400).json({
            message: "Valid book ID and rating are required!"
        });
    }

    if (
        !Number.isInteger(rating) ||
        rating < 1 ||
        rating > 5
    ) {
        return res.status(400).json({
            message: "Rating must be an integer between 1 and 5!"
        });
    }

    if (comment !== undefined && typeof comment !== "string") {
        return res.status(400).json({
            message: "Comment must be text!"
        });
    }

    const review = {
        user_id: userId,
        book_id: bookId,
        rating: rating,
        comment: comment || ""
    };

    addReview(review, (err, result) => {
        if (err) {
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "You have already reviewed this book!"
                });
            }

            if (err.code === "ER_NO_REFERENCED_ROW_2") {
                return res.status(404).json({
                    message: "Book not found!"
                });
            }

            return res.status(500).json({
                message: "Error adding review!"
            });
        }

        return res.status(201).json({
            message: "Review added successfully!",
            reviewId: result.insertId
        });
    });
};

// UPDATE USER'S OWN REVIEW
export const editReview = (req, res) => {
    const id = Number(req.params.id);
    const userId = req.user.id;
    const body = req.body || {};

    const rating = body.rating;
    const comment = body.comment;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid review ID!"
        });
    }

    if (
        !Number.isInteger(rating) ||
        rating < 1 ||
        rating > 5
    ) {
        return res.status(400).json({
            message: "Rating must be an integer between 1 and 5!"
        });
    }

    if (comment !== undefined && typeof comment !== "string") {
        return res.status(400).json({
            message: "Comment must be text!"
        });
    }

    updateReview(
        id,
        userId,
        rating,
        comment || "",
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Error updating review!"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Review not found or you do not have permission to modify it!"
                });
            }

            return res.status(200).json({
                message: "Review updated successfully!"
            });
        }
    );
};

// DELETE USER'S OWN REVIEW
export const removeReview = (req, res) => {
    const id = Number(req.params.id);
    const userId = req.user.id;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid review ID!"
        });
    }

    deleteReview(id, userId, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error deleting review!"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Review not found or you do not have permission to delete it!"
            });
        }

        return res.status(200).json({
            message: "Review deleted successfully!"
        });
    });
};