import csv from "csv-parser";
import fs from "fs";
import path from "path";
import HealthIndicator from "../models/HealthIndicator";
import Vaccination from "../models/Vaccination";
import Demographics from "../models/Demographics";

export class DHS2020Importer {
  private csvPath = path.join(
    process.cwd(),
    "Datasets",
    "Demographic and Health Survey 2020_CSV"
  );

  /**
   * Import all 2020 DHS data and update records with 2020 indicators
   */
  async importAll2020Data() {
    console.log("🚀 Starting Rwanda DHS 2020 Data Import...");
    console.log("===============================================");

    const results = {
      vaccination: { processed: 0, updated: 0 },
      maternalHealth: { processed: 0, updated: 0 },
      demographics: { processed: 0, updated: 0 },
      childHealth: { processed: 0, updated: 0 },
      errors: [] as string[],
    };

    try {
      // Import in sequence for proper progress tracking
      console.log("\n📊 Processing vaccination data (Child_2020.csv)...");
      results.vaccination = await this.importVaccinationData2020();

      console.log("\n👩‍⚕️ Processing maternal health (Woman_2020.csv)...");
      results.maternalHealth = await this.importMaternalHealth2020();

      console.log("\n🏠 Processing demographics (Household_2020.csv)...");
      results.demographics = await this.importDemographics2020();

      console.log("\n👶 Processing child health indicators...");
      results.childHealth = await this.importChildHealth2020();

      console.log("\n🎯 2020 Data Import Summary:");
      console.log("============================");
      console.log(
        `✅ Vaccination records: ${results.vaccination.processed} processed, ${results.vaccination.updated} updated`
      );
      console.log(
        `✅ Maternal health: ${results.maternalHealth.processed} processed, ${results.maternalHealth.updated} updated`
      );
      console.log(
        `✅ Demographics: ${results.demographics.processed} processed, ${results.demographics.updated} updated`
      );
      console.log(
        `✅ Child health: ${results.childHealth.processed} processed, ${results.childHealth.updated} updated`
      );

      if (results.errors.length > 0) {
        console.log(`⚠️  Errors encountered: ${results.errors.length}`);
      }

      return results;
    } catch (error) {
      console.error("❌ Error importing 2020 data:", error);
      throw error;
    }
  }

  /**
   * Import vaccination coverage data from Child_2020.csv
   */
  async importVaccinationData2020() {
    const filePath = path.join(this.csvPath, "Child_2020.csv");
    const results = { processed: 0, updated: 0 };

    if (!fs.existsSync(filePath)) {
      throw new Error("Child_2020.csv not found");
    }

    return new Promise<typeof results>((resolve, reject) => {
      const vaccinations: any[] = [];

      fs.createReadStream(filePath)
        .pipe(csv())
        .on("data", (row) => {
          try {
            // Extract key vaccination indicators for 2020
            const vaccination = this.parseVaccinationRecord2020(row);
            if (vaccination) {
              vaccinations.push(vaccination);
              results.processed++;
            }
          } catch (error) {
            console.warn("⚠️ Skipping invalid vaccination row:", error);
          }
        })
        .on("end", async () => {
          try {
            // Process vaccinations by province for 2020 comparison
            const provinceStats =
              this.calculateProvinceVaccination2020(vaccinations);

            for (const [province, stats] of Object.entries(provinceStats)) {
              await this.updateVaccinationRecord2020(province, stats);
              results.updated++;
            }

            console.log(
              `📈 2020 Vaccination Import: ${results.processed} records processed, ${results.updated} provinces updated`
            );
            resolve(results);
          } catch (error) {
            reject(error);
          }
        })
        .on("error", reject);
    });
  }

  /**
   * Parse individual vaccination record from 2020 data
   */
  private parseVaccinationRecord2020(row: any) {
    // DHS 2020 vaccination variables (h-series)
    const bcg = this.parseVaccineStatus(row.h2); // BCG vaccination
    const dpt1 = this.parseVaccineStatus(row.h3); // DPT 1
    const dpt2 = this.parseVaccineStatus(row.h5); // DPT 2
    const dpt3 = this.parseVaccineStatus(row.h7); // DPT 3
    const polio1 = this.parseVaccineStatus(row.h4); // Polio 1
    const polio2 = this.parseVaccineStatus(row.h6); // Polio 2
    const polio3 = this.parseVaccineStatus(row.h8); // Polio 3
    const measles = this.parseVaccineStatus(row.h9); // Measles

    // Geographic identifiers
    const region = this.mapRegion2020(row.v024 || row.shregion);
    const province = this.mapProvince2020(row.v101 || row.shprovince);

    if (!region || !province) return null;

    return {
      region,
      province,
      bcg,
      dpt1,
      dpt2,
      dpt3,
      polio1,
      polio2,
      polio3,
      measles,
      fullyVaccinated: bcg && dpt3 && polio3 && measles,
      age: parseInt(row.hw1) || null, // Age in months
      weight: row.v005 || 1, // Sample weight
    };
  }

  /**
   * Parse vaccine status (0=not vaccinated, 1=vaccinated, 8=don't know)
   */
  private parseVaccineStatus(value: string): boolean {
    return value === "1";
  }

  /**
   * Map 2020 region codes to names
   */
  private mapRegion2020(code: string): string | null {
    const regionMap: { [key: string]: string } = {
      "1": "Northern Province",
      "2": "Southern Province",
      "3": "Eastern Province",
      "4": "Western Province",
      "5": "Kigali City",
    };
    return regionMap[code] || null;
  }

  /**
   * Map 2020 province/district codes
   */
  private mapProvince2020(code: string): string | null {
    // This would need actual 2020 district coding
    // For now, use region mapping
    return this.mapRegion2020(code);
  }

  /**
   * Calculate vaccination coverage by province for 2020
   */
  private calculateProvinceVaccination2020(vaccinations: any[]) {
    const stats: { [province: string]: any } = {};

    vaccinations.forEach((vac) => {
      if (!stats[vac.province]) {
        stats[vac.province] = {
          total: 0,
          bcg: 0,
          dpt3: 0,
          polio3: 0,
          measles: 0,
          fullyVaccinated: 0,
          weight: 0,
        };
      }

      const weight = vac.weight || 1;
      stats[vac.province].total += weight;
      stats[vac.province].weight += weight;

      if (vac.bcg) stats[vac.province].bcg += weight;
      if (vac.dpt3) stats[vac.province].dpt3 += weight;
      if (vac.polio3) stats[vac.province].polio3 += weight;
      if (vac.measles) stats[vac.province].measles += weight;
      if (vac.fullyVaccinated) stats[vac.province].fullyVaccinated += weight;
    });

    // Convert to percentages
    Object.keys(stats).forEach((province) => {
      const total = stats[province].weight || stats[province].total;
      if (total > 0) {
        stats[province].bcgCoverage = (stats[province].bcg / total) * 100;
        stats[province].dpt3Coverage = (stats[province].dpt3 / total) * 100;
        stats[province].polio3Coverage = (stats[province].polio3 / total) * 100;
        stats[province].measlesCoverage =
          (stats[province].measles / total) * 100;
        stats[province].fullCoverage =
          (stats[province].fullyVaccinated / total) * 100;
      }
    });

    return stats;
  }

  /**
   * Update vaccination record with 2020 data
   */
  private async updateVaccinationRecord2020(province: string, stats: any) {
    try {
      const updateData = {
        coverage2020: stats.fullCoverage,
        bcgCoverage2020: stats.bcgCoverage,
        dpt3Coverage2020: stats.dpt3Coverage,
        measlesCoverage2020: stats.measlesCoverage,
        lastUpdated: new Date(),
        dataSource: "DHS 2020",
      };

      await Vaccination.findOneAndUpdate(
        { province: province },
        { $set: updateData },
        { upsert: true, new: true }
      );
    } catch (error) {
      console.error(`❌ Error updating vaccination for ${province}:`, error);
      throw error;
    }
  }

  /**
   * Import maternal health indicators from Woman_2020.csv
   */
  async importMaternalHealth2020() {
    const filePath = path.join(this.csvPath, "Woman_2020.csv");
    const results = { processed: 0, updated: 0 };

    if (!fs.existsSync(filePath)) {
      throw new Error("Woman_2020.csv not found");
    }

    return new Promise<typeof results>((resolve, reject) => {
      const maternalData: any[] = [];

      fs.createReadStream(filePath)
        .pipe(csv())
        .on("data", (row) => {
          try {
            const maternal = this.parseMaternalRecord2020(row);
            if (maternal) {
              maternalData.push(maternal);
              results.processed++;
            }
          } catch (error) {
            console.warn("⚠️ Skipping invalid maternal row:", error);
          }
        })
        .on("end", async () => {
          try {
            const provinceStats = this.calculateMaternalStats2020(maternalData);

            for (const [province, stats] of Object.entries(provinceStats)) {
              await this.updateHealthIndicator2020(
                province,
                "maternal_health",
                stats
              );
              results.updated++;
            }

            resolve(results);
          } catch (error) {
            reject(error);
          }
        })
        .on("error", reject);
    });
  }

  /**
   * Parse maternal health record from 2020 data
   */
  private parseMaternalRecord2020(row: any) {
    const region = this.mapRegion2020(row.v024);
    const province = this.mapProvince2020(row.v101);

    if (!region || !province) return null;

    return {
      region,
      province,
      antenatalCare: this.parseYesNo(row.m14), // ANC visits
      skilledDelivery: this.parseYesNo(row.m3a), // Skilled attendant at delivery
      postnatalCare: this.parseYesNo(row.m62), // Postnatal care
      contraceptiveUse: this.parseYesNo(row.v312), // Current contraceptive use
      weight: row.v005 || 1,
    };
  }

  /**
   * Parse yes/no responses
   */
  private parseYesNo(value: string): boolean {
    return value === "1" || value?.toLowerCase() === "yes";
  }

  /**
   * Calculate maternal health statistics by province
   */
  private calculateMaternalStats2020(maternalData: any[]) {
    const stats: { [province: string]: any } = {};

    maternalData.forEach((record) => {
      if (!stats[record.province]) {
        stats[record.province] = {
          total: 0,
          antenatalCare: 0,
          skilledDelivery: 0,
          postnatalCare: 0,
          contraceptiveUse: 0,
          weight: 0,
        };
      }

      const weight = record.weight || 1;
      stats[record.province].total += weight;
      stats[record.province].weight += weight;

      if (record.antenatalCare) stats[record.province].antenatalCare += weight;
      if (record.skilledDelivery)
        stats[record.province].skilledDelivery += weight;
      if (record.postnatalCare) stats[record.province].postnatalCare += weight;
      if (record.contraceptiveUse)
        stats[record.province].contraceptiveUse += weight;
    });

    // Convert to percentages
    Object.keys(stats).forEach((province) => {
      const total = stats[province].weight || stats[province].total;
      if (total > 0) {
        stats[province].antenatalCare =
          (stats[province].antenatalCare / total) * 100;
        stats[province].skilledDelivery =
          (stats[province].skilledDelivery / total) * 100;
        stats[province].postnatalCare =
          (stats[province].postnatalCare / total) * 100;
        stats[province].contraceptiveUse =
          (stats[province].contraceptiveUse / total) * 100;
      }
    });

    return stats;
  }

  /**
   * Update health indicator with 2020 data
   */
  private async updateHealthIndicator2020(
    province: string,
    indicator: string,
    stats: any
  ) {
    try {
      const updateData = {
        value2020: stats,
        lastUpdated: new Date(),
        dataSource: "DHS 2020",
        trend: await this.calculateTrend(province, indicator, stats),
      };

      await HealthIndicator.findOneAndUpdate(
        { province: province, indicator: indicator },
        { $set: updateData },
        { upsert: true, new: true }
      );
    } catch (error) {
      console.error(`❌ Error updating ${indicator} for ${province}:`, error);
      throw error;
    }
  }

  /**
   * Calculate trend between 2000 and 2020
   */
  private async calculateTrend(
    province: string,
    indicator: string,
    stats2020: any
  ) {
    try {
      const existing = await HealthIndicator.findOne({ province, indicator });
      if (!existing?.value) return "new";

      // Simple trend calculation (would need more sophisticated comparison)
      const avg2020 =
        typeof stats2020 === "object" && stats2020 !== null
          ? Object.values(stats2020 as Record<string, number>).reduce(
              (a: number, b: number) => a + b,
              0
            ) / Object.keys(stats2020).length
          : Number(stats2020);

      const avg2000 =
        typeof existing.value === "object" && existing.value !== null
          ? Object.values(existing.value as Record<string, number>).reduce(
              (a: number, b: number) => a + b,
              0
            ) / Object.keys(existing.value).length
          : Number(existing.value);

      const change = ((avg2020 - avg2000) / avg2000) * 100;

      if (change > 10) return "improving";
      if (change < -10) return "declining";
      return "stable";
    } catch (error) {
      return "unknown";
    }
  }

  /**
   * Import demographics from Household_2020.csv
   */
  async importDemographics2020() {
    const filePath = path.join(this.csvPath, "Household_2020.csv");
    const results = { processed: 0, updated: 0 };

    if (!fs.existsSync(filePath)) {
      throw new Error("Household_2020.csv not found");
    }

    return new Promise<typeof results>((resolve, reject) => {
      const households: any[] = [];

      fs.createReadStream(filePath)
        .pipe(csv())
        .on("data", (row) => {
          try {
            const household = this.parseHouseholdRecord2020(row);
            if (household) {
              households.push(household);
              results.processed++;
            }
          } catch (error) {
            console.warn("⚠️ Skipping invalid household row:", error);
          }
        })
        .on("end", async () => {
          try {
            const provinceStats = this.calculateHouseholdStats2020(households);

            for (const [province, stats] of Object.entries(provinceStats)) {
              await this.updateDemographics2020(province, stats);
              results.updated++;
            }

            resolve(results);
          } catch (error) {
            reject(error);
          }
        })
        .on("error", reject);
    });
  }

  /**
   * Parse household record from 2020 data
   */
  private parseHouseholdRecord2020(row: any) {
    const region = this.mapRegion2020(row.hv024);
    const province = this.mapProvince2020(row.hv101);

    if (!region || !province) return null;

    return {
      region,
      province,
      waterSource: row.hv201, // Water source
      sanitationFacility: row.hv205, // Toilet facility
      householdSize: parseInt(row.hv009) || 0,
      wealthIndex: row.hv270, // Wealth quintile
      electricityAccess: this.parseYesNo(row.hv206),
      weight: row.hv005 || 1,
    };
  }

  /**
   * Calculate household statistics by province
   */
  private calculateHouseholdStats2020(households: any[]) {
    const stats: { [province: string]: any } = {};

    households.forEach((household) => {
      if (!stats[household.province]) {
        stats[household.province] = {
          total: 0,
          improvedWater: 0,
          improvedSanitation: 0,
          electricity: 0,
          avgHouseholdSize: 0,
          weight: 0,
        };
      }

      const weight = household.weight || 1;
      stats[household.province].total += weight;
      stats[household.province].weight += weight;
      stats[household.province].avgHouseholdSize +=
        household.householdSize * weight;

      // Improved water sources (codes vary - basic implementation)
      if (["11", "12", "13", "14", "21"].includes(household.waterSource)) {
        stats[household.province].improvedWater += weight;
      }

      // Improved sanitation (codes vary - basic implementation)
      if (
        ["11", "12", "13", "21", "22"].includes(household.sanitationFacility)
      ) {
        stats[household.province].improvedSanitation += weight;
      }

      if (household.electricityAccess) {
        stats[household.province].electricity += weight;
      }
    });

    // Convert to percentages and averages
    Object.keys(stats).forEach((province) => {
      const total = stats[province].weight || stats[province].total;
      if (total > 0) {
        stats[province].improvedWaterAccess =
          (stats[province].improvedWater / total) * 100;
        stats[province].improvedSanitationAccess =
          (stats[province].improvedSanitation / total) * 100;
        stats[province].electricityAccess =
          (stats[province].electricity / total) * 100;
        stats[province].avgHouseholdSize =
          stats[province].avgHouseholdSize / total;
      }
    });

    return stats;
  }

  /**
   * Update demographics with 2020 data
   */
  private async updateDemographics2020(province: string, stats: any) {
    try {
      const updateData = {
        improvedWaterAccess2020: stats.improvedWaterAccess,
        improvedSanitationAccess2020: stats.improvedSanitationAccess,
        electricityAccess2020: stats.electricityAccess,
        avgHouseholdSize2020: stats.avgHouseholdSize,
        lastUpdated: new Date(),
        dataSource: "DHS 2020",
      };

      await Demographics.findOneAndUpdate(
        { province: province },
        { $set: updateData },
        { upsert: true, new: true }
      );
    } catch (error) {
      console.error(`❌ Error updating demographics for ${province}:`, error);
      throw error;
    }
  }

  /**
   * Import child health indicators
   */
  async importChildHealth2020() {
    // This would process additional child health indicators
    // For now, return basic results
    return { processed: 0, updated: 0 };
  }

  /**
   * Generate 2020 import summary
   */
  async generateImportSummary() {
    console.log("\n📊 2020 DHS Data Integration Summary:");
    console.log("=====================================");

    try {
      const vaccinationCount = await Vaccination.countDocuments({
        dataSource: "DHS 2020",
      });
      const indicatorCount = await HealthIndicator.countDocuments({
        dataSource: "DHS 2020",
      });
      const demographicsCount = await Demographics.countDocuments({
        dataSource: "DHS 2020",
      });

      console.log(`✅ Vaccination records updated: ${vaccinationCount}`);
      console.log(`✅ Health indicators updated: ${indicatorCount}`);
      console.log(`✅ Demographics updated: ${demographicsCount}`);
      console.log("\n🏆 Ready for 2000 vs 2020 comparison analysis!");

      return {
        vaccination: vaccinationCount,
        indicators: indicatorCount,
        demographics: demographicsCount,
      };
    } catch (error) {
      console.error("❌ Error generating summary:", error);
      throw error;
    }
  }
}

export default DHS2020Importer;
