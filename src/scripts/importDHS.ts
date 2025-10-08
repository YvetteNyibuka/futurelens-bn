import mongoose from "mongoose";
import dotenv from "dotenv";
import DHSDataImporter from "../utils/dhsImporter";

dotenv.config();

async function importDHSData() {
  try {
    // Connect to MongoDB
    const mongoURI =
      process.env.MONGODB_URI || "mongodb://localhost:27017/futurelens-health";
    await mongoose.connect(mongoURI);
    console.log("📦 Connected to MongoDB");

    console.log("🇷🇼 Starting Rwanda DHS 2000 data import...");
    console.log("📂 Processing CSV files from NISR dataset...");

    const dhsImporter = new DHSDataImporter();
    const results = await dhsImporter.importAllDHSData();

    console.log("\n📊 Import Results:");
    console.log(
      `   • Demographics: ${
        (results as any).demographics.length
      } provincial records`
    );
    console.log(
      `   • Child Health: ${
        (results as any).childHealth.length
      } health indicators`
    );
    console.log(
      `   • Maternal Health: ${
        (results as any).maternalHealth.length
      } health indicators`
    );

    console.log(
      "\n✅ Real NISR data successfully imported into health analytics platform!"
    );

    // Close connection
    await mongoose.disconnect();
    console.log("📦 Disconnected from MongoDB");
  } catch (error) {
    console.error("❌ DHS import failed:", error);
    console.error(
      "\n💡 Make sure the DHS CSV files are in: Datasets/Demographic and Health Survey 2000_CSV/"
    );
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  importDHSData();
}

export default importDHSData;
