const multer = require("multer");
const path = require("path");
const sharp = require("sharp");

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, "../public/images"));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, file.fieldname + "-" + uniqueSuffix + '.jpeg');
    },
});

const multerFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image")) {
        cb(null, true);
    } else {
        cb(new Error("Not an image! Please upload only images."), false);
    }
};

const uploadPhoto = multer({
    storage: storage,
    fileFilter: multerFilter,
    limits: { fileSize: 1024 * 1024 * 2 }, // Limit file size to 5MB
});

const productImageResize = async (req, res, next) => {
    if(!req.files) return next();

    await Promise.all(
        req.files.map(async (file) => {
            const filePath = path.join(__dirname, "../public/images/products", file.filename);
            await sharp(filePath)
                .resize(400, 400)
                .toFormat("jpeg")
                .jpeg({ quality: 90 })
                .toFile(filePath);
        })
    ); 
    next();
}

const blogImageResize = async (req, res, next) => {
    if(!req.files) return next();

    await Promise.all(
        req.files.map(async (file) => {
            const filePath = path.join(__dirname, "../public/images/blogs", file.filename);
            await sharp(filePath)
                .resize(400, 400)
                .toFormat("jpeg")
                .jpeg({ quality: 90 })
                .toFile(filePath);
        })
    ); 
    next();
}

// const upload = multer({ storage: storage });
module.exports = { uploadPhoto, productImageResize, blogImageResize };