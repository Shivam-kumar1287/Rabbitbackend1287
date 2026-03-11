import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";

import { handleUpload } from "../controllers/uploadController.js";

const router = express.Router();

const uploadsDir = path.resolve("uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path
      .basename(file.originalname, ext)
      .replace(/[^a-z0-9_-]/gi, "_")
      .slice(0, 80);
    cb(null, `${Date.now()}_${safeBase}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  const ok = ext === ".csv" || ext === ".xlsx";
  if (!ok) return cb(new Error("Only .csv or .xlsx files are allowed."));
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 8 * 1024 * 1024 },
});

router.post("/", upload.single("file"), handleUpload);

export default router;
