import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Download, FileText, User, Calendar, Activity } from "lucide-react";
import { AssessmentData, ReportConfig } from "@/data/assessmentData";

interface ReportPreviewProps {
  data: AssessmentData;
  config: ReportConfig;
  onBack: () => void;
  user: any;
  reportPath?: string | null;
}

export const ReportPreview = ({ data, config, onBack, user, reportPath }: ReportPreviewProps) => {
  // Helper function to get nested value from object using path
  const getNestedValue = (obj: any, path: string): string => {
    try {
      const keys = path.split('.');
      let current = obj;
      
      for (const key of keys) {
        if (key.includes('[') && key.includes(']')) {
          const arrayKey = key.split('[')[0];
          const index = parseInt(key.split('[')[1].split(']')[0]);
          current = current[arrayKey][index];
        } else {
          current = current[key];
        }
      }
      
      return current?.toString() || "N/A";
    } catch {
      return "N/A";
    }
  };

  // Helper function to get classification color
  const getClassificationColor = (fieldName: string, value: number): string => {
    const ranges = config.classificationRanges[fieldName];
    if (!ranges) return "muted";
    
    const range = ranges.find(r => value >= r.min && value < r.max);
    return range?.color || "muted";
  };

  const handleDownloadPDF = () => {
    if (reportPath) {
      // Create a link element to trigger the download
      const link = document.createElement('a');
      link.href = `http://localhost:5001${reportPath}`;
      link.download = `${data.session_id}_report.pdf`;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      alert('Report not available for download');
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card shadow-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onBack} className="h-10 w-10 p-0">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold">{config.title}</h1>
                <p className="text-sm text-muted-foreground">Session: {data.session_id}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Button variant="outline" className="h-10" onClick={handleDownloadPDF} disabled={!reportPath}>
                <Download className="w-4 h-4 mr-2" />
                {reportPath ? 'Download PDF' : 'Generating...'}
              </Button>
              <Button className="h-10 bg-gradient-primary hover:opacity-90">
                <FileText className="w-4 h-4 mr-2" />
                Generate New
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Report Header */}
          <Card className="shadow-card">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl mb-2">{config.title}</CardTitle>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {formatDate(data.timestamp)}
                    </div>
                    <div className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      {data.gender}, {data.height}cm, {data.weight}kg
                    </div>
                    <div className="flex items-center gap-1">
                      <Activity className="w-4 h-4" />
                      {data.timeElapsed}s duration
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-primary">{data.accuracy}%</div>
                  <div className="text-sm text-muted-foreground">Overall Score</div>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Key Metrics Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(config.fieldMappings).slice(0, 6).map(([fieldName, path]) => {
              const value = getNestedValue(data, path);
              const numericValue = parseFloat(value);
              const colorClass = !isNaN(numericValue) ? getClassificationColor(fieldName, numericValue) : "muted";
              
              return (
                <Card key={fieldName} className="shadow-card">
                  <CardContent className="p-6">
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-muted-foreground">{fieldName}</p>
                      <div className="flex items-center justify-between">
                        <p className="text-2xl font-bold">{value}</p>
                        {!isNaN(numericValue) && (
                          <Badge 
                            variant={colorClass === "success" ? "default" : "secondary"}
                            className={
                              colorClass === "success" ? "bg-success text-success-foreground" :
                              colorClass === "warning" ? "bg-warning text-warning-foreground" :
                              colorClass === "destructive" ? "bg-destructive text-destructive-foreground" :
                              ""
                            }
                          >
                            {config.classificationRanges[fieldName]?.find(r => numericValue >= r.min && numericValue < r.max)?.label || "Normal"}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Detailed Sections */}
          <div className="space-y-6">
            {config.sections.map((sectionName) => (
              <Card key={sectionName} className="shadow-card">
                <CardHeader>
                  <CardTitle className="text-xl">{sectionName}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {sectionName === "Key Body Vitals" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span>Heart Rate</span>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{data.vitalsMap.vitals.heart_rate} bpm</span>
                            <Badge variant="secondary" className="bg-success text-success-foreground">Normal</Badge>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Blood Pressure</span>
                          <span className="font-semibold">{data.vitalsMap.vitals.bp_sys}/{data.vitalsMap.vitals.bp_dia} mmHg</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Oxygen Saturation</span>
                          <span className="font-semibold">{data.vitalsMap.vitals.oxy_sat_prcnt}%</span>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span>Respiratory Rate</span>
                          <span className="font-semibold">{data.vitalsMap.vitals.resp_rate} /min</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Wellness Score</span>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{data.vitalsMap.wellness_score}/100</span>
                            <Progress value={data.vitalsMap.wellness_score} className="w-20" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {sectionName === "Body Composition" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span>BMI</span>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{data.bodyCompositionData.BMI}</span>
                            <Badge variant="secondary" className="bg-warning text-warning-foreground">
                              {parseFloat(data.bodyCompositionData.BMI) > 30 ? "High" : parseFloat(data.bodyCompositionData.BMI) > 25 ? "Elevated" : "Normal"}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Body Fat %</span>
                          <span className="font-semibold">{data.bodyCompositionData.BFC}%</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Lean Mass</span>
                          <span className="font-semibold">{data.bodyCompositionData.LM} kg</span>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span>BMR</span>
                          <span className="font-semibold">{data.bodyCompositionData.BMR} kcal</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>WHR</span>
                          <span className="font-semibold">{data.bodyCompositionData.WHR}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {sectionName === "Fitness Levels" && data.exercises && (
                    <div className="space-y-4">
                      {data.exercises.map((exercise, index) => (
                        <div key={index} className="p-4 bg-secondary rounded-lg">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium">{exercise.name}</h4>
                            <Badge variant="outline">
                              {exercise.correctReps}/{exercise.assignReps} reps
                            </Badge>
                          </div>
                          {exercise.analysisList && (
                            <ul className="text-sm text-muted-foreground space-y-1">
                              {exercise.analysisList.slice(0, 2).map((analysis, i) => (
                                <li key={i}>• {analysis}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {sectionName === "Heart Health" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span>Cardiac Output</span>
                          <span className="font-semibold">{data.vitalsMap.metadata.cardiovascular.cardiac_out} L/min</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>HRV (RMSSD)</span>
                          <span className="font-semibold">{data.vitalsMap.metadata.heart_scores.rmssd} ms</span>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span>Max Heart Rate</span>
                          <span className="font-semibold">{data.vitalsMap.metadata.heart_scores.HRMax} bpm</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Stress Index</span>
                          <span className="font-semibold">{data.vitalsMap.metadata.heart_scores.stress_index}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Footer */}
          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="flex justify-between items-center text-sm text-muted-foreground">
                <div>
                  Generated by MediReport Pro • Dr. {user.firstName} {user.lastName}
                </div>
                <div>
                  Report ID: {data.assessmentResultId}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};