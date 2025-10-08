import { Request, Response } from "express";
import DHSDataImporter from "../utils/dhsImporter";
import DHS2020Importer from "../utils/dhs2020Importer";

export class DataImportController {
  // Import DHS data via API
  async importDHSData(req: Request, res: Response) {
    try {
      const dhsImporter = new DHSDataImporter();

      // Start import process
      res.json({
        success: true,
        message: "DHS data import started",
        status: "processing",
        timestamp: new Date().toISOString(),
      });

      // Run import in background
      dhsImporter
        .importAllDHSData()
        .then((results) => {
          console.log("✅ DHS import completed via API:", results);
        })
        .catch((error) => {
          console.error("❌ DHS import failed via API:", error);
        });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error starting DHS data import",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Import DHS 2020 data via API
  async importDHS2020Data(req: Request, res: Response) {
    try {
      const dhs2020Importer = new DHS2020Importer();

      // Start import process
      res.json({
        success: true,
        message: "DHS 2020 data import started",
        status: "processing",
        timestamp: new Date().toISOString(),
        note: "Processing 2020 health indicators for trend analysis",
      });

      // Run import in background
      dhs2020Importer
        .importAll2020Data()
        .then((results) => {
          console.log("✅ DHS 2020 import completed via API:", results);
          // Generate summary
          return dhs2020Importer.generateImportSummary();
        })
        .then((summary) => {
          console.log("📊 2020 Import Summary:", summary);
        })
        .catch((error) => {
          console.error("❌ DHS 2020 import failed via API:", error);
        });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error starting DHS 2020 data import",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Import household data only
  async importHouseholdData(req: Request, res: Response) {
    try {
      const dhsImporter = new DHSDataImporter();
      const results = await dhsImporter.importHouseholdData();

      res.json({
        success: true,
        message: "Household data imported successfully",
        data: {
          recordsImported: (results as any[]).length,
          dataSource: "Rwanda DHS 2000 - NISR",
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error importing household data",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Import child health data only
  async importChildHealthData(req: Request, res: Response) {
    try {
      const dhsImporter = new DHSDataImporter();
      const results = await dhsImporter.importChildHealthData();

      res.json({
        success: true,
        message: "Child health data imported successfully",
        data: {
          indicatorsImported: (results as any[]).length,
          dataSource: "Rwanda DHS 2000 - NISR",
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error importing child health data",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Import maternal health data only
  async importMaternalHealthData(req: Request, res: Response) {
    try {
      const dhsImporter = new DHSDataImporter();
      const results = await dhsImporter.importMaternalHealthData();

      res.json({
        success: true,
        message: "Maternal health data imported successfully",
        data: {
          indicatorsImported: (results as any[]).length,
          dataSource: "Rwanda DHS 2000 - NISR",
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error importing maternal health data",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Get import status
  async getImportStatus(req: Request, res: Response) {
    try {
      // You could implement a job queue system here for production
      res.json({
        success: true,
        message: "Import status check",
        status: "Check server logs for import progress",
        availableDatasets: [
          "DHS 2000: Household Demographics",
          "DHS 2000: Child Health Indicators",
          "DHS 2000: Maternal Health Indicators",
          "DHS 2000: Woman Health Data",
          "DHS 2000: Male Health Data",
          "DHS 2000: Person Demographics",
          "DHS 2000: Calendar Data",
          "DHS 2020: Child Health (Vaccination Coverage)",
          "DHS 2020: Maternal Health (Antenatal Care)",
          "DHS 2020: Demographics (Living Standards)",
          "DHS 2020: Birth Records",
          "DHS 2020: Couples Data",
          "DHS 2020: Men Health Data",
        ],
        instructions: {
          "2000 Data (Baseline)": "POST /api/data-import/dhs",
          "2020 Data (Current)": "POST /api/data-import/dhs-2020",
          householdOnly: "POST /api/data-import/household",
          childHealthOnly: "POST /api/data-import/child-health",
          maternalHealthOnly: "POST /api/data-import/maternal-health",
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error checking import status",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
}

export default new DataImportController();
