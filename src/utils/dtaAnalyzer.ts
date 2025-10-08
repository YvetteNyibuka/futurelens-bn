import fs from "fs";
import path from "path";

export class DTAFileAnalyzer {
  private datasetsPath = path.join(process.cwd(), "Datasets");

  /**
   * Analyze DTA files and extract basic metadata without parsing
   */
  async analyzeDTAFiles() {
    const dtaFiles = [
      {
        code: "RWBR70FL.DTA",
        name: "Birth Recode (2020)",
        type: "Birth/Child Data",
        size: "35MB",
      },
      {
        code: "RWCR70FL.DTA",
        name: "Couples Recode (2020)",
        type: "Couples Data",
        size: "8MB",
      },
      {
        code: "RWHR70FL.DTA",
        name: "Household Recode (2020)",
        type: "Household Data",
        size: "41MB",
      },
      {
        code: "RWIR70FL.DTA",
        name: "Individual Women Recode (2020)",
        type: "Women Health Data",
        size: "67MB",
      },
      {
        code: "RWKR70FL.DTA",
        name: "Children Recode (2020)",
        type: "Children Under 5 Data",
        size: "9MB",
      },
      {
        code: "RWMR70FL.DTA",
        name: "Men Recode (2020)",
        type: "Men Health Data",
        size: "5MB",
      },
      {
        code: "RWPR70FL.DTA",
        name: "Person Recode (2020)",
        type: "Person-level Data",
        size: "27MB",
      },
    ];

    console.log("📊 Rwanda DHS 2020 (DHS-7) Dataset Analysis:");
    console.log("================================================");

    const analysis = dtaFiles.map((file) => {
      const filePath = path.join(this.datasetsPath, file.code);
      const exists = fs.existsSync(filePath);
      const stats = exists ? fs.statSync(filePath) : null;

      return {
        ...file,
        exists,
        actualSize: stats ? this.formatBytes(stats.size) : "N/A",
        lastModified: stats ? stats.mtime.toISOString().split("T")[0] : "N/A",
        potentialIndicators: this.getPotentialIndicators(file.type),
      };
    });

    analysis.forEach((file) => {
      console.log(`\n📂 ${file.name}`);
      console.log(`   • File: ${file.code}`);
      console.log(`   • Size: ${file.actualSize}`);
      console.log(`   • Type: ${file.type}`);
      console.log(`   • Modified: ${file.lastModified}`);
      console.log(
        `   • Status: ${file.exists ? "✅ Available" : "❌ Missing"}`
      );
      console.log(
        `   • Potential Indicators: ${file.potentialIndicators.join(", ")}`
      );
    });

    return analysis;
  }

  /**
   * Get potential health indicators from each DTA file type
   */
  private getPotentialIndicators(fileType: string): string[] {
    const indicatorMap: { [key: string]: string[] } = {
      "Birth/Child Data": [
        "Birth Spacing",
        "Child Mortality Trends",
        "Birth Weight Distribution",
        "Delivery Complications",
        "Prenatal Care Quality",
      ],
      "Couples Data": [
        "Family Planning",
        "Contraceptive Use",
        "Fertility Preferences",
        "Spousal Communication",
        "Reproductive Health Access",
      ],
      "Household Data": [
        "Living Conditions 2020",
        "Sanitation Access",
        "Wealth Index",
        "Food Security",
        "Housing Quality",
      ],
      "Women Health Data": [
        "Maternal Mortality 2020",
        "Antenatal Care Coverage",
        "Skilled Birth Attendance",
        "Reproductive Health",
        "Women Empowerment",
      ],
      "Children Under 5 Data": [
        "Vaccination Coverage 2020",
        "Nutritional Status",
        "Child Health Service Use",
        "Growth Monitoring",
        "Disease Prevalence",
      ],
      "Men Health Data": [
        "Male Health Indicators",
        "HIV Knowledge/Testing",
        "Health Seeking Behavior",
        "Family Planning Involvement",
        "Lifestyle Factors",
      ],
      "Person-level Data": [
        "Demographics 2020",
        "Education Levels",
        "Employment Status",
        "Health Insurance",
        "Migration Patterns",
      ],
    };

    return indicatorMap[fileType] || ["General Health Indicators"];
  }

  /**
   * Compare 2000 vs 2020 potential analysis
   */
  async compareDatasetEvolution() {
    console.log("\n🔍 2000 vs 2020 Health Data Evolution Analysis:");
    console.log("==================================================");

    const comparisons = [
      {
        indicator: "Child Vaccination Coverage",
        baseline2000: "Available in Child.csv",
        enhanced2020: "Enhanced in RWKR70FL.DTA + RWIR70FL.DTA",
        improvement: "20-year vaccination program progress tracking",
      },
      {
        indicator: "Maternal Health",
        baseline2000: "Basic indicators in Woman.csv",
        enhanced2020: "Comprehensive in RWIR70FL.DTA + RWBR70FL.DTA",
        improvement: "Maternal mortality reduction progress (MDG tracking)",
      },
      {
        indicator: "Household Living Standards",
        baseline2000: "Basic water/sanitation in Household.csv",
        enhanced2020: "Wealth index, infrastructure in RWHR70FL.DTA",
        improvement: "Poverty reduction and development progress",
      },
      {
        indicator: "Reproductive Health",
        baseline2000: "Family planning in Woman.csv",
        enhanced2020: "Couples perspective in RWCR70FL.DTA",
        improvement: "Gender equality and reproductive rights",
      },
    ];

    comparisons.forEach((comp) => {
      console.log(`\n📈 ${comp.indicator}:`);
      console.log(`   2000 Baseline: ${comp.baseline2000}`);
      console.log(`   2020 Enhanced: ${comp.enhanced2020}`);
      console.log(`   💡 Analysis Value: ${comp.improvement}`);
    });

    return comparisons;
  }

  /**
   * Generate 2020 data integration plan
   */
  async generate2020IntegrationPlan() {
    console.log("\n🚀 DTA 2020 Integration Strategy:");
    console.log("=================================");

    const plan = {
      phase1: {
        title: "Quick Wins (Immediate)",
        actions: [
          "Convert DTA to CSV using R/Python scripts",
          "Focus on RWIR70FL.DTA (Women) for maternal health 2020",
          "Process RWKR70FL.DTA (Children) for vaccination trends",
          "Extract key indicators for trend analysis",
        ],
      },
      phase2: {
        title: "Comprehensive Analysis (Advanced)",
        actions: [
          "Implement proper DTA reader with native dependencies",
          "Process all 7 DTA files for complete 2020 picture",
          "Create 2000 vs 2020 comparison dashboards",
          "Generate 20-year health progress reports",
        ],
      },
      phase3: {
        title: "Production Features (Future)",
        actions: [
          "Automated DTA processing pipeline",
          "Real-time data updates from NISR",
          "Predictive modeling based on 20-year trends",
          "Policy impact assessment tools",
        ],
      },
    };

    Object.values(plan).forEach((phase) => {
      console.log(`\n📋 ${phase.title}:`);
      phase.actions.forEach((action, i) => {
        console.log(`   ${i + 1}. ${action}`);
      });
    });

    return plan;
  }

  /**
   * Format bytes to human readable
   */
  private formatBytes(bytes: number): string {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }

  /**
   * Run complete analysis
   */
  async runCompleteAnalysis() {
    console.log("🇷🇼 NISR Dataset Complete Analysis");
    console.log("===================================\n");

    await this.analyzeDTAFiles();
    await this.compareDatasetEvolution();
    await this.generate2020IntegrationPlan();

    console.log("\n🎯 RECOMMENDATION:");
    console.log("==================");
    console.log("✅ KEEP ALL DATASETS - Different purposes:");
    console.log("   • CSV (2000): Working baseline for demo");
    console.log("   • DTA (2020): Advanced analysis for competitive advantage");
    console.log("   • SAV/SPSS: Reference and backup");
    console.log("\n🏆 Your platform can show 20-year health progress!");
  }
}

export default DTAFileAnalyzer;
