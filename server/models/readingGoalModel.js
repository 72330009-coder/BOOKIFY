import db from "../config.js";

// GET USER'S READING GOAL AND COMPLETED BOOKS
export const getReadingGoal = (userId, callback) => {

    const query = `
        SELECT
            COALESCE(
                (SELECT goal_books
                 FROM reading_goals
                 WHERE user_id = ?),
                10
            ) AS goal_books,

            (
                SELECT COUNT(*)
                FROM reading_progress
                WHERE user_id = ?
                AND progress = 100
            ) AS completed_books
    `;

    db.query(query, [userId, userId], (err, data) => {
        callback(err, data);
    });

};


// CREATE OR UPDATE READING GOAL
export const saveReadingGoal = (userId, goalBooks, callback) => {

    const query = `
        INSERT INTO reading_goals (user_id, goal_books)
        VALUES (?, ?)

        ON DUPLICATE KEY UPDATE
        goal_books = VALUES(goal_books)
    `;

    db.query(query, [userId, goalBooks], (err, result) => {
        callback(err, result);
    });

};


export default {
    getReadingGoal,
    saveReadingGoal
};