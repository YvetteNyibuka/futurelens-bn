import { Router } from "express";
import upload from "../services/storage.service";
import { parseExcelFile } from "../utils/excelParser";
import path from "path";
import fs from "fs";
import healthController from "../controllers/healthController";

// Health Analytics Routes
import healthIndicatorsRouter from "./healthIndicators";
import analyticsRouter from "./analytics";
import dataImportRouter from "./dataImport";
import progressRouter from "./progress";

const router = Router();

router.get("/hello", healthController.hello);

// Health Analytics API Routes
router.use("/health-indicators", healthIndicatorsRouter);
router.use("/analytics", analyticsRouter);
router.use("/data-import", dataImportRouter);
router.use("/progress", progressRouter);

// Example upload route (multipart form field name: file)
router.post(
  "/datasets/upload",
  upload.single("file"),
  async (req, res, next) => {
    try {
      if (!req.file)
        return res.status(400).json({ message: "No file uploaded" });

      const filePath = path.resolve(process.cwd(), req.file.path);
      // parse sheet to JSON
      const data = parseExcelFile(filePath);

      // sample response: columns and first 5 rows
      const columns = data.length ? Object.keys(data[0]) : [];
      const preview = data.slice(0, 5);

      // Optionally: you can delete the file after parsing if you only need data
      // fs.unlinkSync(filePath);

      res.json({
        message: "File parsed successfully",
        filename: req.file.filename,
        columns,
        preview,
        rowCount: data.length,
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
