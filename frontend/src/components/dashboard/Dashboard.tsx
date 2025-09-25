import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiService } from '@/lib/api';
import { 
  FileText, 
  Download, 
  User, 
  LogOut, 
  Settings, 
  Activity,
  Heart,
  TrendingUp,
  Clock,
  Users
} from "lucide-react";
import { sampleAssessmentData, reportConfigurations } from "@/data/assessmentData";
import { ReportPreview } from "./ReportPreview";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export const Dashboard = ({ user, onLogout }: { user: User; onLogout: () => void }) => {
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [showPreview, setShowPreview] = useState(false);
  const [generatedReportPath, setGeneratedReportPath] = useState<string | null>(null);

  // Fetch assessments data
  const { data: assessments = [], isLoading: isLoadingAssessments } = useQuery({
    queryKey: ['assessments'],
    queryFn: () => apiService.getAssessments(),
  });

  // Generate report mutation
  const generateReportMutation = useMutation({
    mutationFn: (sessionId: string) => apiService.generateReport({ session_id: sessionId }),
    onSuccess: (data, sessionId) => {
      if (data.success && data.path) {
        setGeneratedReportPath(data.path);
      }
      const sessionData = assessments.find(data => data.session_id === sessionId);
      toast({
        title: 'Report Generated Successfully!',
        description: `Report has been generated and saved at: ${data.path}`,
      });
      setShowPreview(true);
    },
    onError: (error) => {
      toast({
        title: 'Failed to Generate Report',
        description: error instanceof Error ? error.message : 'An error occurred',
        variant: 'destructive',
      });
    },
  });

  const handleGenerateReport = () => {
    if (!selectedSessionId) {
      toast({
        title: 'Please Select Session',
        description: 'Choose a session ID to generate the report.',
        variant: 'destructive'
      });
      return;
    }

    generateReportMutation.mutate(selectedSessionId);
  };

  const selectedData = assessments.find(data => data.session_id === selectedSessionId);
  const config = selectedData ? reportConfigurations.find(c => c.assessment_id === selectedData.assessment_id) : null;

  const stats = [
    {
      title: 'Total Reports',
      value: '247',
      description: 'Generated this month',
      icon: FileText,
      color: 'text-primary'
    },
    {
      title: 'Active Sessions',
      value: assessments.length.toString(),
      description: 'Available for reports',
      icon: Activity,
      color: 'text-success'
    },
    {
      title: 'Avg Generation Time',
      value: '2.3s',
      description: 'System performance',
      icon: Clock,
      color: 'text-warning'
    },
    {
      title: 'Success Rate',
      value: '99.8%',
      description: 'Report accuracy',
      icon: TrendingUp,
      color: 'text-accent'
    }
  ];

  if (isLoadingAssessments) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading assessment data...</p>
        </div>
      </div>
    );
  }

  if (assessments.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <FileText className="w-16 h-16 text-muted-foreground mx-auto" />
          <h2 className="text-2xl font-semibold">No Assessment Data Available</h2>
          <p className="text-muted-foreground">No assessment sessions found. Please contact your administrator.</p>
        </div>
      </div>
    );
  }

  if (showPreview && selectedData && config) {
    return (
      <ReportPreview 
        data={selectedData} 
        config={config} 
        onBack={() => setShowPreview(false)} 
        user={user}
        reportPath={generatedReportPath}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card shadow-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">MediReport Pro</h1>
                <p className="text-sm text-muted-foreground">Assessment Report Generation Platform</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 px-4 py-2 bg-secondary rounded-lg">
                <User className="w-4 h-4 text-secondary-foreground" />
                <span className="text-sm font-medium">Dr. {user.firstName} {user.lastName}</span>
                <Badge variant="outline" className="text-xs">
                  {user.role}
                </Badge>
              </div>
              <Button variant="ghost" size="sm">
                <Settings className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={onLogout}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <Card key={stat.title} className="bg-gradient-card border-0 shadow-card hover:shadow-primary transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold mt-1">{stat.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-lg bg-secondary flex items-center justify-center ${stat.color}`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Report Generation Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  Generate Assessment Report
                </CardTitle>
                <CardDescription>
                  Select a session ID to generate a PDF report with dynamic configuration
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Session ID</label>
                  <Select value={selectedSessionId} onValueChange={setSelectedSessionId}>
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Choose a session to generate report..." />
                    </SelectTrigger>
                    <SelectContent>
                      {assessments.map((data) => {
                        const config = reportConfigurations.find(c => c.assessment_id === data.assessment_id);
                        return (
                          <SelectItem key={data.session_id} value={data.session_id}>
                            <div className="flex items-center justify-between w-full">
                              <span>{data.session_id}</span>
                              <Badge variant="secondary" className="ml-2">
                                {config?.title.split(' ')[0] || data.assessment_id}
                              </Badge>
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>

                {selectedData && config && (
                  <div className="p-4 bg-secondary rounded-lg space-y-3 animate-fade-in">
                    <h4 className="font-medium text-secondary-foreground">Report Preview</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Assessment Type:</span>
                        <p className="font-medium">{config.title}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Patient Gender:</span>
                        <p className="font-medium capitalize">{selectedData.gender}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Sections:</span>
                        <p className="font-medium">{config.sections.length} sections</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Overall Score:</span>
                        <p className="font-medium">{selectedData.accuracy}%</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {config.sections.map((section) => (
                        <Badge key={section} variant="outline" className="text-xs">
                          {section}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <Button
                    onClick={handleGenerateReport}
                    disabled={!selectedSessionId || generateReportMutation.isPending}
                    className="flex-1 h-11 bg-gradient-primary hover:opacity-90 shadow-primary"
                  >
                    {generateReportMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Generating PDF...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 mr-2" />
                        Generate Report
                      </>
                    )}
                  </Button>
                  
                  {selectedData && (
                    <Button
                      variant="outline"
                      onClick={() => setShowPreview(true)}
                      className="h-11"
                    >
                      Preview
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Configuration Info */}
          <div className="space-y-6">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Settings className="w-5 h-5 text-accent" />
                  System Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Assessment Types</span>
                    <Badge variant="secondary">{reportConfigurations.length}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Active Sessions</span>
                    <Badge variant="secondary">{assessments.length}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">PDF Generation</span>
                    <Badge className="bg-success text-success-foreground">Online</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Heart className="w-5 h-5 text-destructive" />
                  Assessment Types
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {reportConfigurations.map((config) => (
                  <div key={config.assessment_id} className="p-3 bg-secondary rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-sm">{config.title.split(" ")[0]}</h4>
                      <Badge variant="outline" className="text-xs">
                        {config.sections.length} sections
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {config.assessment_id}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};