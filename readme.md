# Rwanda Health Analytics Dashboard - Backend API

## 🏥 Overview

The Rwanda Health Analytics Dashboard is a comprehensive web application designed to provide insights into Rwanda's health system through data visualization and analysis. This backend API supports health facility mapping, disease outbreak monitoring, vaccination tracking, and health indicator analytics using NISR datasets.

## 🚀 Features

### Core Data Models

- **Health Facilities**: Hospital, health center, clinic locations with services and capacity
- **Health Indicators**: Key health metrics by location and time
- **Disease Outbreaks**: Outbreak monitoring, epidemiology, response tracking
- **Vaccination Records**: Vaccination campaigns, coverage, logistics
- **Demographics**: Population data, health metrics, socio-economic indicators

### Analytics Services

- **Facility Coverage Analysis**: Health facility accessibility per population
- **Outbreak Risk Prediction**: ML-based disease outbreak risk assessment
- **Health Trend Analysis**: Time-series analysis of health indicators
- **Health Score Calculation**: Composite health score for regions
- **Early Warning System**: Automated alerts for health emergencies
- **Geographical Insights**: Provincial/district health comparisons

## 🛠️ Technical Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **File Processing**: Excel/CSV parsing with XLSX
- **Authentication**: Ready for JWT implementation
- **Validation**: Mongoose schema validation
- **Logging**: Morgan + custom logger

## 📋 Prerequisites

- Node.js 16+ and npm
- MongoDB 5.0+
- Git

## ⚡ Quick Start

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd futurelens-bn
npm install
```

### 2. Environment Setup

Create `.env` file:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/futurelens-health
NODE_ENV=development
UPLOAD_DIR=uploads
```

### 3. Start MongoDB

```bash
# Using MongoDB Community Edition
brew services start mongodb-community
# Or using Docker
docker run -d -p 27017:27017 --name mongodb mongo:5.0
```

### 4. Seed Sample Data

```bash
npm run seed
```

### 5. Start Development Server

```bash
npm run dev
```

The API will be available at `http://localhost:5000`

## 📚 API Documentation

### Base URL

```
http://localhost:5000/api
```

### Authentication

Currently using basic API structure. JWT authentication ready to implement.

---

## 🏥 Health Facilities API

### Get All Health Facilities

```http
GET /api/health-facilities?province=Kigali City&type=hospital&page=1&limit=10
```

**Query Parameters:**

- `province` (string): Filter by province
- `district` (string): Filter by district
- `type` (string): hospital, health_center, clinic, dispensary, referral_hospital
- `level` (string): district, provincial, national, community
- `status` (string): active, inactive, under_construction
- `lat` (number): Latitude for geospatial search
- `lng` (number): Longitude for geospatial search
- `radius` (number): Search radius in meters (default: 10000)
- `page` (number): Page number (default: 1)
- `limit` (number): Results per page (default: 10)

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "name": "Kigali University Teaching Hospital",
      "type": "referral_hospital",
      "level": "national",
      "location": {
        "province": "Kigali City",
        "district": "Nyarugenge",
        "coordinates": {
          "latitude": -1.9441,
          "longitude": 30.0619
        }
      },
      "services": ["Emergency Care", "Surgery"],
      "capacity": {
        "beds": 500,
        "staff": 800
      }
    }
  ],
  "pagination": {
    "current": 1,
    "pages": 5,
    "total": 45
  }
}
```

### Get Facility Statistics

```http
GET /api/health-facilities/stats?province=Kigali City
```

### Create Health Facility

```http
POST /api/health-facilities
Content-Type: application/json

{
  "name": "New Health Center",
  "type": "health_center",
  "level": "district",
  "location": {
    "province": "Northern Province",
    "district": "Musanze",
    "sector": "Muhoza",
    "cell": "Cyuve",
    "coordinates": {
      "latitude": -1.4999,
      "longitude": 29.6357
    }
  },
  "services": ["General Medicine", "Maternity"],
  "capacity": {
    "beds": 50,
    "staff": 25
  },
  "contact": {
    "phone": "+250788123456",
    "address": "Musanze, Northern Province"
  }
}
```

---

## 🦠 Disease Outbreaks API

### Get All Outbreaks

```http
GET /api/disease-outbreaks?status=active&severity=high&province=Eastern Province
```

**Query Parameters:**

- `province`, `district` (string): Location filters
- `status` (string): suspected, confirmed, contained, resolved
- `severity` (string): low, medium, high, critical
- `category` (string): infectious, vector_borne, water_borne, food_borne, respiratory, other
- `disease` (string): Disease name search
- `startDate`, `endDate` (string): Date range filter (YYYY-MM-DD)
- `verified` (boolean): Verification status
- `page`, `limit` (number): Pagination

### Get Outbreak Statistics

```http
GET /api/disease-outbreaks/stats?province=Eastern Province&year=2023
```

### Get Active Outbreaks (Alert System)

```http
GET /api/disease-outbreaks/active?severity=high
```

### Get Outbreak Trends

```http
GET /api/disease-outbreaks/trends?period=monthly&disease=Malaria
```

### Create Disease Outbreak

```http
POST /api/disease-outbreaks
Content-Type: application/json

{
  "diseaseName": "Cholera",
  "category": "water_borne",
  "severity": "medium",
  "status": "suspected",
  "location": {
    "province": "Eastern Province",
    "district": "Nyagatare",
    "sector": "Karangazi"
  },
  "epidemiology": {
    "confirmedCases": 12,
    "suspectedCases": 8,
    "deaths": 0,
    "recovered": 5
  },
  "timeline": {
    "firstReportedDate": "2023-10-01"
  },
  "reportedBy": "Nyagatare District Hospital"
}
```

---

## 📊 Health Indicators API

### Get All Health Indicators

```http
GET /api/health-indicators?category=maternal_health&year=2023&province=Kigali City
```

**Query Parameters:**

- `category` (string): maternal_health, child_health, infectious_diseases, non_communicable_diseases, nutrition, mental_health, reproductive_health
- `indicatorName` (string): Specific indicator search
- `province`, `district` (string): Location filters
- `level` (string): national, provincial, district, sector, cell
- `year`, `quarter`, `month` (number): Time filters
- `page`, `limit` (number): Pagination

### Get Indicator Trends

```http
GET /api/health-indicators/trends?indicatorName=Infant Mortality Rate&startYear=2020&endYear=2023
```

### Get Indicator Comparison

```http
GET /api/health-indicators/comparison?indicatorName=Maternal Mortality Rate&year=2023&level=district
```

### Get Indicators by Category

```http
GET /api/health-indicators/category?category=child_health&year=2023
```

### Get Dashboard Summary

```http
GET /api/health-indicators/dashboard?province=Southern Province&year=2023
```

---

## 🔬 Analytics API

### Get Comprehensive Dashboard

```http
GET /api/analytics/dashboard?province=Northern Province
```

**Response includes:**

- Health score analysis
- Facility coverage metrics
- Outbreak risk assessment
- Early warning alerts
- Geographical insights

### Get Health Score

```http
GET /api/analytics/health-score?district=Huye
```

### Get Facility Coverage

```http
GET /api/analytics/facility-coverage?province=Western Province
```

### Get Outbreak Risk Prediction

```http
GET /api/analytics/outbreak-risk?district=Gatsibo
```

### Get Health Trends

```http
GET /api/analytics/health-trends?indicatorName=HIV Prevalence&years=5
```

### Get Early Warning Alerts

```http
GET /api/analytics/early-warnings
```

### Get Geographical Insights

```http
GET /api/analytics/geographical-insights
```

---

## 🗄️ Data Management

### Seed Sample Data

```bash
npm run seed
```

This populates the database with:

- 3 sample health facilities
- 4 national health indicators
- 2 disease outbreak records
- 1 national demographics record
- Provincial health insurance coverage data

### File Upload (Excel/CSV)

```http
POST /api/datasets/upload
Content-Type: multipart/form-data

# Upload Excel/CSV files containing health data
```

---

## 🏗️ Database Schema

### Health Facility

```typescript
interface IHealthFacility {
  name: string;
  type:
    | "hospital"
    | "health_center"
    | "clinic"
    | "dispensary"
    | "referral_hospital";
  level: "district" | "provincial" | "national" | "community";
  location: {
    province: string;
    district: string;
    sector: string;
    cell: string;
    coordinates: { latitude: number; longitude: number };
  };
  services: string[];
  capacity: { beds: number; staff: number; departments: string[] };
  operationalStatus: "active" | "inactive" | "under_construction";
}
```

### Disease Outbreak

```typescript
interface IDiseaseOutbreak {
  diseaseName: string;
  category:
    | "infectious"
    | "vector_borne"
    | "water_borne"
    | "food_borne"
    | "respiratory"
    | "other";
  severity: "low" | "medium" | "high" | "critical";
  status: "suspected" | "confirmed" | "contained" | "resolved";
  epidemiology: {
    confirmedCases: number;
    suspectedCases: number;
    deaths: number;
    recovered: number;
  };
  timeline: {
    firstReportedDate: Date;
    containmentDate?: Date;
    resolutionDate?: Date;
  };
}
```

### Health Indicator

```typescript
interface IHealthIndicator {
  indicatorName: string;
  category:
    | "maternal_health"
    | "child_health"
    | "infectious_diseases"
    | "nutrition"
    | "mental_health";
  value: number;
  unit: string;
  location: {
    level: "national" | "provincial" | "district" | "sector" | "cell";
    province?: string;
    district?: string;
  };
  timeframe: { year: number; quarter?: number; month?: number };
  trend: "improving" | "declining" | "stable" | "unknown";
}
```

---

## 🔧 Development

### Available Scripts

```bash
npm run dev          # Start development server with hot reload
npm run build        # Build TypeScript to JavaScript
npm run start        # Start production server
npm run seed         # Seed database with sample data
npm run lint         # Run ESLint
```

### Project Structure

```
src/
├── app.ts                 # Express app configuration
├── server.ts              # Server entry point
├── config/
│   └── db.ts             # MongoDB connection
├── controllers/
│   ├── healthFacilityController.ts
│   ├── diseaseOutbreakController.ts
│   ├── healthIndicatorController.ts
│   └── analyticsController.ts
├── models/
│   ├── HealthFacility.ts
│   ├── DiseaseOutbreak.ts
│   ├── HealthIndicator.ts
│   ├── Vaccination.ts
│   ├── Demographics.ts
│   └── index.ts
├── routes/
│   ├── index.ts
│   ├── healthFacilities.ts
│   ├── diseaseOutbreaks.ts
│   ├── healthIndicators.ts
│   └── analytics.ts
├── services/
│   ├── storage.service.ts
│   └── healthAnalytics.service.ts
├── utils/
│   ├── excelParser.ts
│   ├── logger.ts
│   └── seedData.ts
├── middleware/
│   ├── errorHandler.ts
│   └── requestLogger.ts
└── scripts/
    └── seed.ts
```

---

## 🚦 Testing the API

### Using cURL

```bash
# Get health facilities
curl "http://localhost:5000/api/health-facilities?province=Kigali%20City"

# Get outbreak statistics
curl "http://localhost:5000/api/disease-outbreaks/stats"

# Get analytics dashboard
curl "http://localhost:5000/api/analytics/dashboard"

# Check health status
curl "http://localhost:5000/health"
```

### Using Postman

Import the collection with base URL `http://localhost:5000/api` and test all endpoints with sample data.

---

## 🛡️ Security Features (Ready to Implement)

- **Authentication**: JWT token-based authentication
- **Authorization**: Role-based access control (Admin, Health Worker, Analyst)
- **Data Validation**: Comprehensive input validation using Mongoose schemas
- **Rate Limiting**: API rate limiting to prevent abuse
- **CORS**: Configured for secure cross-origin requests
- **Error Handling**: Centralized error handling middleware

---

## 🌍 NISR Dataset Integration

The API is designed to integrate with official NISR datasets:

### Supported Data Sources

- **Rwanda Demographic Health Survey (RDHS)**
- **Comprehensive Food Security Survey**
- **Integrated Household Living Conditions Survey (EICV)**
- **Rwanda Population and Housing Census**
- **Health Management Information System (HMIS)**
- **Epidemic Surveillance Data**

### Data Integration Features

- Excel/CSV file upload and parsing
- Automated data validation and cleaning
- Geospatial data processing
- Time-series data normalization
- Real-time data updates via API

---

## 🚀 Deployment

### Environment Variables

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://localhost:27017/futurelens-health
JWT_SECRET=your-secret-key
UPLOAD_DIR=uploads
MAX_FILE_SIZE=10MB
CORS_ORIGIN=http://localhost:3000
```

### Production Deployment

1. **Build the application**: `npm run build`
2. **Set environment variables**
3. **Start with PM2**: `pm2 start dist/server.js --name futurelens-api`
4. **Configure MongoDB Atlas** for cloud database
5. **Set up Nginx** reverse proxy
6. **Configure SSL** with Let's Encrypt

---

## 📈 Performance & Scalability

- **Database Indexing**: Optimized indexes for geospatial and time-series queries
- **Pagination**: All list endpoints support pagination
- **Caching**: Ready for Redis caching implementation
- **Compression**: Response compression enabled
- **File Upload**: Multer for efficient file handling

---

## 🤝 Contributing

1. **Fork the repository**
2. **Create feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit changes**: `git commit -m 'Add amazing feature'`
4. **Push to branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🙋‍♀️ Support

For questions or support:

- **GitHub Issues**: [Create an issue](your-repo-url/issues)
- **Email**: your-email@example.com
- **Documentation**: This README and inline code comments

---

**🏆 Built for NISR 2025 Hackathon - Track 5: Open Innovation**

_Empowering Rwanda's health system through data-driven insights and analytics._
