import db from "../config.js";

// GET ALL BORROWINGS FOR A USER
export const getUserBorrowings = (userId, callback) => {
    const query = `
        SELECT borrowings.*, books.title, books.author, books.isbn
        FROM borrowings
        JOIN books ON borrowings.book_id = books.id
        WHERE borrowings.user_id = ?
        ORDER BY borrowings.created_at DESC
    `;

    db.query(query, [userId], (err, data) => {
        callback(err, data);
    });
};

// GET ONE BORROWING BY ID
export const getBorrowingById = (id, callback) => {
    const query = `
        SELECT * FROM borrowings
        WHERE id = ?
    `;

    db.query(query, [id], (err, data) => {
        callback(err, data);
    });
};

// BORROW A BOOK
export const createBorrowing = (borrowing, callback) => {

    db.beginTransaction((err) => {
        if (err) {
            return callback(err);
        }

        // DECREASE AVAILABLE COPIES
        const updateBookQuery = `
            UPDATE books
            SET copies = copies - 1,
                available = IF(copies > 0, TRUE, FALSE)
            WHERE id = ? AND copies > 0
        `;

        db.query(updateBookQuery, [borrowing.book_id], (err, result) => {

            if (err) {
                return db.rollback(() => callback(err));
            }

            if (result.affectedRows === 0) {
                return db.rollback(() => {
                    const error = new Error("Book is unavailable!");
                    error.code = "BOOK_UNAVAILABLE";
                    callback(error);
                });
            }

            // INSERT BORROWING RECORD
            const insertQuery = `
                INSERT INTO borrowings
                (user_id, book_id, borrow_date, due_date, status)
                VALUES (?, ?, ?, ?, 'borrowed')
            `;

            const values = [
                borrowing.user_id,
                borrowing.book_id,
                borrowing.borrow_date,
                borrowing.due_date
            ];

            db.query(insertQuery, values, (err, result) => {

                if (err) {
                    return db.rollback(() => callback(err));
                }

                db.commit((err) => {
                    if (err) {
                        return db.rollback(() => callback(err));
                    }

                    callback(null, result);
                });
            });
        });
    });
};

// RETURN A BOOK
export const returnBorrowing = (id, callback) => {

    db.beginTransaction((err) => {
        if (err) {
            return callback(err);
        }

        // GET BORROWING RECORD
        const selectQuery = `
            SELECT book_id, status
            FROM borrowings
            WHERE id = ?
            FOR UPDATE
        `;

        db.query(selectQuery, [id], (err, data) => {

            if (err) {
                return db.rollback(() => callback(err));
            }

            if (data.length === 0 || data[0].status !== "borrowed") {
                return db.rollback(() => {
                    callback(null, { affectedRows: 0 });
                });
            }

            const bookId = data[0].book_id;

            // UPDATE BORROWING STATUS
            const updateBorrowingQuery = `
                UPDATE borrowings
                SET return_date = CURDATE(),
                    status = 'returned'
                WHERE id = ? AND status = 'borrowed'
            `;

            db.query(updateBorrowingQuery, [id], (err, result) => {

                if (err) {
                    return db.rollback(() => callback(err));
                }

                // CHECK IF BORROWING WAS UPDATED
                if (result.affectedRows === 0) {
                    return db.rollback(() => {
                        callback(null, { affectedRows: 0 });
                    });
                }

                // INCREASE AVAILABLE COPIES
                const updateBookQuery = `
                    UPDATE books
                    SET copies = copies + 1,
                        available = TRUE
                    WHERE id = ?
                `;

                db.query(updateBookQuery, [bookId], (err) => {

                    if (err) {
                        return db.rollback(() => callback(err));
                    }

                    // COMMIT TRANSACTION
                    db.commit((err) => {
                        if (err) {
                            return db.rollback(() => callback(err));
                        }

                        callback(null, result);
                    });
                });
            });
        });
    });
};