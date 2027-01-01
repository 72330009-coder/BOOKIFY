import {
    getUserBorrowings,
    getBorrowingById,
    createBorrowing,
    returnBorrowing
} from "../models/borrowingModel.js";

import { getBookById } from "../models/bookModel.js";

// FORMAT DATE AS YYYY-MM-DD
const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// GET USER BORROWINGS
export const getBorrowings = (req, res) => {
    const userId = req.user.id;

    getUserBorrowings(userId, (err, data) => {
        if (err) {
            return res.status(500).json({
                message: "Error retrieving borrowings!"
            });
        }

        return res.status(200).json(data);
    });
};

// BORROW A BOOK
export const borrowBook = (req, res) => {
    const userId = req.user.id;

    if (!req.body || req.body.book_id === undefined) {
        return res.status(400).json({
            message: "A valid book ID is required!"
        });
    }

    const bookId = Number(req.body.book_id);

    if (!Number.isInteger(bookId) || bookId <= 0) {
        return res.status(400).json({
            message: "A valid book ID is required!"
        });
    }

    // CHECK IF BOOK EXISTS
    getBookById(bookId, (err, data) => {
        if (err) {
            return res.status(500).json({
                message: "Error finding book!"
            });
        }

        if (data.length === 0) {
            return res.status(404).json({
                message: "Book not found!"
            });
        }

        if (Number(data[0].copies) <= 0) {
            return res.status(400).json({
                message: "This book is currently unavailable!"
            });
        }

        // SET BORROWING DATES
        const borrowDate = new Date();
        const dueDate = new Date();

        dueDate.setDate(dueDate.getDate() + 14);

        const borrowing = {
            user_id: userId,
            book_id: bookId,
            borrow_date: formatDate(borrowDate),
            due_date: formatDate(dueDate)
        };

        // SAVE BORROWING
        createBorrowing(borrowing, (err, result) => {
            if (err) {
                if (err.code === "BOOK_UNAVAILABLE") {
                    return res.status(400).json({
                        message: "This book is currently unavailable!"
                    });
                }

                return res.status(500).json({
                    message: "Error borrowing book!"
                });
            }

            return res.status(201).json({
                message: "Book borrowed successfully!",
                borrowingId: result.insertId,
                dueDate: borrowing.due_date
            });
        });
    });
};

// RETURN A BOOK
export const returnBook = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid borrowing ID!"
        });
    }

    // FIND BORROWING RECORD
    getBorrowingById(id, (err, data) => {
        if (err) {
            return res.status(500).json({
                message: "Error finding borrowing record!"
            });
        }

        if (data.length === 0 || data[0].user_id !== req.user.id) {
            return res.status(404).json({
                message: "Borrowing record not found!"
            });
        }

        if (data[0].status !== "borrowed") {
            return res.status(400).json({
                message: "This book has already been returned!"
            });
        }

        // RETURN BOOK
        returnBorrowing(id, (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Error returning book!"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(400).json({
                    message: "This book has already been returned!"
                });
            }

            return res.status(200).json({
                message: "Book returned successfully!"
            });
        });
    });
};