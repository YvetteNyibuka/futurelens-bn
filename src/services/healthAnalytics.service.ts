import { HealthIndicator, Demographics } from "../models";

export class HealthAnalyticsService {
  /**
   * Generate health trend analysis based on DHS data
   */
  static async generateTrendAnalysis(indicatorName: string, years: number = 5) {
    try {
      const endYear = 2020;
      const startYear = Math.max(1992, endYear - years + 1);

      const trendData = await HealthIndicator.find({
        indicatorName: new RegExp(indicatorName, "i"),
        "timeframe.year": { $gte: startYear, $lte: endYear },
      })
        .sort({ "timeframe.year": 1 })
        .lean();

      if (trendData.length === 0) {
        return {
          success: false,
          message: `No data found for indicator: ${indicatorName}`,
          years: 0,
        };
      }

      // Calculate year-over-year changes
      const trends = trendData.map((current, index) => {
        const previous = index > 0 ? trendData[index - 1] : null;
        const yearChange = previous
          ? ((current.value - previous.value) / previous.value) * 100
          : 0;

        return {
          year: current.timeframe.year,
          value: current.value,
          yearChange: Math.round(yearChange * 100) / 100,
          location: current.location,
        };
      });

      // Overall trend calculation
      const firstValue = trendData[0].value;
      const lastValue = trendData[trendData.length - 1].value;
      const overallChange = ((lastValue - firstValue) / firstValue) * 100;

      return {
        success: true,
        indicator: indicatorName,
        timespan: `${startYear}-${endYear}`,
        dataPoints: trends.length,
        trends,
        summary: {
          startValue: firstValue,
          endValue: lastValue,
          overallChange: Math.round(overallChange * 100) / 100,
          averageAnnualChange:
            Math.round((overallChange / (endYear - startYear)) * 100) / 100,
        },
      };
    } catch (error) {
      console.error("Error generating trend analysis:", error);
      throw error;
    }
  }

  /**
   * Calculate health score based on available DHS indicators
   */
  static async calculateHealthScore(province?: string, district?: string) {
    try {
      const matchQuery: any = { "timeframe.year": 2020 }; // Most recent year
      if (province) matchQuery["location.province"] = province;
      if (district) matchQuery["location.district"] = district;

      // Key health indicators for scoring
      const keyIndicators = [
        "Maternal Mortality Rate",
        "Child Mortality Rate",
        "Vaccination Coverage",
        "Birth Weight",
        "Nutritional Status",
      ];

      const indicators = await HealthIndicator.find({
        ...matchQuery,
        indicatorName: { $in: keyIndicators },
      }).lean();

      if (indicators.length === 0) {
        return {
          success: false,
          message: "No health indicators found for scoring",
          score: 0,
        };
      }

      // Simple scoring algorithm (can be enhanced)
      let totalScore = 0;
      let scoreCount = 0;

      indicators.forEach((indicator) => {
        let score = 0;

        // Higher values are better for these indicators
        if (
          indicator.indicatorName.includes("Vaccination") ||
          indicator.indicatorName.includes("Birth Weight")
        ) {
          score = Math.min(indicator.value, 100); // Cap at 100
        }
        // Lower values are better for mortality rates
        else if (indicator.indicatorName.includes("Mortality")) {
          score = Math.max(0, 100 - indicator.value); // Inverse scoring
        }
        // Custom scoring for other indicators
        else {
          score = indicator.value;
        }

        totalScore += score;
        scoreCount++;
      });

      const healthScore = scoreCount > 0 ? totalScore / scoreCount : 0;

      return {
        success: true,
        location: province
          ? district
            ? `${district}, ${province}`
            : province
          : "National",
        score: Math.round(healthScore * 100) / 100,
        maxScore: 100,
        indicatorsUsed: indicators.length,
        breakdown: indicators.map((ind) => ({
          indicator: ind.indicatorName,
          value: ind.value,
          year: ind.timeframe.year,
        })),
      };
    } catch (error) {
      console.error("Error calculating health score:", error);
      throw error;
    }
  }

  /**
   * Generate geographical insights based on DHS data
   */
  static async generateGeographicalInsights() {
    try {
      // Get all provinces from demographics data
      const provinces = [
        "Eastern Province",
        "Western Province",
        "Northern Province",
        "Southern Province",
        "Kigali City",
      ];

      const insights = await Promise.all(
        provinces.map(async (province) => {
          const [healthScore, demographics, recentIndicators] =
            await Promise.all([
              this.calculateHealthScore(province),
              Demographics.findOne({
                "location.province": province,
                "location.level": "provincial",
              }),
              HealthIndicator.find({
                "location.province": province,
                "timeframe.year": 2020,
              }).limit(5),
            ]);

          return {
            province,
            healthScore: healthScore.score || 0,
            population: demographics?.population.total || 0,
            keyIndicators: recentIndicators.length,
            trends: {
              improving: recentIndicators.filter((ind) => ind.value > 50)
                .length,
              concernsLevel: recentIndicators.filter((ind) => ind.value < 30)
                .length,
            },
          };
        })
      );

      return {
        success: true,
        totalProvinces: provinces.length,
        insights: insights.sort((a, b) => b.healthScore - a.healthScore), // Best to worst
        nationalAverage: {
          healthScore:
            insights.reduce((sum, p) => sum + p.healthScore, 0) /
            insights.length,
          population: insights.reduce((sum, p) => sum + p.population, 0),
        },
      };
    } catch (error) {
      console.error("Error generating geographical insights:", error);
      throw error;
    }
  }

  /**
   * Generate DHS-based early warning indicators
   */
  static async generateEarlyWarningAlerts() {
    try {
      const recentYear = 2020;
      const previousYear = 2019;

      // Get indicators that might indicate health concerns
      const [currentData, previousData] = await Promise.all([
        HealthIndicator.find({ "timeframe.year": recentYear }).lean(),
        HealthIndicator.find({ "timeframe.year": previousYear }).lean(),
      ]);

      const alerts: any[] = [];

      // Compare year-over-year changes for concerning trends
      for (const current of currentData) {
        const previous = previousData.find(
          (p) =>
            p.indicatorName === current.indicatorName &&
            p.location.province === current.location.province
        );

        if (previous) {
          const changePercent =
            ((current.value - previous.value) / previous.value) * 100;

          // Alert conditions
          if (
            current.indicatorName.includes("Mortality") &&
            changePercent > 10
          ) {
            alerts.push({
              type: "warning",
              indicator: current.indicatorName,
              location: current.location,
              change: Math.round(changePercent * 100) / 100,
              message: `${current.indicatorName} increased by ${Math.round(
                changePercent
              )}%`,
              priority: "high",
            });
          } else if (
            current.indicatorName.includes("Vaccination") &&
            changePercent < -10
          ) {
            alerts.push({
              type: "concern",
              indicator: current.indicatorName,
              location: current.location,
              change: Math.round(changePercent * 100) / 100,
              message: `${current.indicatorName} decreased by ${Math.abs(
                Math.round(changePercent)
              )}%`,
              priority: "medium",
            });
          }
        }
      }

      return {
        success: true,
        alertsGenerated: alerts.length,
        timestamp: new Date().toISOString(),
        alerts: alerts.slice(0, 10), // Top 10 alerts
      };
    } catch (error) {
      console.error("Error generating early warning alerts:", error);
      throw error;
    }
  }

  /**
   * Stub methods for compatibility - not using deleted models
   */
  static async calculateFacilityCoverage(province?: string, district?: string) {
    return {
      success: false,
      message: "Facility coverage analysis not available for DHS dataset",
      note: "This endpoint requires health facility data not present in DHS surveys",
    };
  }

  static async predictOutbreakRisk(province?: string, district?: string) {
    return {
      success: false,
      message: "Outbreak risk prediction not available for DHS dataset",
      note: "This endpoint requires disease outbreak data not present in DHS surveys",
    };
  }
}

export default HealthAnalyticsService;
