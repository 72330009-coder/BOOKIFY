import {
    getAllBooks,
    getBookById,
    addBook,
    updateBook,
    deleteBook
} from "../models/bookModel.js";

// GET ALL BOOKS
export const getBooks = (req, res) => {

    getAllBooks((err, data) => {

        if (err) {
            console.error("Error retrieving books:", err);

            return res.status(500).json({
                message: "Error retrieving books!"
            });
        }

        return res.status(200).json(data);
    });
};

// GET BOOK BY ID
export const getBook = (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid book ID!"
        });
    }

    getBookById(id, (err, data) => {

        if (err) {
            console.error("Error retrieving book:", err);

            return res.status(500).json({
                message: "Error retrieving book!"
            });
        }

        if (data.length === 0) {
            return res.status(404).json({
                message: "Book not found!"
            });
        }

        return res.status(200).json(data[0]);
    });
};

// VALIDATE BOOK DATA
const validateBook = (book) => {

    if (!book || typeof book !== "object" || Array.isArray(book)) {
        return "Invalid book data!";
    }

    if (
        typeof book.title !== "string" ||
        !book.title.trim() ||
        typeof book.author !== "string" ||
        !book.author.trim()
    ) {
        return "Title and author are required!";
    }

    if (
        book.rating !== undefined &&
        (
            book.rating === "" ||
            !Number.isFinite(Number(book.rating)) ||
            Number(book.rating) < 0 ||
            Number(book.rating) > 5
        )
    ) {
        return "Rating must be between 0 and 5!";
    }

    if (
        book.copies !== undefined &&
        (
            book.copies === "" ||
            !Number.isInteger(Number(book.copies)) ||
            Number(book.copies) < 0
        )
    ) {
        return "Copies must be a non-negative integer!";
    }

    if (
        book.year !== undefined &&
        book.year !== null &&
        book.year !== "" &&
        (
            !Number.isInteger(Number(book.year)) ||
            Number(book.year) < 0
        )
    ) {
        return "Invalid publication year!";
    }

    if (
        book.popularity !== undefined &&
        (
            book.popularity === "" ||
            !Number.isInteger(Number(book.popularity)) ||
            Number(book.popularity) < 0
        )
    ) {
        return "Popularity must be a non-negative integer!";
    }

    if (
        book.available !== undefined &&
        ![true, false, 0, 1, "0", "1", "true", "false"].includes(book.available)
    ) {
        return "Invalid availability value!";
    }

    return null;
};

// PREPARE BOOK DATA
const prepareBook = (book, file) => {

    return {
        ...book,

        rating: Number(book.rating || 0),

        year: book.year === "" || book.year == null
            ? null
            : Number(book.year),

        popularity: Number(book.popularity || 0),

        copies: Number(book.copies || 0),

        available: [true, 1, "1", "true"].includes(book.available)
            ? 1
            : 0,

        cover: file ? file.filename : null
    };
};

// ADD NEW BOOK
export const createBook = (req, res) => {

    // DEBUGGING
    console.log("RECEIVED BOOK DATA:", req.body);
    console.log("RECEIVED IMAGE:", req.file);

    const validationError = validateBook(req.body);

    if (validationError) {
        console.log("VALIDATION ERROR:", validationError);

        return res.status(400).json({
            message: validationError
        });
    }

    const book = prepareBook(req.body, req.file);

    addBook(book, (err, result) => {

        if (err) {
            console.error("DATABASE INSERT ERROR:", err);

            return res.status(500).json({
                message: "Error adding book!"
            });
        }

        console.log("BOOK ADDED SUCCESSFULLY!");

        return res.status(201).json({
            message: "Book added successfully!",
            bookId: result.insertId,
            cover: book.cover
        });
    });
};

// UPDATE BOOK
export const editBook = (req, res) => {

    console.log("RECEIVED UPDATE DATA:", req.body);
    console.log("RECEIVED UPDATE IMAGE:", req.file);

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid book ID!"
        });
    }

    const validationError = validateBook(req.body);

    if (validationError) {
        return res.status(400).json({
            message: validationError
        });
    }

    const book = prepareBook(req.body, req.file);

    updateBook(id, book, (err, result) => {

        if (err) {
            console.error("DATABASE UPDATE ERROR:", err);

            return res.status(500).json({
                message: "Error updating book!"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Book not found!"
            });
        }

        return res.status(200).json({
            message: "Book updated successfully!",
            cover: book.cover
        });
    });
};

// DELETE BOOK
export const removeBook = (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid book ID!"
        });
    }

    deleteBook(id, (err, result) => {

        if (err) {
            console.error("DATABASE DELETE ERROR:", err);

            return res.status(500).json({
                message: "Error deleting book!"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Book not found!"
            });
        }

        return res.status(200).json({
            message: "Book deleted successfully!"
        });
    });
};