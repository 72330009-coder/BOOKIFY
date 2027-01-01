import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// IMAGE STORAGE CONFIGURATION
const storage = multer.diskStorage({

    // Where to save uploaded images
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, "../uploads"));
    },

    // Generate a unique image filename
    filename: (req, file, cb) => {

        const extension = path.extname(file.originalname).toLowerCase();

        const uniqueName =
            Date.now() + "-" +
            Math.round(Math.random() * 1E9) +
            extension;

        cb(null, uniqueName);
    }
});

// ACCEPT IMAGE FILES ONLY
const fileFilter = (req, file, cb) => {

    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed!"));
    }
};

// CONFIGURE MULTER
const upload = multer({

    storage: storage,

    fileFilter: fileFilter,

    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

export default upload;