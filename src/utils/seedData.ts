import mongoose from "mongoose";
import { HealthIndicator, Demographics } from "../models";

// Sample health facilities data for Rwanda
const sampleHealthFacilities = [
  {
    name: "Kigali University Teaching Hospital",
    type: "referral_hospital",
    level: "national",
    location: {
      province: "Kigali City",
      district: "Nyarugenge",
      sector: "Nyarugenge",
      cell: "Gitega",
      coordinates: {
        latitude: -1.9441,
        longitude: 30.0619,
      },
    },
    services: [
      "Emergency Care",
      "Surgery",
      "Cardiology",
      "Oncology",
      "Pediatrics",
    ],
    capacity: {
      beds: 500,
      staff: 800,
      departments: [
        "Emergency",
        "Surgery",
        "Internal Medicine",
        "Pediatrics",
        "Cardiology",
      ],
    },
    contact: {
      phone: "+250788123456",
      email: "info@kuth.gov.rw",
      address: "KN 4 Ave, Kigali",
    },
    operationalStatus: "active",
    establishedYear: 1918,
  },
  {
    name: "Butare University Teaching Hospital",
    type: "referral_hospital",
    level: "provincial",
    location: {
      province: "Southern Province",
      district: "Huye",
      sector: "Ngoma",
      cell: "Matyazo",
      coordinates: {
        latitude: -2.6089,
        longitude: 29.7624,
      },
    },
    services: ["Emergency Care", "Surgery", "Internal Medicine", "Obstetrics"],
    capacity: {
      beds: 350,
      staff: 450,
      departments: ["Emergency", "Surgery", "Internal Medicine", "Obstetrics"],
    },
    contact: {
      phone: "+250788654321",
      email: "info@chub.gov.rw",
      address: "Butare, Huye District",
    },
    operationalStatus: "active",
    establishedYear: 1981,
  },
  {
    name: "Kabgayi District Hospital",
    type: "hospital",
    level: "district",
    location: {
      province: "Southern Province",
      district: "Muhanga",
      sector: "Kabacuzi",
      cell: "Kabgayi",
      coordinates: {
        latitude: -2.0469,
        longitude: 29.8403,
      },
    },
    services: ["General Medicine", "Surgery", "Maternity", "Pediatrics"],
    capacity: {
      beds: 200,
      staff: 180,
      departments: ["General Medicine", "Surgery", "Maternity", "Pediatrics"],
    },
    contact: {
      phone: "+250788789012",
      address: "Kabgayi, Muhanga District",
    },
    operationalStatus: "active",
    establishedYear: 1955,
  },
];

// Sample health indicators
const sampleHealthIndicators = [
  {
    indicatorName: "Infant Mortality Rate",
    category: "child_health",
    value: 29.1,
    unit: "per 1,000 live births",
    location: {
      level: "national",
    },
    timeframe: {
      year: 2023,
    },
    source: "NISR - Rwanda Demographic Health Survey",
    targetValue: 25,
    trend: "improving",
    dataQuality: "high",
  },
  {
    indicatorName: "Maternal Mortality Rate",
    category: "maternal_health",
    value: 248,
    unit: "per 100,000 live births",
    location: {
      level: "national",
    },
    timeframe: {
      year: 2023,
    },
    source: "NISR - Rwanda Demographic Health Survey",
    targetValue: 200,
    trend: "improving",
    dataQuality: "high",
  },
  {
    indicatorName: "Malnutrition Prevalence",
    category: "nutrition",
    value: 33.1,
    unit: "percentage",
    location: {
      level: "national",
    },
    timeframe: {
      year: 2023,
    },
    source: "NISR - Comprehensive Food Security Survey",
    targetValue: 25,
    trend: "declining",
    dataQuality: "medium",
  },
  {
    indicatorName: "HIV Prevalence",
    category: "infectious_diseases",
    value: 2.9,
    unit: "percentage",
    location: {
      level: "national",
    },
    timeframe: {
      year: 2023,
    },
    source: "Rwanda Biomedical Center",
    targetValue: 2.5,
    trend: "stable",
    dataQuality: "high",
  },
];

// Sample disease outbreaks
const sampleDiseaseOutbreaks = [
  {
    diseaseName: "Cholera",
    diseaseCode: "A00",
    category: "water_borne",
    severity: "medium",
    status: "contained",
    location: {
      province: "Eastern Province",
      district: "Nyagatare",
      sector: "Karangazi",
      coordinates: {
        latitude: -1.2921,
        longitude: 30.1956,
      },
    },
    epidemiology: {
      confirmedCases: 45,
      suspectedCases: 12,
      deaths: 2,
      recovered: 40,
      attackRate: 2.1,
      casesFatalityRate: 4.4,
    },
    demographics: {
      ageGroups: [
        { range: "0-5 years", cases: 15 },
        { range: "6-18 years", cases: 12 },
        { range: "19-65 years", cases: 20 },
      ],
      genderDistribution: {
        male: 28,
        female: 17,
      },
    },
    timeline: {
      firstReportedDate: new Date("2023-08-15"),
      declarationDate: new Date("2023-08-16"),
      containmentDate: new Date("2023-09-01"),
    },
    response: {
      interventions: ["Water treatment", "Health education", "Case management"],
      resourcesDeployed: [
        "Mobile clinic",
        "Water purification tablets",
        "ORS supplies",
      ],
      partnersInvolved: ["WHO", "UNICEF", "Red Cross Rwanda"],
    },
    riskLevel: "medium",
    reportedBy: "Nyagatare District Hospital",
    verified: true,
  },
  {
    diseaseName: "Malaria",
    category: "vector_borne",
    severity: "high",
    status: "confirmed",
    location: {
      province: "Eastern Province",
      district: "Gatsibo",
      sector: "Murambi",
      coordinates: {
        latitude: -1.6667,
        longitude: 30.4167,
      },
    },
    epidemiology: {
      confirmedCases: 234,
      suspectedCases: 67,
      deaths: 8,
      recovered: 198,
      attackRate: 5.2,
      casesFatalityRate: 3.4,
    },
    demographics: {
      ageGroups: [
        { range: "0-5 years", cases: 89 },
        { range: "6-18 years", cases: 78 },
        { range: "19-65 years", cases: 67 },
      ],
      genderDistribution: {
        male: 156,
        female: 78,
      },
    },
    timeline: {
      firstReportedDate: new Date("2023-10-01"),
    },
    response: {
      interventions: [
        "Indoor residual spraying",
        "Bed net distribution",
        "Case treatment",
      ],
      resourcesDeployed: [
        "Rapid diagnostic tests",
        "Antimalarial drugs",
        "Bed nets",
      ],
      partnersInvolved: ["PMI", "Global Fund", "Malaria Consortium"],
    },
    riskLevel: "high",
    reportedBy: "Gatsibo District Hospital",
    verified: true,
  },
];

// Sample demographics data
const sampleDemographics = [
  {
    location: {
      level: "national",
    },
    population: {
      total: 13246394,
      male: 6491889,
      female: 6754505,
      ageDistribution: [
        { ageGroup: "0-4", male: 875423, female: 862156, total: 1737579 },
        { ageGroup: "5-9", male: 823467, female: 812234, total: 1635701 },
        { ageGroup: "10-14", male: 756892, female: 748123, total: 1505015 },
        { ageGroup: "15-19", male: 698234, female: 712456, total: 1410690 },
        { ageGroup: "20-64", male: 3012567, female: 3234789, total: 6247356 },
        { ageGroup: "65+", male: 325306, female: 384747, total: 710053 },
      ],
      urbanRural: {
        urban: 2298935,
        rural: 10947459,
      },
    },
    healthMetrics: {
      lifeExpectancy: {
        overall: 69.1,
        male: 66.7,
        female: 71.6,
      },
      infantMortalityRate: 29.1,
      under5MortalityRate: 41.0,
      maternalMortalityRate: 248,
      birthRate: 28.9,
      deathRate: 6.4,
    },
    socioEconomic: {
      literacyRate: 73.2,
      unemploymentRate: 16.9,
      povertyRate: 38.2,
      accessToHealthcare: 85.6,
      accessToCleanWater: 78.4,
      accessToSanitation: 64.8,
    },
    vulnerableGroups: {
      pregnant: 543290,
      lactating: 612456,
      under5: 1737579,
      elderly: 710053,
      disabled: 264879,
      refugees: 126045,
    },
    dataYear: 2023,
    dataSource: "NISR - Population Projections 2023",
  },
];

export async function seedHealthData() {
  try {
    console.log("🌱 Starting health data seeding...");

    // Clear existing data
    await HealthIndicator.deleteMany({});
    await Demographics.deleteMany({});

    console.log("🗑️  Cleared existing data");

    // Insert sample data
    await HealthIndicator.insertMany(sampleHealthIndicators);
    console.log(
      `✅ Inserted ${sampleHealthIndicators.length} health indicators`
    );

    await Demographics.insertMany(sampleDemographics);
    console.log(
      `✅ Inserted ${sampleDemographics.length} demographics records`
    );

    console.log("🎉 Health data seeding completed successfully!");
  } catch (error) {
    console.error("❌ Error seeding health data:", error);
    throw error;
  }
}

// Function to seed additional provincial data
export async function seedProvinceData() {
  const provinces = [
    "Northern Province",
    "Southern Province",
    "Eastern Province",
    "Western Province",
    "Kigali City",
  ];

  const districts = {
    "Northern Province": ["Rulindo", "Gakenke", "Musanze", "Burera", "Gicumbi"],
    "Southern Province": [
      "Huye",
      "Nyanza",
      "Ruhango",
      "Muhanga",
      "Kamonyi",
      "Nyamagabe",
      "Nyaruguru",
      "Gisagara",
    ],
    "Eastern Province": [
      "Rwamagana",
      "Nyagatare",
      "Gatsibo",
      "Kayonza",
      "Kirehe",
      "Ngoma",
      "Bugesera",
    ],
    "Western Province": [
      "Karongi",
      "Rutsiro",
      "Rubavu",
      "Nyabihu",
      "Ngororero",
      "Rusizi",
      "Nyamasheke",
    ],
    "Kigali City": ["Nyarugenge", "Gasabo", "Kicukiro"],
  };

  try {
    // Add provincial health indicators
    const provincialIndicators: any[] = [];
    for (const province of provinces) {
      for (const district of districts[province]) {
        provincialIndicators.push({
          indicatorName: "Health Insurance Coverage",
          category: "reproductive_health",
          value: Math.random() * 20 + 80, // 80-100%
          unit: "percentage",
          location: {
            level: "district",
            province: province,
            district: district,
          },
          timeframe: { year: 2023 },
          source: "NISR - EICV5",
          trend: "improving",
          dataQuality: "medium",
        });
      }
    }

    await HealthIndicator.insertMany(provincialIndicators);
    console.log(
      `✅ Inserted ${provincialIndicators.length} provincial health indicators`
    );
  } catch (error) {
    console.error("❌ Error seeding provincial data:", error);
    throw error;
  }
}
