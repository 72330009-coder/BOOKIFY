import {
    getReadingGoal,
    saveReadingGoal
} from "../models/readingGoalModel.js";

// GET USER'S READING GOAL
export const getGoal = (req, res) => {

    const userId = req.user.id;

    getReadingGoal(userId, (err, data) => {

        if (err) {
            console.error("Reading goal error:", err);

            return res.status(500).json({
                message: "Could not retrieve reading goal."
            });
        }

        res.status(200).json(data[0]);

    });

};


// CREATE OR UPDATE READING GOAL
export const updateGoal = (req, res) => {

    const userId = req.user.id;
    const { goal_books } = req.body;

    const goalBooks = Number(goal_books);

    if (
        !Number.isInteger(goalBooks) ||
        goalBooks < 1 ||
        goalBooks > 365
    ) {
        return res.status(400).json({
            message: "Reading goal must be between 1 and 365 books."
        });
    }

    saveReadingGoal(userId, goalBooks, (err) => {

        if (err) {
            console.error("Save reading goal error:", err);

            return res.status(500).json({
                message: "Could not save reading goal."
            });
        }

        res.status(200).json({
            message: "Reading goal saved successfully!",
            goal_books: goalBooks
        });

    });

};