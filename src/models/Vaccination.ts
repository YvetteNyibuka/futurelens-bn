import mongoose, { Document, Schema } from "mongoose";

export interface IVaccination extends Document {
  vaccineName: string;
  vaccineCode?: string;
  diseaseTargeted: string[];
  campaign: {
    name: string;
    type: "routine" | "mass_campaign" | "outbreak_response" | "supplementary";
    startDate: Date;
    endDate?: Date;
  };
  location: {
    level:
      | "national"
      | "provincial"
      | "district"
      | "sector"
      | "health_facility";
    province?: string;
    district?: string;
    sector?: string;
    healthFacility?: mongoose.Types.ObjectId;
  };
  targetPopulation: {
    ageGroup: string;
    totalTarget: number;
    maleTarget?: number;
    femaleTarget?: number;
  };
  coverage: {
    totalVaccinated: number;
    maleVaccinated: number;
    femaleVaccinated: number;
    coverageRate: number;
    dropoutRate?: number;
  };
  logistics: {
    dosesPlanned: number;
    dosesReceived: number;
    dosesAdministered: number;
    dosesWasted?: number;
    wasteRate?: number;
  };
  adverseEvents: {
    reported: number;
    serious: number;
    investigated: number;
  };
  dataSource: string;
  reportingPeriod: {
    year: number;
    quarter?: number;
    month?: number;
    week?: number;
  };
  dataQuality: "verified" | "unverified" | "estimated";
  lastUpdated: Date;
}

const VaccinationSchema: Schema = new Schema(
  {
    vaccineName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    vaccineCode: {
      type: String,
      trim: true,
      uppercase: true,
    },
    diseaseTargeted: [
      {
        type: String,
        required: true,
        trim: true,
      },
    ],
    campaign: {
      name: {
        type: String,
        required: true,
        trim: true,
      },
      type: {
        type: String,
        required: true,
        enum: [
          "routine",
          "mass_campaign",
          "outbreak_response",
          "supplementary",
        ],
        index: true,
      },
      startDate: {
        type: Date,
        required: true,
        index: true,
      },
      endDate: Date,
    },
    location: {
      level: {
        type: String,
        required: true,
        enum: [
          "national",
          "provincial",
          "district",
          "sector",
          "health_facility",
        ],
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
      healthFacility: {
        type: Schema.Types.ObjectId,
        ref: "HealthFacility",
      },
    },
    targetPopulation: {
      ageGroup: {
        type: String,
        required: true,
        trim: true,
      },
      totalTarget: {
        type: Number,
        required: true,
        min: 0,
      },
      maleTarget: {
        type: Number,
        min: 0,
      },
      femaleTarget: {
        type: Number,
        min: 0,
      },
    },
    coverage: {
      totalVaccinated: {
        type: Number,
        required: true,
        min: 0,
      },
      maleVaccinated: {
        type: Number,
        required: true,
        min: 0,
      },
      femaleVaccinated: {
        type: Number,
        required: true,
        min: 0,
      },
      coverageRate: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
      },
      dropoutRate: {
        type: Number,
        min: 0,
        max: 100,
      },
    },
    logistics: {
      dosesPlanned: {
        type: Number,
        required: true,
        min: 0,
      },
      dosesReceived: {
        type: Number,
        required: true,
        min: 0,
      },
      dosesAdministered: {
        type: Number,
        required: true,
        min: 0,
      },
      dosesWasted: {
        type: Number,
        min: 0,
        default: 0,
      },
      wasteRate: {
        type: Number,
        min: 0,
        max: 100,
      },
    },
    adverseEvents: {
      reported: {
        type: Number,
        min: 0,
        default: 0,
      },
      serious: {
        type: Number,
        min: 0,
        default: 0,
      },
      investigated: {
        type: Number,
        min: 0,
        default: 0,
      },
    },
    dataSource: {
      type: String,
      required: true,
      trim: true,
    },
    reportingPeriod: {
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
      week: {
        type: Number,
        min: 1,
        max: 53,
      },
    },
    dataQuality: {
      type: String,
      enum: ["verified", "unverified", "estimated"],
      default: "unverified",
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
VaccinationSchema.index({ vaccineName: 1, "reportingPeriod.year": -1 });
VaccinationSchema.index({
  "location.province": 1,
  "location.district": 1,
  "reportingPeriod.year": -1,
});
VaccinationSchema.index({ "campaign.type": 1, "campaign.startDate": -1 });
VaccinationSchema.index({ diseaseTargeted: 1, "reportingPeriod.year": -1 });

export default mongoose.model<IVaccination>("Vaccination", VaccinationSchema);
