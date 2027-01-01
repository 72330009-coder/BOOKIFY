import db from "../config.js";

// FIND USER BY EMAIL
export const getUserByEmail = (email, callback) => {
    const query = "SELECT * FROM users WHERE email = ?";

    db.query(query, [email], (err, data) => {
        callback(err, data);
    });
};

// FIND USER BY ID
export const getUserById = (id, callback) => {
    const query = `
        SELECT id, name, email, role, created_at
        FROM users
        WHERE id = ?
    `;

    db.query(query, [id], (err, data) => {
        callback(err, data);
    });
};

// REGISTER NEW USER
export const createUser = (user, callback) => {
    const query = `
        INSERT INTO users (name, email, password)
        VALUES (?, ?, ?)
    `;

    const values = [
        user.name,
        user.email,
        user.password
    ];

    db.query(query, values, (err, result) => {
        callback(err, result);
    });
};