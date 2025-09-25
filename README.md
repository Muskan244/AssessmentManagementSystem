# Assessment Management System

A comprehensive full-stack application for generating dynamic assessment reports with configurable templates and real-time data processing.

## 🚀 Features

- **User Authentication**: JWT-based login/signup system
- **Dynamic Report Generation**: PDF reports with configurable templates
- **Assessment Data Management**: Support for multiple assessment types
- **Real-time Data Processing**: Live data fetching and processing
- **Configurable System**: Easy-to-modify assessment configurations
- **Modern UI**: Responsive design with React and TypeScript

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Git

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone https://github.com/Muskan244/AssessmentManagementSystem.git
cd AssessmentManagementSystem
```

### 2. Backend Setup
```bash
cd backend
npm install
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

### 4. Environment Configuration

Create `.env` file in backend directory:
```env
JWT_SECRET=your-super-secret-jwt-key
PORT=5001
NODE_ENV=development
```

### 5. Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

## 🌐 Access the Application

- **Frontend**: http://localhost:8080
- **Backend API**: http://localhost:5001

## 📊 Available Endpoints

### Authentication
- `POST /auth/login` - User login
- `POST /auth/signup` - User registration
- `GET /api/me` - Get current user data

### Assessment Data
- `GET /api/assessments` - Fetch all assessment sessions
- `POST /api/generate-report` - Generate PDF report for a session

## ⚙️ Configuration System

### Overview

The system uses a flexible configuration approach that allows easy customization of assessment types, data mappings, and classification ranges.

### Configuration Structure

```typescript
interface ReportConfig {
  assessment_id: string;           // Unique identifier
  title: string;                   // Display name
  sections: string[];              // Report sections to display
  fieldMappings: Record<string, string>;  // Data field mappings
  classificationRanges: Record<string, Array<{
    min: number;
    max: number;
    label: string;
    color: string;
  }>>;
}
```

### Adding New Assessment Types

1. **Create Configuration Object:**
```typescript
{
  assessment_id: "as_new_type_01",
  title: "New Assessment Type Report",
  sections: ["Key Metrics", "Analysis", "Recommendations"],
  fieldMappings: {
    "Overall Score": "accuracy",
    "Heart Rate": "vitalsMap.vitals.heart_rate",
    "Blood Pressure": "vitalsMap.vitals.bp_sys"
  },
  classificationRanges: {
    "Heart Rate": [
      { min: 0, max: 60, label: "Low", color: "warning" },
      { min: 60, max: 100, label: "Normal", color: "success" }
    ]
  }
}
```

2. **Add to Configuration Array:**
```typescript
export const reportConfigurations: ReportConfig[] = [
  // ... existing configurations
  // Add your new configuration here
];
```

### Modifying Data Field Mappings

Field mappings define how data from the assessment object is accessed:

```typescript
fieldMappings: {
  // Simple field access
  "Overall Score": "accuracy",

  // Nested object access
  "Heart Rate": "vitalsMap.vitals.heart_rate",

  // Array access
  "Exercise Score": "exercises[0].analysisScore",

  // Complex nested access
  "Cardiac Output": "vitalsMap.metadata.cardiovascular.cardiac_out"
}
```

### Updating Classification Ranges

Classification ranges determine how values are categorized and colored:

```typescript
classificationRanges: {
  "BMI": [
    { min: 0, max: 18.5, label: "Underweight", color: "warning" },
    { min: 18.5, max: 25, label: "Normal", color: "success" },
    { min: 25, max: 30, label: "Overweight", color: "warning" },
    { min: 30, max: 100, label: "Obese", color: "destructive" }
  ]
}
```

### Color Options

Available colors for classification ranges:
- `"success"` - Green (normal/optimal values)
- `"warning"` - Yellow (caution values)
- `"destructive"` - Red (critical values)
- `"muted"` - Gray (neutral values)

## 📊 Data Structure

### Session-Based Queries

The system supports efficient session_id-based queries:

```typescript
// Example: Fetch specific session data
const sessionData = assessments.find(data => data.session_id === selectedSessionId);

// Query by assessment type
const hrAssessments = assessments.filter(data => data.assessment_id === "as_hr_02");

// Query by date range
const recentSessions = assessments.filter(data =>
  data.timestamp > Date.now() - (7 * 24 * 60 * 60 * 1000) // Last 7 days
);
```

### Sample Data Structure

```typescript
{
  session_id: "session_001",
  assessment_id: "as_hr_02",
  accuracy: 80,
  bodyCompositionData: {
    BMI: "33.145",
    BFC: "29.754",
    BMR: "2054.217"
  },
  vitalsMap: {
    vitals: {
      heart_rate: 75,
      bp_sys: 124,
      bp_dia: 82
    },
    wellness_score: 84
  },
  exercises: [...],
  timestamp: 1740671597044
}
```

### Test Scenarios

```bash
# Test different assessment types
curl -X POST http://localhost:5001/api/generate-report \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"session_id": "session_001"}'  # Health & Fitness

curl -X POST http://localhost:5001/api/generate-report \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"session_id": "session_002"}'  # Cardiac Assessment
```

## 📝 API Documentation

### Authentication Endpoints

#### POST /auth/login
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### POST /auth/signup
```json
{
  "email": "newuser@example.com",
  "password": "password123"
}
```

### Assessment Endpoints

#### GET /api/assessments
Returns all assessment sessions with full data.

#### POST /api/generate-report
```json
{
  "session_id": "session_001"
}
```

Response:
```json
{
  "success": true,
  "path": "/reports/session_001.pdf"
}
```

## 🔧 Troubleshooting

### Common Issues

1. **CORS Issues:**
   - Ensure backend allows frontend origin
   - Check browser console for CORS errors

2. **Authentication Issues:**
   - Verify JWT token is valid
   - Check token expiration

3. **PDF Generation Issues:**
   - Ensure Puppeteer is properly installed
   - Check file system permissions for /reports directory

4. **Data Loading Issues:**
   - Verify backend is running
   - Check network connectivity
   - Review browser console for errors
