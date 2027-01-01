import db from "../config.js";

// GET ALL BOOKS
export const getAllBooks = (callback) => {
    const query = "SELECT * FROM books";

    db.query(query, (err, data) => {
        callback(err, data);
    });
};

// GET BOOK BY ID
export const getBookById = (id, callback) => {
    const query = "SELECT * FROM books WHERE id = ?";

    db.query(query, [id], (err, data) => {
        callback(err, data);
    });
};

// ADD NEW BOOK
export const addBook = (book, callback) => {

    const query = `
        INSERT INTO books
        (title, author, category, rating, year, popularity,
        available, copies, isbn, description, cover)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        book.title,
        book.author,
        book.category,
        book.rating,
        book.year,
        book.popularity,
        book.available,
        book.copies,
        book.isbn,
        book.description,
        book.cover || null
    ];

    db.query(query, values, (err, result) => {
        callback(err, result);
    });
};

// UPDATE BOOK
export const updateBook = (id, book, callback) => {

    const query = `
        UPDATE books
        SET title = ?,
            author = ?,
            category = ?,
            rating = ?,
            year = ?,
            popularity = ?,
            available = ?,
            copies = ?,
            isbn = ?,
            description = ?,
            cover = COALESCE(?, cover)
        WHERE id = ?
    `;

    const values = [
        book.title,
        book.author,
        book.category,
        book.rating,
        book.year,
        book.popularity,
        book.available,
        book.copies,
        book.isbn,
        book.description,
        book.cover || null,
        id
    ];

    db.query(query, values, (err, result) => {
        callback(err, result);
    });
};

// DELETE BOOK
export const deleteBook = (id, callback) => {

    const query = "DELETE FROM books WHERE id = ?";

    db.query(query, [id], (err, result) => {
        callback(err, result);
    });
};