import db from "../config.js";

// GET ALL REVIEWS FOR A BOOK
export const getBookReviews = (bookId, callback) => {
    const query = `
        SELECT reviews.*, users.name
        FROM reviews
        JOIN users ON reviews.user_id = users.id
        WHERE reviews.book_id = ?
        ORDER BY reviews.created_at DESC
    `;

    db.query(query, [bookId], (err, data) => {
        callback(err, data);
    });
};

// ADD A REVIEW
export const addReview = (review, callback) => {
    const query = `
        INSERT INTO reviews (user_id, book_id, rating, comment)
        VALUES (?, ?, ?, ?)
    `;

    const values = [
        review.user_id,
        review.book_id,
        review.rating,
        review.comment
    ];

    db.query(query, values, (err, result) => {
        callback(err, result);
    });
};

// UPDATE USER'S OWN REVIEW
export const updateReview = (id, userId, rating, comment, callback) => {

    // FIRST CHECK IF THE REVIEW BELONGS TO THE USER
    const checkQuery = `
        SELECT id
        FROM reviews
        WHERE id = ? AND user_id = ?
    `;

    db.query(checkQuery, [id, userId], (err, data) => {

        if (err) {
            return callback(err);
        }

        if (data.length === 0) {
            return callback(null, {
                affectedRows: 0
            });
        }

        // UPDATE REVIEW
        const updateQuery = `
            UPDATE reviews
            SET rating = ?, comment = ?
            WHERE id = ? AND user_id = ?
        `;

        db.query(
            updateQuery,
            [rating, comment, id, userId],
            (err, result) => {
                callback(err, result);
            }
        );
    });
};

// DELETE USER'S OWN REVIEW
export const deleteReview = (id, userId, callback) => {
    const query = `
        DELETE FROM reviews
        WHERE id = ? AND user_id = ?
    `;

    db.query(query, [id, userId], (err, result) => {
        callback(err, result);
    });
};