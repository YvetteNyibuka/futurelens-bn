import { Router } from "express";
import progressController from "../controllers/progressController";

const router = Router();

// 20-Year Progress Dashboard Routes
router.get("/rwanda-report", progressController.getRwandaProgressReport);
router.get("/province/:province", progressController.getProvinceProgress);
router.get("/indicator/:indicator", progressController.getIndicatorComparison);
router.get("/achievements", progressController.getTopAchievements);
router.get("/concerns", progressController.getAreasOfConcern);
router.get("/mdg-progress", progressController.getMDGProgress);
router.get("/category/:category", progressController.getCategoryProgress);

export default router;
