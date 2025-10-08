import fs from "fs";
import path from "path";

export interface DatasetInfo {
  year: string;
  folder: string;
  files: string[];
  totalSize: string;
  description: string;
  status: "ready" | "needs_conversion" | "available";
}

export class MultiYearDataAnalyzer {
  private datasetsPath = path.join(process.cwd(), "Datasets");

  /**
   * Analyze all available Rwanda DHS datasets across all years
   */
  async analyzeAllDatasets(): Promise<DatasetInfo[]> {
    console.log("🇷🇼 COMPREHENSIVE RWANDA HEALTH DATA ANALYSIS");
    console.log("===============================================");
    console.log("📊 Scanning all available DHS datasets...\n");

    const datasets: DatasetInfo[] = [];

    // Define all known datasets
    const datasetConfigs = [
      {
        year: "1992",
        folder: "Enquete Demographique et de Sante 1992_CSV",
        description: "First Rwanda DHS - Post-genocide baseline",
      },
      {
        year: "2000",
        folder: "Demographic and Health Survey 2000_CSV",
        description: "Millennium baseline - Recovery period",
      },
      {
        year: "2005",
        folder: "Demographic Health Survey 2005_CSV",
        description: "Mid-decade progress assessment",
      },
      {
        year: "2008",
        folder: "Demographic Health Survey 2008_CSV",
        description: "Pre-vision 2020 health indicators",
      },
      {
        year: "2010",
        folder: "Demographic Health Survey 2010_CSV",
        description: "MDG mid-term evaluation",
      },
      {
        year: "2014-2015",
        folder: "Demographic and Health Survey 2014-2015_CSV",
        description: "Post-MDG transition period",
      },
      {
        year: "2019-2020",
        folder: "Demographic and Health Survey 2019-2020_CSV",
        description: "Latest comprehensive health survey",
      },
    ];

    for (const config of datasetConfigs) {
      const folderPath = path.join(this.datasetsPath, config.folder);

      if (fs.existsSync(folderPath)) {
        const files = fs
          .readdirSync(folderPath)
          .filter((f) => f.endsWith(".csv"));
        const totalSize = this.calculateFolderSize(folderPath);

        datasets.push({
          year: config.year,
          folder: config.folder,
          files,
          totalSize,
          description: config.description,
          status: "ready",
        });

        console.log(`✅ ${config.year}: ${files.length} files (${totalSize})`);
        console.log(`   📁 ${config.folder}`);
        console.log(`   📋 ${config.description}`);
        console.log(`   📊 Files: ${files.join(", ")}\n`);
      } else {
        console.log(`❌ ${config.year}: Folder not found`);
        console.log(`   📁 Expected: ${config.folder}\n`);
      }
    }

    return datasets;
  }

  /**
   * Generate comprehensive dataset timeline
   */
  generateDatasetTimeline(datasets: DatasetInfo[]) {
    console.log("📅 RWANDA HEALTH DATA TIMELINE (1992-2020)");
    console.log("==========================================");

    const timeline = datasets.map((dataset) => ({
      year: dataset.year,
      description: dataset.description,
      dataPoints: dataset.files.length,
      size: dataset.totalSize,
      keyPeriod: this.getHistoricalContext(dataset.year),
    }));

    timeline.forEach((period) => {
      console.log(`\n📍 ${period.year}`);
      console.log(`   🏛️  Context: ${period.keyPeriod}`);
      console.log(`   📊 Description: ${period.description}`);
      console.log(`   📁 Data files: ${period.dataPoints}`);
      console.log(`   💾 Size: ${period.size}`);
    });

    return timeline;
  }

  /**
   * Identify trend analysis opportunities
   */
  identifyTrendOpportunities(datasets: DatasetInfo[]) {
    console.log("\n🔍 TREND ANALYSIS OPPORTUNITIES");
    console.log("================================");

    const opportunities = [
      {
        title: "28-Year Complete Journey (1992-2020)",
        description: "Full post-genocide recovery and development story",
        datasets: datasets.filter((d) =>
          [
            "1992",
            "2000",
            "2005",
            "2008",
            "2010",
            "2014-2015",
            "2019-2020",
          ].includes(d.year)
        ),
        impact: "TRANSFORMATIONAL - Unique in Africa",
      },
      {
        title: "Millennium Development Goals (2000-2015)",
        description: "MDG achievement tracking and progress",
        datasets: datasets.filter((d) =>
          ["2000", "2005", "2008", "2010", "2014-2015"].includes(d.year)
        ),
        impact: "HIGH - Policy validation",
      },
      {
        title: "Vision 2020 Impact (2000-2020)",
        description: "Rwanda Vision 2020 health targets achievement",
        datasets: datasets.filter((d) =>
          ["2000", "2010", "2019-2020"].includes(d.year)
        ),
        impact: "HIGH - National strategy assessment",
      },
      {
        title: "Recent Progress (2014-2020)",
        description: "Latest health system improvements",
        datasets: datasets.filter((d) =>
          ["2014-2015", "2019-2020"].includes(d.year)
        ),
        impact: "MEDIUM - Current status",
      },
    ];

    opportunities.forEach((opp) => {
      console.log(`\n🎯 ${opp.title}`);
      console.log(`   📊 ${opp.description}`);
      console.log(`   📅 Years: ${opp.datasets.map((d) => d.year).join(", ")}`);
      console.log(`   🏆 Impact: ${opp.impact}`);
      console.log(
        `   📈 Data points: ${opp.datasets.reduce(
          (sum, d) => sum + d.files.length,
          0
        )} files`
      );
    });

    return opportunities;
  }

  /**
   * Generate backend feature recommendations
   */
  generateBackendFeatures(datasets: DatasetInfo[]) {
    console.log("\n🚀 RECOMMENDED BACKEND FEATURES");
    console.log("================================");

    const features = [
      {
        feature: "Multi-Year Data Import API",
        endpoint: "/api/data-import/multi-year",
        description: "Import and process data from any available year",
        complexity: "Medium",
        priority: "High",
      },
      {
        feature: "28-Year Trend Analysis",
        endpoint: "/api/trends/comprehensive",
        description: "Complete health transformation analysis (1992-2020)",
        complexity: "High",
        priority: "Critical",
      },
      {
        feature: "Historical Period Comparison",
        endpoint: "/api/compare/periods",
        description:
          "Compare specific time periods (e.g., 2000-2010 vs 2010-2020)",
        complexity: "Medium",
        priority: "High",
      },
      {
        feature: "Rwanda Development Story Generator",
        endpoint: "/api/story/rwanda-journey",
        description: "Generate narrative of Rwanda's health transformation",
        complexity: "High",
        priority: "Critical",
      },
      {
        feature: "MDG Achievement Assessment",
        endpoint: "/api/mdg/assessment",
        description: "Evaluate progress against Millennium Development Goals",
        complexity: "Medium",
        priority: "High",
      },
      {
        feature: "Vision 2020 Impact Analysis",
        endpoint: "/api/vision2020/impact",
        description: "Assess Rwanda Vision 2020 health outcomes",
        complexity: "Medium",
        priority: "High",
      },
      {
        feature: "Real-time Data Dashboard",
        endpoint: "/api/dashboard/realtime",
        description: "Live health indicators with historical context",
        complexity: "High",
        priority: "Medium",
      },
      {
        feature: "Provincial Development Tracking",
        endpoint: "/api/provinces/development",
        description: "Track each province's health development over 28 years",
        complexity: "Medium",
        priority: "High",
      },
    ];

    features.forEach((feat, index) => {
      console.log(`\n${index + 1}. 🎯 ${feat.feature}`);
      console.log(`   🔗 ${feat.endpoint}`);
      console.log(`   📋 ${feat.description}`);
      console.log(`   ⚡ Complexity: ${feat.complexity}`);
      console.log(`   🚨 Priority: ${feat.priority}`);
    });

    return features;
  }

  /**
   * Calculate folder size in human readable format
   */
  private calculateFolderSize(folderPath: string): string {
    try {
      let totalSize = 0;
      const files = fs.readdirSync(folderPath);

      files.forEach((file) => {
        const filePath = path.join(folderPath, file);
        const stats = fs.statSync(filePath);
        totalSize += stats.size;
      });

      return this.formatBytes(totalSize);
    } catch (error) {
      return "Unknown";
    }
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
   * Get historical context for each year
   */
  private getHistoricalContext(year: string): string {
    const contexts: { [key: string]: string } = {
      "1992": "Pre-genocide baseline data",
      "2000": "Post-genocide recovery period",
      "2005": "Economic growth phase",
      "2008": "Pre-Vision 2020 assessment",
      "2010": "MDG mid-term evaluation",
      "2014-2015": "Post-MDG transition",
      "2019-2020": "Pre-COVID comprehensive survey",
    };
    return contexts[year] || "Health development period";
  }

  /**
   * Run complete multi-year analysis
   */
  async runCompleteAnalysis() {
    console.log("🇷🇼 RWANDA HEALTH DATA - COMPLETE ANALYSIS");
    console.log("==========================================\n");

    const datasets = await this.analyzeAllDatasets();

    console.log(
      `\n📊 SUMMARY: Found ${datasets.length} complete datasets spanning 28 years`
    );
    console.log(
      `📈 Total data points: ${datasets.reduce(
        (sum, d) => sum + d.files.length,
        0
      )} files`
    );

    const timeline = this.generateDatasetTimeline(datasets);
    const opportunities = this.identifyTrendOpportunities(datasets);
    const features = this.generateBackendFeatures(datasets);

    console.log("\n🏆 COMPETITIVE ADVANTAGES:");
    console.log("===========================");
    console.log("✅ Most comprehensive Rwanda health dataset (28 years)");
    console.log("✅ Official NISR data - Government authenticity");
    console.log("✅ Complete development story - Post-genocide transformation");
    console.log("✅ Policy impact validation - MDG and Vision 2020");
    console.log("✅ Unique analytical perspective - Multi-decade trends");

    return {
      datasets,
      timeline,
      opportunities,
      features,
      summary: {
        totalYears: datasets.length,
        yearSpan: "1992-2020",
        totalFiles: datasets.reduce((sum, d) => sum + d.files.length, 0),
        competitiveAdvantage:
          "Unique 28-year comprehensive health transformation dataset",
      },
    };
  }
}

export default MultiYearDataAnalyzer;
