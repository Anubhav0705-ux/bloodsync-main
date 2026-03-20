const multer = require("multer");
const path = require("path");
const fs = require("fs");

const getUploadDir = () => {
  const dir = path.join(__dirname, "../../", process.env.UPLOAD_DIR || "src/uploads");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, getUploadDir()),
  filename: (req, file, cb) => {
    const sanitized = file.originalname.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9._-]/g, "");
    const uniqueName = `${req.user.id}-${file.fieldname}-${Date.now()}${path.extname(sanitized)}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedMime = ["image/jpeg", "image/jpg", "image/png", "application/pdf"];
  if (allowedMime.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new multer.MulterError("LIMIT_UNEXPECTED_FILE", `${file.fieldname} — only JPG, PNG, PDF allowed`));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

module.exports = upload;
