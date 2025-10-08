import { Router } from "express";
import analyticsController from "../controllers/analyticsController";

const router = Router();

// Analytics routes
router.get("/dashboard", analyticsController.getDashboardData);
router.get("/facility-coverage", analyticsController.getFacilityCoverage);
router.get("/outbreak-risk", analyticsController.getOutbreakRisk);
router.get("/health-trends", analyticsController.getHealthTrends);
router.get("/health-score", analyticsController.getHealthScore);
router.get("/early-warnings", analyticsController.getEarlyWarningAlerts);
router.get(
  "/geographical-insights",
  analyticsController.getGeographicalInsights
);
router.get("/data-quality", analyticsController.getDataQualityReport);

export default router;
