import db from "../config.js";

// GET USER WISHLIST
export const getUserWishlist = (userId, callback) => {
    const query = `
        SELECT wishlist.id AS wishlist_id,
               books.*
        FROM wishlist
        JOIN books ON wishlist.book_id = books.id
        WHERE wishlist.user_id = ?
        ORDER BY wishlist.created_at DESC
    `;

    db.query(query, [userId], (err, data) => {
        callback(err, data);
    });
};

// ADD BOOK TO WISHLIST
export const addToWishlist = (userId, bookId, callback) => {
    const query = `
        INSERT INTO wishlist (user_id, book_id)
        VALUES (?, ?)
    `;

    db.query(query, [userId, bookId], (err, result) => {
        callback(err, result);
    });
};

// REMOVE BOOK FROM WISHLIST
export const removeFromWishlist = (userId, bookId, callback) => {
    const query = `
        DELETE FROM wishlist
        WHERE user_id = ? AND book_id = ?
    `;

    db.query(query, [userId, bookId], (err, result) => {
        callback(err, result);
    });
};