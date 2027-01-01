import jwt from "jsonwebtoken";

// VERIFY USER TOKEN
export const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: "You are not authenticated!"
        });
    }

    if (!authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Invalid authorization format!"
        });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Access token is missing!"
        });
    }

    if (!process.env.JWT_SECRET) {
        return res.status(500).json({
            message: "Authentication configuration error!"
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err || !user || !Number.isInteger(user.id)) {
            return res.status(403).json({
                message: "Invalid or expired token!"
            });
        }

        req.user = user;

        next();
    });
};


// VERIFY ADMIN ROLE
export const verifyAdmin = (req, res, next) => {

    // CHECK IF USER IS AUTHENTICATED
    if (!req.user) {
        return res.status(401).json({
            message: "You are not authenticated!"
        });
    }

    // CHECK ADMIN ROLE
    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Access denied! Admin privileges required."
        });
    }

    next();
};