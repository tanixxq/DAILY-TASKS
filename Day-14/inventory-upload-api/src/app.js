const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");

const app = express();

const STORAGE_DIR =
  process.env.UPLOAD_DIR || path.join(__dirname, "../storage/invoices");

const TOKEN = process.env.INVENTORY_MANAGER_TOKEN;
const MAX_SIZE = 5 * 1024 * 1024;

fs.mkdirSync(STORAGE_DIR, { recursive: true });

// Demo authentication: use a server-side secret, never a client-supplied role.
function requireInventoryManager(req, res, next) {
  if (!TOKEN) {
    return res.status(503).json({ message: "Authentication is not configured" });
  }

  if (req.headers.authorization !== `Bearer ${TOKEN}`) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  next();
}

const allowedTypes = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg"
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, STORAGE_DIR),
  filename: (req, file, cb) => cb(null, `${randomUUID()}.upload`)
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!allowedTypes[file.mimetype]) {
      return cb(new Error("Only PDF, PNG and JPEG files are allowed"));
    }
    cb(null, true);
  }
});

const invoices = new Map();

function hasValidSignature(filePath, mimeType) {
  const buffer = fs.readFileSync(filePath);

  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 5).toString() === "%PDF-";
  }

  if (mimeType === "image/png") {
    return buffer.subarray(0, 8).equals(
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    );
  }

  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 &&
      buffer[2] === 0xff;
  }

  return false;
}

app.post(
  "/api/invoices",
  requireInventoryManager,
  upload.single("invoice"),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "Invoice file is required" });
      }

      if (!hasValidSignature(req.file.path, req.file.mimetype)) {
        await fs.promises.unlink(req.file.path);
        return res.status(400).json({ message: "File content does not match its type" });
      }

      const id = randomUUID();

      invoices.set(id, {
        path: req.file.path,
        originalName: path.basename(req.file.originalname),
        mimeType: req.file.mimetype
      });

      res.status(201).json({
        message: "Invoice uploaded successfully",
        invoiceId: id
      });
    } catch (error) {
      next(error);
    }
  }
);

// Only an authenticated inventory manager can retrieve an invoice.
app.get("/api/invoices/:id", requireInventoryManager, (req, res) => {
  const invoice = invoices.get(req.params.id);

  if (!invoice || !fs.existsSync(invoice.path)) {
    return res.status(404).json({ message: "Invoice not found" });
  }

  res.download(invoice.path, invoice.originalName);
});

// Handle upload and storage errors without exposing internal details.
app.use(async (err, req, res, next) => {
  if (req.file?.path && fs.existsSync(req.file.path)) {
    await fs.promises.unlink(req.file.path).catch(() => {});
  }

  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "File exceeds the 5 MB limit" });
  }

  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: "Invalid upload" });
  }

  if (err.message === "Only PDF, PNG and JPEG files are allowed") {
    return res.status(400).json({ message: err.message });
  }

  console.error("Upload error:", err.message);
  res.status(500).json({ message: "Upload failed due to a server error" });
});

module.exports = app;