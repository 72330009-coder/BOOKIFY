import {
    getReadingProgress,
    saveReadingProgress
} from "../models/readingProgressModel.js";

// GET USER'S READING PROGRESS
export const getProgress = (req, res) => {

    const userId = req.user.id;

    getReadingProgress(userId, (err, data) => {

        if (err) {
            return res.status(500).json({
                message: "Could not retrieve reading progress."
            });
        }

        res.status(200).json(data);

    });

};


// ADD OR UPDATE READING PROGRESS
export const updateProgress = (req, res) => {

    const userId = req.user.id;
    const { book_id, progress } = req.body;

    if (!book_id || progress === undefined) {
        return res.status(400).json({
            message: "Book ID and reading progress are required."
        });
    }

    const bookId = Number(book_id);
    const progressValue = Number(progress);

    if (
        !Number.isInteger(bookId) ||
        bookId <= 0 ||
        !Number.isInteger(progressValue) ||
        progressValue < 0 ||
        progressValue > 100
    ) {
        return res.status(400).json({
            message: "Invalid book ID or progress. Progress must be between 0 and 100."
        });
    }

    saveReadingProgress(
        userId,
        bookId,
        progressValue,
        (err, result) => {

            if (err) {
                console.error("Reading progress error:", err);

                return res.status(500).json({
                    message: "Could not save reading progress."
                });
            }

            res.status(200).json({
                message: "Reading progress saved successfully!",
                progress: progressValue
            });

        }
    );

};