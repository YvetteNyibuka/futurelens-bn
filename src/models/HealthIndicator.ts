import mongoose, { Document, Schema } from "mongoose";

export interface IHealthIndicator extends Document {
  indicatorName: string;
  category:
    | "maternal_health"
    | "child_health"
    | "infectious_diseases"
    | "non_communicable_diseases"
    | "nutrition"
    | "mental_health"
    | "reproductive_health";
  value: number;
  unit: string;
  location: {
    level: "national" | "provincial" | "district" | "sector" | "cell";
    province?: string;
    district?: string;
    sector?: string;
    cell?: string;
  };
  timeframe: {
    year: number;
    quarter?: number;
    month?: number;
  };
  source: string;
  methodology?: string;
  targetValue?: number;
  trend: "improving" | "declining" | "stable" | "unknown";
  dataQuality: "high" | "medium" | "low";
  lastUpdated: Date;
}

const HealthIndicatorSchema: Schema = new Schema(
  {
    indicatorName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "maternal_health",
        "child_health",
        "infectious_diseases",
        "non_communicable_diseases",
        "nutrition",
        "mental_health",
        "reproductive_health",
      ],
      index: true,
    },
    value: {
      type: Number,
      required: true,
      min: 0,
    },
    unit: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      level: {
        type: String,
        required: true,
        enum: ["national", "provincial", "district", "sector", "cell"],
        index: true,
      },
      province: {
        type: String,
        index: true,
      },
      district: {
        type: String,
        index: true,
      },
      sector: String,
      cell: String,
    },
    timeframe: {
      year: {
        type: Number,
        required: true,
        min: 2000,
        max: new Date().getFullYear() + 1,
        index: true,
      },
      quarter: {
        type: Number,
        min: 1,
        max: 4,
      },
      month: {
        type: Number,
        min: 1,
        max: 12,
      },
    },
    source: {
      type: String,
      required: true,
      trim: true,
    },
    methodology: {
      type: String,
      trim: true,
    },
    targetValue: {
      type: Number,
      min: 0,
    },
    trend: {
      type: String,
      enum: ["improving", "declining", "stable", "unknown"],
      default: "unknown",
    },
    dataQuality: {
      type: String,
      enum: ["high", "medium", "low"],
      default: "medium",
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Create compound indexes for efficient queries
HealthIndicatorSchema.index({ category: 1, "timeframe.year": -1 });
HealthIndicatorSchema.index({
  indicatorName: 1,
  "location.level": 1,
  "timeframe.year": -1,
});
HealthIndicatorSchema.index({
  "location.province": 1,
  "location.district": 1,
  "timeframe.year": -1,
});

export default mongoose.model<IHealthIndicator>(
  "HealthIndicator",
  HealthIndicatorSchema
);
