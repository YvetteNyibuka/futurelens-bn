import { Request, Response } from "express";
import { HealthIndicator, IHealthIndicator } from "../models";

export class HealthIndicatorController {
  // Get all health indicators with filtering
  async getAllIndicators(req: Request, res: Response) {
    try {
      const {
        category,
        indicatorName,
        province,
        district,
        level,
        year,
        quarter,
        month,
        page = 1,
        limit = 10,
      } = req.query;

      const query: any = {};

      // Category and indicator filters
      if (category) query.category = category;
      if (indicatorName)
        query.indicatorName = new RegExp(indicatorName as string, "i");

      // Location filters
      if (level) query["location.level"] = level;
      if (province) query["location.province"] = province;
      if (district) query["location.district"] = district;

      // Time filters
      if (year) query["timeframe.year"] = parseInt(year as string);
      if (quarter) query["timeframe.quarter"] = parseInt(quarter as string);
      if (month) query["timeframe.month"] = parseInt(month as string);

      const indicators = await HealthIndicator.find(query)
        .limit(parseInt(limit as string) * parseInt(page as string))
        .skip((parseInt(page as string) - 1) * parseInt(limit as string))
        .sort({
          "timeframe.year": -1,
          "timeframe.quarter": -1,
          "timeframe.month": -1,
        });

      const total = await HealthIndicator.countDocuments(query);

      res.json({
        success: true,
        data: indicators,
        pagination: {
          current: parseInt(page as string),
          pages: Math.ceil(total / parseInt(limit as string)),
          total,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching health indicators",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Get indicator by ID
  async getIndicatorById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const indicator = await HealthIndicator.findById(id);

      if (!indicator) {
        return res.status(404).json({
          success: false,
          message: "Health indicator not found",
        });
      }

      res.json({
        success: true,
        data: indicator,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching health indicator",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Create new health indicator
  async createIndicator(req: Request, res: Response) {
    try {
      const indicatorData = req.body;
      const indicator = new HealthIndicator(indicatorData);
      await indicator.save();

      res.status(201).json({
        success: true,
        message: "Health indicator created successfully",
        data: indicator,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: "Error creating health indicator",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Update health indicator
  async updateIndicator(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updateData = { ...req.body, lastUpdated: new Date() };

      const indicator = await HealthIndicator.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      );

      if (!indicator) {
        return res.status(404).json({
          success: false,
          message: "Health indicator not found",
        });
      }

      res.json({
        success: true,
        message: "Health indicator updated successfully",
        data: indicator,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: "Error updating health indicator",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Get indicator trends
  async getIndicatorTrends(req: Request, res: Response) {
    try {
      const { indicatorName, province, district, startYear, endYear } =
        req.query;

      if (!indicatorName) {
        return res.status(400).json({
          success: false,
          message: "Indicator name is required",
        });
      }

      const query: any = {
        indicatorName: indicatorName,
      };

      if (province) query["location.province"] = province;
      if (district) query["location.district"] = district;

      if (startYear || endYear) {
        query["timeframe.year"] = {};
        if (startYear)
          query["timeframe.year"].$gte = parseInt(startYear as string);
        if (endYear) query["timeframe.year"].$lte = parseInt(endYear as string);
      }

      const trends = await HealthIndicator.find(query)
        .select("value timeframe location targetValue trend")
        .sort({
          "timeframe.year": 1,
          "timeframe.quarter": 1,
          "timeframe.month": 1,
        });

      res.json({
        success: true,
        data: trends,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching indicator trends",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Get indicator comparison across locations
  async getIndicatorComparison(req: Request, res: Response) {
    try {
      const { indicatorName, year, level = "district" } = req.query;

      if (!indicatorName || !year) {
        return res.status(400).json({
          success: false,
          message: "Indicator name and year are required",
        });
      }

      const query = {
        indicatorName: indicatorName,
        "timeframe.year": parseInt(year as string),
        "location.level": level,
      };

      const comparison = await HealthIndicator.find(query)
        .select("value location targetValue trend unit")
        .sort({ value: -1 });

      // Calculate statistics
      const values = comparison.map((item) => item.value);
      const statistics = {
        count: values.length,
        average: values.reduce((a, b) => a + b, 0) / values.length,
        min: Math.min(...values),
        max: Math.max(...values),
        median: values.sort((a, b) => a - b)[Math.floor(values.length / 2)],
      };

      res.json({
        success: true,
        data: {
          comparison,
          statistics,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching indicator comparison",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Get indicators by category
  async getIndicatorsByCategory(req: Request, res: Response) {
    try {
      const { category, year, province, district } = req.query;

      if (!category) {
        return res.status(400).json({
          success: false,
          message: "Category is required",
        });
      }

      const query: any = { category };

      if (year) query["timeframe.year"] = parseInt(year as string);
      if (province) query["location.province"] = province;
      if (district) query["location.district"] = district;

      const indicators = await HealthIndicator.find(query)
        .select("indicatorName value unit location timeframe targetValue trend")
        .sort({ indicatorName: 1, "timeframe.year": -1 });

      // Group by indicator name for easier processing
      const groupedIndicators = indicators.reduce((acc: any, indicator) => {
        const name = indicator.indicatorName;
        if (!acc[name]) {
          acc[name] = [];
        }
        acc[name].push(indicator);
        return acc;
      }, {});

      res.json({
        success: true,
        data: groupedIndicators,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching indicators by category",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Get dashboard summary
  async getDashboardSummary(req: Request, res: Response) {
    try {
      const { province, district, year = new Date().getFullYear() } = req.query;

      const matchQuery: any = {
        "timeframe.year": parseInt(year as string),
      };

      if (province) matchQuery["location.province"] = province;
      if (district) matchQuery["location.district"] = district;

      // Get key indicators summary
      const keyIndicators = await HealthIndicator.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: "$category",
            indicators: {
              $push: {
                name: "$indicatorName",
                value: "$value",
                unit: "$unit",
                trend: "$trend",
                targetValue: "$targetValue",
              },
            },
            averageValue: { $avg: "$value" },
          },
        },
      ]);

      // Get trend analysis
      const trendAnalysis = await HealthIndicator.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: "$trend",
            count: { $sum: 1 },
          },
        },
      ]);

      // Get latest updates
      const latestUpdates = await HealthIndicator.find(matchQuery)
        .select(
          "indicatorName value location.province location.district lastUpdated"
        )
        .sort({ lastUpdated: -1 })
        .limit(10);

      res.json({
        success: true,
        data: {
          keyIndicators,
          trendAnalysis,
          latestUpdates,
          year: parseInt(year as string),
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching dashboard summary",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
}

export default new HealthIndicatorController();
