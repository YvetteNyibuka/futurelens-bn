import { Request, Response } from "express";
import HealthAnalyticsService from "../services/healthAnalytics.service";

export class AnalyticsController {
  // Get facility coverage analysis
  async getFacilityCoverage(req: Request, res: Response) {
    try {
      const { province, district } = req.query;

      const coverage = await HealthAnalyticsService.calculateFacilityCoverage(
        province as string,
        district as string
      );

      res.json({
        success: true,
        data: coverage,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error calculating facility coverage",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Get outbreak risk prediction
  async getOutbreakRisk(req: Request, res: Response) {
    try {
      const { province, district } = req.query;

      const risk = await HealthAnalyticsService.predictOutbreakRisk(
        province as string,
        district as string
      );

      res.json({
        success: true,
        data: risk,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error predicting outbreak risk",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Get health trend analysis
  async getHealthTrends(req: Request, res: Response) {
    try {
      const { indicatorName, years } = req.query;

      if (!indicatorName) {
        return res.status(400).json({
          success: false,
          message: "Indicator name is required",
        });
      }

      const trends = await HealthAnalyticsService.generateTrendAnalysis(
        indicatorName as string,
        years ? parseInt(years as string) : undefined
      );

      res.json({
        success: true,
        data: trends,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error generating trend analysis",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Get regional health score
  async getHealthScore(req: Request, res: Response) {
    try {
      const { province, district } = req.query;

      const healthScore = await HealthAnalyticsService.calculateHealthScore(
        province as string,
        district as string
      );

      res.json({
        success: true,
        data: healthScore,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error calculating health score",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Get early warning alerts
  async getEarlyWarningAlerts(req: Request, res: Response) {
    try {
      const alerts = await HealthAnalyticsService.generateEarlyWarningAlerts();

      res.json({
        success: true,
        data: alerts,
        count: alerts.alertsGenerated,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error generating early warning alerts",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Get geographical insights
  async getGeographicalInsights(req: Request, res: Response) {
    try {
      const insights =
        await HealthAnalyticsService.generateGeographicalInsights();

      res.json({
        success: true,
        data: insights,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error generating geographical insights",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Get comprehensive dashboard data
  async getDashboardData(req: Request, res: Response) {
    try {
      const { province, district } = req.query;

      // Run multiple analytics in parallel
      const [
        healthScore,
        facilityCoverage,
        outbreakRisk,
        earlyWarnings,
        geographicalInsights,
      ] = await Promise.all([
        HealthAnalyticsService.calculateHealthScore(
          province as string,
          district as string
        ),
        HealthAnalyticsService.calculateFacilityCoverage(
          province as string,
          district as string
        ),
        HealthAnalyticsService.predictOutbreakRisk(
          province as string,
          district as string
        ),
        HealthAnalyticsService.generateEarlyWarningAlerts(),
        province || district
          ? null
          : HealthAnalyticsService.generateGeographicalInsights(),
      ]);

      res.json({
        success: true,
        data: {
          healthScore,
          facilityCoverage,
          outbreakRisk,
          earlyWarnings,
          geographicalInsights: geographicalInsights || undefined,
          generatedAt: new Date().toISOString(),
          location: {
            province: province || null,
            district: district || null,
            level: district ? "district" : province ? "province" : "national",
          },
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error generating dashboard data",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Get data quality report
  async getDataQualityReport(req: Request, res: Response) {
    try {
      const { province, district } = req.query;

      // This would analyze data completeness, consistency, etc.
      // For now, we'll provide a basic implementation

      res.json({
        success: true,
        data: {
          message: "Data quality report feature coming soon",
          location: { province, district },
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error generating data quality report",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
}

export default new AnalyticsController();
