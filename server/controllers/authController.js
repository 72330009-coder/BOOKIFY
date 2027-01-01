import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
    getUserByEmail,
    createUser
} from "../models/userModel.js";

// USER REGISTRATION
export const register = (req, res) => {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
        return res.status(400).json({
            message: "All fields are required!"
        });
    }

    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string"
    ) {
        return res.status(400).json({
            message: "Invalid input data!"
        });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
        return res.status(400).json({
            message: "Name must contain at least 2 characters!"
        });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({
            message: "Please enter a valid email address!"
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            message: "Password must contain at least 8 characters!"
        });
    }

    getUserByEmail(cleanEmail, async (err, data) => {
        if (err) {
            return res.status(500).json({
                message: "Database error during registration!"
            });
        }

        if (data.length > 0) {
            return res.status(409).json({
                message: "Email already exists!"
            });
        }

        try {
            const hashedPassword = await bcrypt.hash(password, 10);

            const user = {
                name: cleanName,
                email: cleanEmail,
                password: hashedPassword
            };

            createUser(user, (err, result) => {
                if (err) {
                    if (err.code === "ER_DUP_ENTRY") {
                        return res.status(409).json({
                            message: "Email already exists!"
                        });
                    }

                    return res.status(500).json({
                        message: "Error creating account!"
                    });
                }

                return res.status(201).json({
                    message: "Account created successfully!",
                    userId: result.insertId,
                    role: "user"
                });
            });

        } catch (error) {
            return res.status(500).json({
                message: "Registration failed!"
            });
        }
    });
};


// USER LOGIN
export const login = (req, res) => {
    const { email, password } = req.body || {};

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required!"
        });
    }

    if (
        typeof email !== "string" ||
        typeof password !== "string"
    ) {
        return res.status(400).json({
            message: "Invalid login information!"
        });
    }

    if (!process.env.JWT_SECRET) {
        return res.status(500).json({
            message: "Authentication configuration error!"
        });
    }

    const cleanEmail = email.trim().toLowerCase();

    getUserByEmail(cleanEmail, async (err, data) => {
        if (err) {
            return res.status(500).json({
                message: "Database error during login!"
            });
        }

        if (data.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password!"
            });
        }

        try {
            const user = data[0];

            const isPasswordCorrect = await bcrypt.compare(
                password,
                user.password
            );

            if (!isPasswordCorrect) {
                return res.status(401).json({
                    message: "Invalid email or password!"
                });
            }

            // GENERATE JWT TOKEN INCLUDING USER ROLE
            const token = jwt.sign(
                {
                    id: user.id,
                    email: user.email,
                    role: user.role
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: "1d"
                }
            );

            return res.status(200).json({
                message: "Login successful!",
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            });

        } catch (error) {
            console.error("Login error:", error);

            return res.status(500).json({
                message: "Login failed!"
            });
        }
    });
};