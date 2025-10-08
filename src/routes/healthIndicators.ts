import { Router } from "express";
import healthIndicatorController from "../controllers/healthIndicatorController";

const router = Router();

// Health Indicators routes
router.get("/", healthIndicatorController.getAllIndicators);
router.get("/dashboard", healthIndicatorController.getDashboardSummary);
router.get("/trends", healthIndicatorController.getIndicatorTrends);
router.get("/comparison", healthIndicatorController.getIndicatorComparison);
router.get("/category", healthIndicatorController.getIndicatorsByCategory);
router.get("/:id", healthIndicatorController.getIndicatorById);
router.post("/", healthIndicatorController.createIndicator);
router.put("/:id", healthIndicatorController.updateIndicator);

export default router;
