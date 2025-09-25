const API_BASE_URL = 'http://localhost:5001';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
}

export interface GenerateReportRequest {
  session_id: string;
}

export interface GenerateReportResponse {
  success: boolean;
  path?: string;
  error?: string;
  detail?: string;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface AssessmentData {
  session_id: string;
  accuracy: number;
  assessmentResultId: string;
  assessment_id: string;
  bodyCompositionData: {
    AGR: string;
    Age?: string;
    BFC: string;
    BMI: string;
    BMR: string;
    FM: string;
    FMI: string;
    HeightM?: string;
    LM: string;
    LMI: string;
    M_Age: string;
    WHGR: string;
    WHR: string;
  };
  exercises: Array<{
    analysisList?: string[];
    analysisScore?: number;
    assignReps: number;
    correctReps: number;
    id: number;
    name: string;
    setList: Array<{
      additionalFields: Array<{
        fieldName: string;
        fieldText: string;
        fieldUnit: string;
        fieldValue: string;
        shouldDisplay: boolean;
      }>;
      correctReps: number;
      incorrectReps: number;
      isSkipped: boolean;
      time: number;
      totalReps: number;
    }>;
    side: string;
    tipsList?: string[];
    totalReps: number;
    totalSets: number;
    variationId: string;
    variationName: string;
  }>;
  finalPainScore: string;
  gender: string;
  height: number;
  initialPainScore: number;
  initialVAS: number;
  isLandmarksUploaded: boolean;
  laterPainScore: string;
  reportLink: string;
  reportsDataId?: string;
  timeElapsed: number;
  timestamp: number;
  vitalsMap: {
    api_key: string;
    employee_id: string;
    entry_time: string;
    health_risk_score: number;
    metadata: {
      cardiovascular: {
        cardiac_out: number;
        map: number;
        prq: number;
      };
      fps: number;
      glucose_info: {
        diabetes_control_score: number;
        hba1c: number;
        status: string;
      };
      heart_scores: {
        HRMax: number;
        HRR: string;
        THRR: string;
        heart_utilized: string;
        pNN50_per: number;
        rmssd: number;
        sdnn: number;
        stress_index: number;
        zone_details: {
          highZoneRange: number;
          lowZoneRange: string;
          zone: string;
        };
      };
      physiological_scores: {
        bloodvolume: string;
        bmi: string;
        bodyfat: string;
        cal_carb: string;
        cal_fat: string;
        dob: string;
        gender: string;
        height: string;
        intensity: string;
        tbw: string;
        tbwp: string;
        vo2max: string;
        weight: string;
      };
    };
    posture: string;
    scan_completion_time: string;
    scan_id: string;
    statusCode: number;
    vitals: {
      bp_dia: number;
      bp_sys: number;
      heart_rate: number;
      oxy_sat_prcnt: number;
      resp_rate: number;
    };
    wellness_score: number;
  };
  weight: number;
}

class ApiService {
  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('authToken');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Login failed');
    }

    return response.json();
  }

  async signup(credentials: SignupRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Signup failed');
    }

    return response.json();
  }

  async generateReport(request: GenerateReportRequest): Promise<GenerateReportResponse> {
    const response = await fetch(`${API_BASE_URL}/api/generate-report`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...this.getAuthHeaders(),
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to generate report');
    }

    return response.json();
  }

  async getAssessments(): Promise<AssessmentData[]> {
    // For now, we'll get this from the backend data endpoint
    // This would typically be a separate endpoint
    const response = await fetch(`${API_BASE_URL}/api/assessments`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch assessments');
    }

    return response.json();
  }

  async getCurrentUser(): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/api/me`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user data');
    }

    return response.json();
  }

  setAuthToken(token: string) {
    localStorage.setItem('authToken', token);
  }

  removeAuthToken() {
    localStorage.removeItem('authToken');
  }

  getAuthToken(): string | null {
    return localStorage.getItem('authToken');
  }
}

export const apiService = new ApiService();
