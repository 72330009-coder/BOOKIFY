import db from "../config.js";

// GET READING PROGRESS
export const getReadingProgress = (userId, callback) => {
    const query = `
        SELECT reading_progress.*, books.title, books.author
        FROM reading_progress
        JOIN books ON reading_progress.book_id = books.id
        WHERE reading_progress.user_id = ?
        ORDER BY reading_progress.updated_at DESC
    `;

    db.query(query, [userId], (err, data) => {
        callback(err, data);
    });
};

// ADD OR UPDATE READING PROGRESS
export const saveReadingProgress = (userId, bookId, progress, callback) => {
    const query = `
        INSERT INTO reading_progress (user_id, book_id, progress)
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE
        progress = VALUES(progress)
    `;

    db.query(query, [userId, bookId, progress], (err, result) => {
        callback(err, result);
    });
};

export default {
    getReadingProgress,
    saveReadingProgress
};