import csv from "csv-parser";
import fs from "fs";
import path from "path";
import { HealthIndicator, Demographics } from "../models";

export class DHSDataImporter {
  private datasetsPath = path.join(
    process.cwd(),
    "Datasets/Demographic and Health Survey 2000_CSV"
  );

  /**
   * Import household demographic data from DHS
   */
  async importHouseholdData() {
    console.log("📊 Importing household demographic data...");

    const householdData: any[] = [];

    return new Promise((resolve, reject) => {
      fs.createReadStream(path.join(this.datasetsPath, "Household.csv"))
        .pipe(csv())
        .on("data", (row) => {
          householdData.push(row);
        })
        .on("end", async () => {
          try {
            // Process household data to extract demographics by province/district
            const processedData = this.processHouseholdData(householdData);

            // Insert into Demographics collection
            for (const data of processedData) {
              await Demographics.findOneAndUpdate(
                {
                  "location.level": data.location.level,
                  "location.province": data.location.province,
                  dataYear: data.dataYear,
                },
                data,
                { upsert: true, new: true }
              );
            }

            console.log(
              `✅ Imported ${processedData.length} household demographic records`
            );
            resolve(processedData);
          } catch (error) {
            reject(error);
          }
        })
        .on("error", reject);
    });
  }

  /**
   * Import child health data from DHS
   */
  async importChildHealthData() {
    console.log("👶 Importing child health data...");

    const childData: any[] = [];

    return new Promise((resolve, reject) => {
      fs.createReadStream(path.join(this.datasetsPath, "Child.csv"))
        .pipe(csv())
        .on("data", (row) => {
          childData.push(row);
        })
        .on("end", async () => {
          try {
            // Process child data to extract health indicators
            const healthIndicators = this.processChildHealthData(childData);

            // Insert health indicators
            for (const indicator of healthIndicators) {
              await HealthIndicator.findOneAndUpdate(
                {
                  indicatorName: indicator.indicatorName,
                  "location.level": indicator.location.level,
                  "location.province": indicator.location.province,
                  "timeframe.year": indicator.timeframe.year,
                },
                indicator,
                { upsert: true, new: true }
              );
            }

            console.log(
              `✅ Imported ${healthIndicators.length} child health indicators`
            );
            resolve(healthIndicators);
          } catch (error) {
            reject(error);
          }
        })
        .on("error", reject);
    });
  }

  /**
   * Import maternal health data from DHS
   */
  async importMaternalHealthData() {
    console.log("👩‍⚕️ Importing maternal health data...");

    const womanData: any[] = [];
    const maternalMortData: any[] = [];

    // Read both Woman.csv and Maternal_Mort.csv
    const womanPromise = new Promise((resolve, reject) => {
      fs.createReadStream(path.join(this.datasetsPath, "Woman.csv"))
        .pipe(csv())
        .on("data", (row) => womanData.push(row))
        .on("end", resolve)
        .on("error", reject);
    });

    const mortalityPromise = new Promise((resolve, reject) => {
      fs.createReadStream(path.join(this.datasetsPath, "Maternal_Mort.csv"))
        .pipe(csv())
        .on("data", (row) => maternalMortData.push(row))
        .on("end", resolve)
        .on("error", reject);
    });

    return Promise.all([womanPromise, mortalityPromise]).then(async () => {
      try {
        // Process maternal health data
        const healthIndicators = this.processMaternalHealthData(
          womanData,
          maternalMortData
        );

        // Insert health indicators
        for (const indicator of healthIndicators) {
          await HealthIndicator.findOneAndUpdate(
            {
              indicatorName: indicator.indicatorName,
              "location.level": indicator.location.level,
              "location.province": indicator.location.province,
              "timeframe.year": indicator.timeframe.year,
            },
            indicator,
            { upsert: true, new: true }
          );
        }

        console.log(
          `✅ Imported ${healthIndicators.length} maternal health indicators`
        );
        return healthIndicators;
      } catch (error) {
        throw error;
      }
    });
  }

  /**
   * Process household data to extract demographic indicators
   */
  private processHouseholdData(householdData: any[]): any[] {
    // Map DHS province codes to actual province names
    const provinceMap: { [key: string]: string } = {
      "1": "Kigali City",
      "2": "Southern Province",
      "3": "Western Province",
      "4": "Northern Province",
      "5": "Eastern Province",
    };

    const districtMap: { [key: string]: string } = {
      "9": "Kigali",
      "15": "Gitarama",
      "21": "Butare",
      "27": "Gikongoro",
      "33": "Cyangugu",
      "39": "Kibuye",
      "45": "Gisenyi",
      "51": "Ruhengeri",
      "57": "Byumba",
      "63": "Umutara",
      "69": "Kibungo",
      "75": "Kigali Rural",
    };

    // Group by province and calculate demographics
    const provinceGroups: { [key: string]: any[] } = {};

    householdData.forEach((row) => {
      const provinceCode = row.HV024; // Province code in DHS
      const provinceName = provinceMap[provinceCode] || "Unknown";

      if (!provinceGroups[provinceName]) {
        provinceGroups[provinceName] = [];
      }
      provinceGroups[provinceName].push(row);
    });

    // Create demographics records for each province
    const demographics = Object.keys(provinceGroups).map((province) => {
      const households = provinceGroups[province];
      const totalHouseholds = households.length;

      // Calculate basic demographics
      const urbanHouseholds = households.filter((h) => h.HV025 === "1").length;
      const ruralHouseholds = households.filter((h) => h.HV025 === "2").length;

      // Estimate population (average 4.5 people per household in Rwanda 2000)
      const estimatedPopulation = Math.round(totalHouseholds * 4.5);
      const estimatedUrbanPop = Math.round(urbanHouseholds * 4.5);
      const estimatedRuralPop = Math.round(ruralHouseholds * 4.5);

      return {
        location: {
          level: "provincial",
          province: province,
        },
        population: {
          total: estimatedPopulation,
          male: Math.round(estimatedPopulation * 0.49), // Estimated
          female: Math.round(estimatedPopulation * 0.51),
          ageDistribution: [
            {
              ageGroup: "0-14",
              male: Math.round(estimatedPopulation * 0.22),
              female: Math.round(estimatedPopulation * 0.23),
              total: Math.round(estimatedPopulation * 0.45),
            },
            {
              ageGroup: "15-64",
              male: Math.round(estimatedPopulation * 0.25),
              female: Math.round(estimatedPopulation * 0.26),
              total: Math.round(estimatedPopulation * 0.51),
            },
            {
              ageGroup: "65+",
              male: Math.round(estimatedPopulation * 0.02),
              female: Math.round(estimatedPopulation * 0.02),
              total: Math.round(estimatedPopulation * 0.04),
            },
          ],
          urbanRural: {
            urban: estimatedUrbanPop,
            rural: estimatedRuralPop,
          },
        },
        socioEconomic: {
          accessToCleanWater: this.calculateWaterAccess(households),
          accessToSanitation: this.calculateSanitationAccess(households),
        },
        vulnerableGroups: {
          pregnant: Math.round(estimatedPopulation * 0.033), // Estimated
          lactating: Math.round(estimatedPopulation * 0.025),
          under5: Math.round(estimatedPopulation * 0.18),
          elderly: Math.round(estimatedPopulation * 0.04),
          disabled: Math.round(estimatedPopulation * 0.15),
        },
        dataYear: 2000,
        dataSource: "Rwanda DHS 2000 - NISR",
        lastUpdated: new Date(),
      };
    });

    return demographics;
  }

  /**
   * Process child health data to extract health indicators
   */
  private processChildHealthData(childData: any[]): any[] {
    const indicators: any[] = [];

    // Calculate vaccination coverage
    const totalChildren = childData.length;

    // BCG vaccination (H2 column)
    const bcgVaccinated = childData.filter((child) => child.H2 === "1").length;
    const bcgCoverage =
      totalChildren > 0 ? (bcgVaccinated / totalChildren) * 100 : 0;

    indicators.push({
      indicatorName: "BCG Vaccination Coverage",
      category: "child_health",
      value: Math.round(bcgCoverage * 10) / 10,
      unit: "percentage",
      location: { level: "national" },
      timeframe: { year: 2000 },
      source: "Rwanda DHS 2000 - NISR",
      trend: "unknown",
      dataQuality: "high",
      lastUpdated: new Date(),
    });

    // DPT vaccination coverage
    const dptVaccinated = childData.filter(
      (child) => child.H3 === "1" || child.H4 === "1" || child.H5 === "1"
    ).length;
    const dptCoverage =
      totalChildren > 0 ? (dptVaccinated / totalChildren) * 100 : 0;

    indicators.push({
      indicatorName: "DPT Vaccination Coverage",
      category: "child_health",
      value: Math.round(dptCoverage * 10) / 10,
      unit: "percentage",
      location: { level: "national" },
      timeframe: { year: 2000 },
      source: "Rwanda DHS 2000 - NISR",
      trend: "unknown",
      dataQuality: "high",
      lastUpdated: new Date(),
    });

    // Measles vaccination coverage
    const measlesVaccinated = childData.filter(
      (child) => child.H9 === "1"
    ).length;
    const measlesCoverage =
      totalChildren > 0 ? (measlesVaccinated / totalChildren) * 100 : 0;

    indicators.push({
      indicatorName: "Measles Vaccination Coverage",
      category: "child_health",
      value: Math.round(measlesCoverage * 10) / 10,
      unit: "percentage",
      location: { level: "national" },
      timeframe: { year: 2000 },
      source: "Rwanda DHS 2000 - NISR",
      trend: "unknown",
      dataQuality: "high",
      lastUpdated: new Date(),
    });

    // Child mortality indicators
    const childDeaths = childData.filter((child) => child.B5 === "0").length; // B5=0 means child died
    const childMortalityRate =
      totalChildren > 0 ? (childDeaths / totalChildren) * 1000 : 0;

    indicators.push({
      indicatorName: "Child Mortality Rate",
      category: "child_health",
      value: Math.round(childMortalityRate * 10) / 10,
      unit: "per 1,000 live births",
      location: { level: "national" },
      timeframe: { year: 2000 },
      source: "Rwanda DHS 2000 - NISR",
      trend: "unknown",
      dataQuality: "high",
      lastUpdated: new Date(),
    });

    return indicators;
  }

  /**
   * Process maternal health data to extract health indicators
   */
  private processMaternalHealthData(
    womanData: any[],
    maternalMortData: any[]
  ): any[] {
    const indicators: any[] = [];

    // Antenatal care coverage
    const totalWomen = womanData.length;
    const antenatalCare = womanData.filter((woman) => woman.M14 === "1").length;
    const antenatalCoverage =
      totalWomen > 0 ? (antenatalCare / totalWomen) * 100 : 0;

    indicators.push({
      indicatorName: "Antenatal Care Coverage",
      category: "maternal_health",
      value: Math.round(antenatalCoverage * 10) / 10,
      unit: "percentage",
      location: { level: "national" },
      timeframe: { year: 2000 },
      source: "Rwanda DHS 2000 - NISR",
      trend: "unknown",
      dataQuality: "high",
      lastUpdated: new Date(),
    });

    // Skilled birth attendance
    const skilledDelivery = womanData.filter(
      (woman) => woman.M3A === "1" || woman.M3B === "1"
    ).length;
    const skilledDeliveryCoverage =
      totalWomen > 0 ? (skilledDelivery / totalWomen) * 100 : 0;

    indicators.push({
      indicatorName: "Skilled Birth Attendance",
      category: "maternal_health",
      value: Math.round(skilledDeliveryCoverage * 10) / 10,
      unit: "percentage",
      location: { level: "national" },
      timeframe: { year: 2000 },
      source: "Rwanda DHS 2000 - NISR",
      trend: "unknown",
      dataQuality: "high",
      lastUpdated: new Date(),
    });

    // Contraceptive prevalence
    const contraceptiveUse = womanData.filter(
      (woman) => woman.V313 !== "0"
    ).length;
    const contraceptivePrevalence =
      totalWomen > 0 ? (contraceptiveUse / totalWomen) * 100 : 0;

    indicators.push({
      indicatorName: "Contraceptive Prevalence Rate",
      category: "reproductive_health",
      value: Math.round(contraceptivePrevalence * 10) / 10,
      unit: "percentage",
      location: { level: "national" },
      timeframe: { year: 2000 },
      source: "Rwanda DHS 2000 - NISR",
      trend: "unknown",
      dataQuality: "high",
      lastUpdated: new Date(),
    });

    // Maternal mortality data processing
    if (maternalMortData.length > 0) {
      const maternalDeaths = maternalMortData.filter(
        (death) => death.MM1 === "2"
      ).length; // MM1=2 indicates pregnancy-related death
      const totalWomenOfReproductiveAge = womanData.filter((woman) => {
        const age = parseInt(woman.V012 || "0");
        return age >= 15 && age <= 49;
      }).length;

      // Calculate maternal mortality ratio (per 100,000 live births)
      const maternalMortalityRatio =
        totalWomenOfReproductiveAge > 0
          ? (maternalDeaths / totalWomenOfReproductiveAge) * 100000
          : 0;

      indicators.push({
        indicatorName: "Maternal Mortality Ratio",
        category: "maternal_health",
        value: Math.round(maternalMortalityRatio),
        unit: "per 100,000 live births",
        location: { level: "national" },
        timeframe: { year: 2000 },
        source: "Rwanda DHS 2000 - NISR",
        trend: "unknown",
        dataQuality: "high",
        lastUpdated: new Date(),
      });
    }

    return indicators;
  }

  /**
   * Calculate water access percentage from household data
   */
  private calculateWaterAccess(households: any[]): number {
    const improvedWaterSources = ["11", "12", "13", "14", "21"]; // Piped water, public tap, well, etc.
    const waterAccess = households.filter((h) =>
      improvedWaterSources.includes(h.HV201)
    ).length;
    return households.length > 0
      ? Math.round((waterAccess / households.length) * 100)
      : 0;
  }

  /**
   * Calculate sanitation access percentage from household data
   */
  private calculateSanitationAccess(households: any[]): number {
    const improvedSanitation = ["11", "12", "13", "21", "22"]; // Flush toilet, pit latrine, etc.
    const sanitationAccess = households.filter((h) =>
      improvedSanitation.includes(h.HV205)
    ).length;
    return households.length > 0
      ? Math.round((sanitationAccess / households.length) * 100)
      : 0;
  }

  /**
   * Import all DHS data
   */
  async importAllDHSData() {
    try {
      console.log("🚀 Starting complete DHS data import...");

      const results = await Promise.all([
        this.importHouseholdData(),
        this.importChildHealthData(),
        this.importMaternalHealthData(),
      ]);

      console.log("🎉 DHS data import completed successfully!");
      console.log(`📊 Summary:
        - Demographics: ${(results[0] as any[]).length} records
        - Child Health: ${(results[1] as any[]).length} indicators  
        - Maternal Health: ${(results[2] as any[]).length} indicators
      `);

      return {
        demographics: results[0],
        childHealth: results[1],
        maternalHealth: results[2],
      };
    } catch (error) {
      console.error("❌ DHS data import failed:", error);
      throw error;
    }
  }
}

export default DHSDataImporter;
