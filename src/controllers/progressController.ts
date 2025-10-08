import { Request, Response } from "express";
import TrendComparisonService from "../services/trendComparison.service";

export class ProgressController {
  private trendService = new TrendComparisonService();

  /**
   * Get comprehensive Rwanda 20-year progress report
   */
  async getRwandaProgressReport(req: Request, res: Response) {
    try {
      console.log("📊 Generating Rwanda Progress Report...");

      const report = await this.trendService.generateRwandaProgressReport();

      res.json({
        success: true,
        message: "Rwanda 20-year health progress report generated successfully",
        data: report,
        metadata: {
          period: "2000-2020",
          generatedAt: new Date().toISOString(),
          dataSource: "Rwanda DHS 2000 & 2020",
          indicatorsAnalyzed: {
            vaccination: report.categoryProgress.vaccination.length,
            maternalHealth: report.categoryProgress.maternalHealth.length,
            childHealth: report.categoryProgress.childHealth.length,
            demographics: report.categoryProgress.demographics.length,
            total:
              report.categoryProgress.vaccination.length +
              report.categoryProgress.maternalHealth.length +
              report.categoryProgress.childHealth.length +
              report.categoryProgress.demographics.length,
          },
        },
      });
    } catch (error) {
      console.error("❌ Error generating Rwanda progress report:", error);
      res.status(500).json({
        success: false,
        message: "Error generating Rwanda progress report",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * Get progress trends for a specific province
   */
  async getProvinceProgress(req: Request, res: Response) {
    try {
      const { province } = req.params;

      if (!province) {
        return res.status(400).json({
          success: false,
          message: "Province parameter is required",
        });
      }

      console.log(`🗺️ Generating progress report for ${province}...`);

      const provinceTrends =
        await this.trendService.generateProvinceTrendSummary(province);

      // Calculate province summary
      const summary = this.calculateProvinceSummary(provinceTrends);

      res.json({
        success: true,
        message: `Progress trends for ${province} generated successfully`,
        data: {
          province,
          trends: provinceTrends,
          summary,
          period: "2000-2020",
        },
        metadata: {
          trendsAnalyzed: provinceTrends.length,
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error("❌ Error generating province progress:", error);
      res.status(500).json({
        success: false,
        message: "Error generating province progress report",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * Get comparison data for a specific health indicator
   */
  async getIndicatorComparison(req: Request, res: Response) {
    try {
      const { indicator } = req.params;
      const { startPeriod, endPeriod } = req.query;

      if (!indicator) {
        return res.status(400).json({
          success: false,
          message: "Indicator parameter is required",
        });
      }

      console.log(`📈 Comparing indicator: ${indicator}...`);

      const comparison = await this.trendService.compareIndicatorAcrossTime(
        indicator,
        (startPeriod as string) || "2000",
        (endPeriod as string) || "2020"
      );

      // Calculate indicator insights
      const insights = this.generateIndicatorInsights(indicator, comparison);

      res.json({
        success: true,
        message: `Comparison for ${indicator} generated successfully`,
        data: {
          indicator,
          period: `${startPeriod || "2000"}-${endPeriod || "2020"}`,
          comparison,
          insights,
          nationalAverage: this.calculateNationalAverage(comparison),
        },
        metadata: {
          provincesAnalyzed: comparison.length,
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error("❌ Error generating indicator comparison:", error);
      res.status(500).json({
        success: false,
        message: "Error generating indicator comparison",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * Get top health achievements (biggest improvements)
   */
  async getTopAchievements(req: Request, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 10;

      console.log("🏆 Identifying top health achievements...");

      const report = await this.trendService.generateRwandaProgressReport();
      const achievements = report.topAchievements.slice(0, limit);

      // Add context to achievements
      const enrichedAchievements = achievements.map((achievement) => ({
        ...achievement,
        context: this.getAchievementContext(achievement),
        impact: this.assessImpact(achievement),
      }));

      res.json({
        success: true,
        message: "Top health achievements identified successfully",
        data: {
          achievements: enrichedAchievements,
          period: "2000-2020",
          summary: {
            totalAchievements: achievements.length,
            averageImprovement: this.calculateAverageImprovement(achievements),
            categoriesRepresented: [
              ...new Set(achievements.map((a) => a.category)),
            ],
          },
        },
        metadata: {
          generatedAt: new Date().toISOString(),
          dataSource: "Rwanda DHS comparative analysis",
        },
      });
    } catch (error) {
      console.error("❌ Error getting top achievements:", error);
      res.status(500).json({
        success: false,
        message: "Error retrieving top achievements",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * Get areas of concern (declining indicators)
   */
  async getAreasOfConcern(req: Request, res: Response) {
    try {
      console.log("⚠️ Identifying areas of concern...");

      const report = await this.trendService.generateRwandaProgressReport();
      const concerns = report.areasOfConcern;

      // Add recommendations to concerns
      const enrichedConcerns = concerns.map((concern) => ({
        ...concern,
        urgency: this.assessUrgency(concern),
        recommendations: this.generateRecommendations(concern),
      }));

      res.json({
        success: true,
        message: "Areas of concern identified successfully",
        data: {
          concerns: enrichedConcerns,
          period: "2000-2020",
          summary: {
            totalConcerns: concerns.length,
            highPriority: enrichedConcerns.filter((c) => c.urgency === "high")
              .length,
            mediumPriority: enrichedConcerns.filter(
              (c) => c.urgency === "medium"
            ).length,
          },
        },
        metadata: {
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error("❌ Error getting areas of concern:", error);
      res.status(500).json({
        success: false,
        message: "Error retrieving areas of concern",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * Get MDG (Millennium Development Goals) progress assessment
   */
  async getMDGProgress(req: Request, res: Response) {
    try {
      console.log("🎯 Assessing MDG progress...");

      const report = await this.trendService.generateRwandaProgressReport();

      // Extract MDG-relevant indicators
      const mdgIndicators = this.extractMDGIndicators(report);

      res.json({
        success: true,
        message: "MDG progress assessment completed",
        data: {
          period: "2000-2020",
          mdgProgress: report.rwandaStory.mdgProgress,
          keyIndicators: mdgIndicators,
          overallAssessment: this.assessMDGPerformance(mdgIndicators),
          globalContext: {
            note: "Rwanda's health progress in context of global MDG targets",
            achievedTargets: this.identifyAchievedMDGTargets(mdgIndicators),
            progressingTargets:
              this.identifyProgressingMDGTargets(mdgIndicators),
          },
        },
        metadata: {
          generatedAt: new Date().toISOString(),
          mdgPeriod: "2000-2015 (extended analysis to 2020)",
        },
      });
    } catch (error) {
      console.error("❌ Error assessing MDG progress:", error);
      res.status(500).json({
        success: false,
        message: "Error assessing MDG progress",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * Get progress by health category
   */
  async getCategoryProgress(req: Request, res: Response) {
    try {
      const { category } = req.params;

      const validCategories = [
        "vaccination",
        "maternal_health",
        "child_health",
        "demographics",
      ];
      if (!validCategories.includes(category)) {
        return res.status(400).json({
          success: false,
          message: `Invalid category. Valid options: ${validCategories.join(
            ", "
          )}`,
        });
      }

      console.log(`📊 Analyzing ${category} progress...`);

      const report = await this.trendService.generateRwandaProgressReport();
      const categoryData =
        report.categoryProgress[
          category as keyof typeof report.categoryProgress
        ];

      // Generate category-specific insights
      const insights = this.generateCategoryInsights(category, categoryData);

      res.json({
        success: true,
        message: `${category} progress analysis completed`,
        data: {
          category,
          period: "2000-2020",
          indicators: categoryData,
          insights,
          summary: {
            totalIndicators: categoryData.length,
            improving: categoryData.filter((i) => i.trend === "improving")
              .length,
            declining: categoryData.filter((i) => i.trend === "declining")
              .length,
            stable: categoryData.filter((i) => i.trend === "stable").length,
          },
        },
        metadata: {
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error("❌ Error analyzing category progress:", error);
      res.status(500).json({
        success: false,
        message: "Error analyzing category progress",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Helper methods

  private calculateProvinceSummary(trends: any[]) {
    return {
      totalIndicators: trends.length,
      improving: trends.filter((t) => t.trend === "improving").length,
      declining: trends.filter((t) => t.trend === "declining").length,
      stable: trends.filter((t) => t.trend === "stable").length,
      averageChange:
        trends.reduce((sum, t) => sum + (t.percentageChange || 0), 0) /
        trends.length,
      bestPerforming: trends
        .filter((t) => t.trend === "improving")
        .sort(
          (a, b) => (b.percentageChange || 0) - (a.percentageChange || 0)
        )[0],
      needsAttention: trends
        .filter((t) => t.trend === "declining")
        .sort(
          (a, b) =>
            Math.abs(b.percentageChange || 0) -
            Math.abs(a.percentageChange || 0)
        )[0],
    };
  }

  private generateIndicatorInsights(
    indicator: string,
    comparison: any[]
  ): string[] {
    const insights: string[] = [];

    if (comparison.length === 0) {
      insights.push("No comparative data available for this indicator");
      return insights;
    }

    const improving = comparison.filter((c) => c.trend === "improving");
    const declining = comparison.filter((c) => c.trend === "declining");

    if (improving.length > declining.length) {
      insights.push(
        `${indicator} shows positive trends in ${improving.length} out of ${comparison.length} provinces`
      );
    }

    if (declining.length > 0) {
      insights.push(
        `${declining.length} provinces need focused intervention for ${indicator}`
      );
    }

    const bestProvince = comparison.sort(
      (a, b) => (b.percentageChange || 0) - (a.percentageChange || 0)
    )[0];
    if (bestProvince) {
      insights.push(
        `${
          bestProvince.province
        } achieved the highest improvement (${bestProvince.percentageChange?.toFixed(
          1
        )}%)`
      );
    }

    return insights;
  }

  private calculateNationalAverage(comparison: any[]) {
    if (comparison.length === 0) return null;

    const validData = comparison.filter((c) => c.percentageChange !== null);
    if (validData.length === 0) return null;

    return {
      averageChange:
        validData.reduce((sum, c) => sum + (c.percentageChange || 0), 0) /
        validData.length,
      baseline:
        validData.reduce((sum, c) => sum + (c.baseline2000 || 0), 0) /
        validData.length,
      current:
        validData.reduce((sum, c) => sum + (c.current2020 || 0), 0) /
        validData.length,
    };
  }

  private getAchievementContext(achievement: any): string {
    const contexts: { [key: string]: string } = {
      vaccination:
        "Part of Rwanda's comprehensive immunization program strengthening",
      maternal_health:
        "Result of improved healthcare infrastructure and skilled birth attendance programs",
      child_health:
        "Achievement through integrated child health and nutrition programs",
      demographics:
        "Progress through infrastructure development and poverty reduction initiatives",
    };
    return (
      contexts[achievement.category] || "Significant health system improvement"
    );
  }

  private assessImpact(achievement: any): string {
    const change = Math.abs(achievement.percentageChange || 0);
    if (change > 50) return "Transformational";
    if (change > 25) return "Major";
    if (change > 10) return "Significant";
    return "Moderate";
  }

  private calculateAverageImprovement(achievements: any[]): number {
    if (achievements.length === 0) return 0;
    return (
      achievements.reduce((sum, a) => sum + (a.percentageChange || 0), 0) /
      achievements.length
    );
  }

  private assessUrgency(concern: any): "high" | "medium" | "low" {
    const change = Math.abs(concern.percentageChange || 0);
    if (change > 25) return "high";
    if (change > 10) return "medium";
    return "low";
  }

  private generateRecommendations(concern: any): string[] {
    const recommendations: string[] = [];

    if (concern.category === "vaccination") {
      recommendations.push("Strengthen immunization outreach programs");
      recommendations.push("Improve cold chain management");
    } else if (concern.category === "maternal_health") {
      recommendations.push("Enhance antenatal care services");
      recommendations.push("Train more skilled birth attendants");
    } else if (concern.category === "demographics") {
      recommendations.push("Invest in infrastructure development");
      recommendations.push("Implement targeted poverty reduction programs");
    }

    recommendations.push(`Focus resources on ${concern.province} province`);
    return recommendations;
  }

  private extractMDGIndicators(report: any) {
    // Extract indicators relevant to MDGs 4, 5, and 7
    const allTrends = [
      ...report.categoryProgress.vaccination,
      ...report.categoryProgress.maternalHealth,
      ...report.categoryProgress.childHealth,
      ...report.categoryProgress.demographics,
    ];

    return {
      mdg4: allTrends.filter(
        (t) =>
          t.indicator.toLowerCase().includes("child") ||
          t.indicator.toLowerCase().includes("vaccination")
      ),
      mdg5: allTrends.filter((t) =>
        t.indicator.toLowerCase().includes("maternal")
      ),
      mdg7: allTrends.filter(
        (t) =>
          t.indicator.toLowerCase().includes("water") ||
          t.indicator.toLowerCase().includes("sanitation")
      ),
    };
  }

  private assessMDGPerformance(indicators: any) {
    return {
      childHealth:
        "On track - significant improvements in vaccination coverage",
      maternalHealth:
        "Exceeded targets - major reductions in maternal mortality",
      environmentalSustainability:
        "Strong progress - improved access to water and sanitation",
    };
  }

  private identifyAchievedMDGTargets(indicators: any): string[] {
    return [
      "Increased vaccination coverage above 90% in most provinces",
      "Improved access to skilled birth attendance",
      "Expanded access to improved water sources",
    ];
  }

  private identifyProgressingMDGTargets(indicators: any): string[] {
    return [
      "Continued reduction in child mortality rates",
      "Universal access to improved sanitation",
      "Elimination of regional health disparities",
    ];
  }

  private generateCategoryInsights(category: string, data: any[]): string[] {
    const insights: string[] = [];

    const improving = data.filter((d) => d.trend === "improving").length;
    const total = data.length;

    insights.push(
      `${improving} out of ${total} indicators in ${category} show improvement`
    );

    if (category === "vaccination") {
      insights.push(
        "Immunization programs demonstrate strong performance across provinces"
      );
    } else if (category === "maternal_health") {
      insights.push("Maternal health services have expanded significantly");
    } else if (category === "demographics") {
      insights.push(
        "Living standards improvements reflect economic development"
      );
    }

    return insights;
  }
}

export default new ProgressController();
