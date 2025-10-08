import mongoose, { Document, Schema } from "mongoose";

export interface IDemographics extends Document {
  location: {
    level: "national" | "provincial" | "district" | "sector" | "cell";
    province?: string;
    district?: string;
    sector?: string;
    cell?: string;
  };
  population: {
    total: number;
    male: number;
    female: number;
    ageDistribution: [
      {
        ageGroup: string;
        male: number;
        female: number;
        total: number;
      }
    ];
    urbanRural: {
      urban: number;
      rural: number;
    };
  };
  healthMetrics: {
    lifeExpectancy: {
      overall?: number;
      male?: number;
      female?: number;
    };
    infantMortalityRate?: number;
    under5MortalityRate?: number;
    maternalMortalityRate?: number;
    birthRate?: number;
    deathRate?: number;
  };
  socioEconomic: {
    literacyRate?: number;
    unemploymentRate?: number;
    povertyRate?: number;
    accessToHealthcare?: number;
    accessToCleanWater?: number;
    accessToSanitation?: number;
  };
  vulnerableGroups: {
    pregnant: number;
    lactating: number;
    under5: number;
    elderly: number;
    disabled: number;
    refugees?: number;
  };
  dataYear: number;
  dataSource: string;
  lastUpdated: Date;
}

const DemographicsSchema: Schema = new Schema(
  {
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
    population: {
      total: {
        type: Number,
        required: true,
        min: 0,
      },
      male: {
        type: Number,
        required: true,
        min: 0,
      },
      female: {
        type: Number,
        required: true,
        min: 0,
      },
      ageDistribution: [
        {
          ageGroup: {
            type: String,
            required: true,
          },
          male: {
            type: Number,
            required: true,
            min: 0,
          },
          female: {
            type: Number,
            required: true,
            min: 0,
          },
          total: {
            type: Number,
            required: true,
            min: 0,
          },
        },
      ],
      urbanRural: {
        urban: {
          type: Number,
          min: 0,
          default: 0,
        },
        rural: {
          type: Number,
          min: 0,
          default: 0,
        },
      },
    },
    healthMetrics: {
      lifeExpectancy: {
        overall: {
          type: Number,
          min: 0,
          max: 120,
        },
        male: {
          type: Number,
          min: 0,
          max: 120,
        },
        female: {
          type: Number,
          min: 0,
          max: 120,
        },
      },
      infantMortalityRate: {
        type: Number,
        min: 0,
      },
      under5MortalityRate: {
        type: Number,
        min: 0,
      },
      maternalMortalityRate: {
        type: Number,
        min: 0,
      },
      birthRate: {
        type: Number,
        min: 0,
      },
      deathRate: {
        type: Number,
        min: 0,
      },
    },
    socioEconomic: {
      literacyRate: {
        type: Number,
        min: 0,
        max: 100,
      },
      unemploymentRate: {
        type: Number,
        min: 0,
        max: 100,
      },
      povertyRate: {
        type: Number,
        min: 0,
        max: 100,
      },
      accessToHealthcare: {
        type: Number,
        min: 0,
        max: 100,
      },
      accessToCleanWater: {
        type: Number,
        min: 0,
        max: 100,
      },
      accessToSanitation: {
        type: Number,
        min: 0,
        max: 100,
      },
    },
    vulnerableGroups: {
      pregnant: {
        type: Number,
        min: 0,
        default: 0,
      },
      lactating: {
        type: Number,
        min: 0,
        default: 0,
      },
      under5: {
        type: Number,
        min: 0,
        default: 0,
      },
      elderly: {
        type: Number,
        min: 0,
        default: 0,
      },
      disabled: {
        type: Number,
        min: 0,
        default: 0,
      },
      refugees: {
        type: Number,
        min: 0,
        default: 0,
      },
    },
    dataYear: {
      type: Number,
      required: true,
      min: 1990,
      max: new Date().getFullYear(),
      index: true,
    },
    dataSource: {
      type: String,
      required: true,
      trim: true,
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
DemographicsSchema.index({ "location.level": 1, dataYear: -1 });
DemographicsSchema.index({
  "location.province": 1,
  "location.district": 1,
  dataYear: -1,
});

export default mongoose.model<IDemographics>(
  "Demographics",
  DemographicsSchema
);
