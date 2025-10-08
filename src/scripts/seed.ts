import mongoose from "mongoose";
import dotenv from "dotenv";
import { seedHealthData, seedProvinceData } from "../utils/seedData";
import DHSDataImporter from "../utils/dhsImporter";

dotenv.config();

async function runSeeding() {
  try {
    // Connect to MongoDB
    const mongoURI =
      process.env.MONGODB_URI || "mongodb://localhost:27017/futurelens-health";
    await mongoose.connect(mongoURI);
    console.log("📦 Connected to MongoDB");

    console.log("🌱 Starting comprehensive data seeding...");

    // Option 1: Seed with sample data (fast)
    console.log("\n1️⃣ Seeding sample health data...");
    await seedHealthData();
    await seedProvinceData();

    // Option 2: Import real DHS data (slower but authentic)
    console.log("\n2️⃣ Importing real NISR DHS 2000 data...");
    try {
      const dhsImporter = new DHSDataImporter();
      await dhsImporter.importAllDHSData();
    } catch (dhsError) {
      console.warn(
        "⚠️ DHS import failed (CSV files might be large), continuing with sample data:",
        dhsError
      );
    }

    console.log("\n🎉 Comprehensive seeding completed successfully!");

    // Close connection
    await mongoose.disconnect();
    console.log("📦 Disconnected from MongoDB");
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  runSeeding();
}

export default runSeeding;
