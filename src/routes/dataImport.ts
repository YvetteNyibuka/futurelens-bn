import { Router } from "express";
import dataImportController from "../controllers/dataImportController";

const router = Router();

// Data Import routes
router.get("/status", dataImportController.getImportStatus);
router.post("/dhs", dataImportController.importDHSData);
router.post("/dhs-2020", dataImportController.importDHS2020Data);
router.post("/household", dataImportController.importHouseholdData);
router.post("/child-health", dataImportController.importChildHealthData);
router.post("/maternal-health", dataImportController.importMaternalHealthData);

export default router;
