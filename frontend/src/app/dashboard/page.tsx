"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BookOpen,
  Clock,
  Award,
  TrendingUp,
  Play,
  CheckCircle,
  Calendar,
  Star,
  Users,
  FileText,
  Video,
} from "lucide-react";

interface Course {
  id: string;
  title: string;
  description: string;
  isMandatory: boolean;
  estimatedHours: number;
  deadline?: string;
  progress: number;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  enrolledAt: string;
  modules: Array<{
    id: string;
    title: string;
    type: string;
    isCompleted: boolean;
  }>;
  nextModule?: {
    id: string;
    title: string;
    type: string;
  };
}

interface Certificate {
  id: string;
  title: string;
  courseTitle: string;
  issuedAt: string;
  certificateId: string;
}

interface DashboardData {
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
  stats: {
    totalCourses: number;
    completedCourses: number;
    totalCertificates: number;
    hoursLearned: number;
  };
  enrolledCourses: Course[];
  recentCertificates: Certificate[];
  upcomingDeadlines: Course[];
}

export default function LearnerDashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/dashboard');
      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      // Mock data for development
      setDashboardData({
        user: {
          firstName: "John",
          lastName: "Doe",
          email: "john.doe@company.com",
        },
        stats: {
          totalCourses: 5,
          completedCourses: 2,
          totalCertificates: 2,
          hoursLearned: 12,
        },
        enrolledCourses: [
          {
            id: "1",
            title: "Welcome to Company",
            description: "Introduction to our company culture and values",
            isMandatory: true,
            estimatedHours: 2,
            deadline: "2025-01-20T00:00:00Z",
            progress: 75,
            status: "IN_PROGRESS",
            enrolledAt: "2025-01-10T10:00:00Z",
            modules: [
              { id: "1", title: "Company Overview", type: "VIDEO", isCompleted: true },
              { id: "2", title: "Team Introduction", type: "TEXT", isCompleted: true },
              { id: "3", title: "Company Policies Quiz", type: "QUIZ", isCompleted: false },
            ],
            nextModule: { id: "3", title: "Company Policies Quiz", type: "QUIZ" },
          },
          {
            id: "2",
            title: "HR Policies",
            description: "Essential HR policies and procedures",
            isMandatory: true,
            estimatedHours: 3,
            deadline: "2025-01-25T00:00:00Z",
            progress: 100,
            status: "COMPLETED",
            enrolledAt: "2025-01-08T09:00:00Z",
            modules: [
              { id: "4", title: "Code of Conduct", type: "DOCUMENT", isCompleted: true },
              { id: "5", title: "Leave Policy", type: "QUIZ", isCompleted: true },
            ],
          },
          {
            id: "3",
            title: "IT Security Training",
            description: "Learn about cybersecurity best practices",
            isMandatory: false,
            estimatedHours: 1,
            progress: 0,
            status: "NOT_STARTED",
            enrolledAt: "2025-01-12T14:00:00Z",
            modules: [
              { id: "6", title: "Password Security", type: "VIDEO", isCompleted: false },
              { id: "7", title: "Phishing Awareness", type: "QUIZ", isCompleted: false },
            ],
            nextModule: { id: "6", title: "Password Security", type: "VIDEO" },
          },
        ],
        recentCertificates: [
          {
            id: "1",
            title: "Welcome to Company Completion",
            courseTitle: "Welcome to Company",
            issuedAt: "2025-01-15T10:30:00Z",
            certificateId: "CERT-2025-001",
          },
          {
            id: "2",
            title: "HR Policies Completion",
            courseTitle: "HR Policies",
            issuedAt: "2025-01-14T09:15:00Z",
            certificateId: "CERT-2025-002",
          },
        ],
        upcomingDeadlines: [
          {
            id: "1",
            title: "Welcome to Company",
            description: "Introduction to our company culture and values",
            isMandatory: true,
            estimatedHours: 2,
            deadline: "2025-01-20T00:00:00Z",
            progress: 75,
            status: "IN_PROGRESS",
            enrolledAt: "2025-01-10T10:00:00Z",
            modules: [],
          },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: Course['status']) => {
    switch (status) {
      case 'COMPLETED':
        return 'text-green-600 bg-green-100';
      case 'IN_PROGRESS':
        return 'text-blue-600 bg-blue-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: Course['status']) => {
    switch (status) {
      case 'COMPLETED':
        return 'Completed';
      case 'IN_PROGRESS':
        return 'In Progress';
      default:
        return 'Not Started';
    }
  };

  const getModuleIcon = (type: string) => {
    switch (type) {
      case 'VIDEO':
        return <Video className="w-4 h-4" />;
      case 'QUIZ':
        return <FileText className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Failed to load dashboard</h2>
          <p className="text-gray-600">Please try refreshing the page</p>
        </div>
      </div>
    );
  }

  const { user, stats, enrolledCourses, recentCertificates, upcomingDeadlines } = dashboardData;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <BookOpen className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user.firstName}!</h1>
                <p className="text-sm text-gray-600">Continue your learning journey</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline">
                <Award className="w-4 h-4 mr-2" />
                My Certificates
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="courses">My Courses</TabsTrigger>
            <TabsTrigger value="certificates">Certificates</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalCourses}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.completedCourses} completed
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Certificates Earned</CardTitle>
                  <Award className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalCertificates}</div>
                  <p className="text-xs text-muted-foreground">
                    This month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Hours Learned</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.hoursLearned}</div>
                  <p className="text-xs text-muted-foreground">
                    This month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.totalCourses > 0 ? Math.round((stats.completedCourses / stats.totalCourses) * 100) : 0}%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Overall progress
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Continue Learning */}
            <Card>
              <CardHeader>
                <CardTitle>Continue Learning</CardTitle>
                <CardDescription>Pick up where you left off</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {enrolledCourses
                    .filter(course => course.status === 'IN_PROGRESS' && course.nextModule)
                    .slice(0, 3)
                    .map((course) => (
                      <div key={course.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            {getModuleIcon(course.nextModule!.type)}
                          </div>
                          <div>
                            <h4 className="font-medium">{course.title}</h4>
                            <p className="text-sm text-gray-600">
                              Next: {course.nextModule!.title}
                            </p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Progress value={course.progress} className="w-20" />
                              <span className="text-xs text-gray-500">{course.progress}%</span>
                            </div>
                          </div>
                        </div>
                        <Button asChild>
                          <Link href={`/courses/${course.id}/learn`}>
                            <Play className="w-4 h-4 mr-2" />
                            Continue
                          </Link>
                        </Button>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Deadlines */}
            {upcomingDeadlines.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Calendar className="w-5 h-5 mr-2" />
                    Upcoming Deadlines
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {upcomingDeadlines.map((course) => (
                      <div key={course.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h4 className="font-medium">{course.title}</h4>
                          <p className="text-sm text-gray-600">
                            Due: {new Date(course.deadline!).toLocaleDateString()}
                          </p>
                          <div className="flex items-center space-x-2 mt-1">
                            <Progress value={course.progress} className="w-20" />
                            <span className="text-xs text-gray-500">{course.progress}%</span>
                          </div>
                        </div>
                        <Button variant="outline" asChild>
                          <Link href={`/courses/${course.id}/learn`}>
                            Continue Learning
                          </Link>
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="courses" className="space-y-6">
            <div className="grid gap-6">
              {enrolledCourses.map((course) => (
                <Card key={course.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <CardTitle>{course.title}</CardTitle>
                          {course.isMandatory && (
                            <Badge variant="destructive">Mandatory</Badge>
                          )}
                        </div>
                        <CardDescription>{course.description}</CardDescription>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(course.status)}`}>
                        {getStatusText(course.status)}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="text-sm text-gray-600">
                            {course.estimatedHours}h estimated
                          </div>
                          {course.deadline && (
                            <div className="text-sm text-gray-600">
                              Due: {new Date(course.deadline).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                        <div className="text-sm text-gray-600">
                          Enrolled: {new Date(course.enrolledAt).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span>{course.progress}%</span>
                        </div>
                        <Progress value={course.progress} />
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm font-medium">Modules:</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {course.modules.map((module) => (
                            <div
                              key={module.id}
                              className={`flex items-center space-x-2 p-2 rounded ${
                                module.isCompleted ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-600'
                              }`}
                            >
                              {module.isCompleted ? (
                                <CheckCircle className="w-4 h-4" />
                              ) : (
                                getModuleIcon(module.type)
                              )}
                              <span className="text-sm">{module.title}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <Button asChild>
                          <Link href={`/courses/${course.id}/learn`}>
                            {course.status === 'COMPLETED' ? 'Review Course' : 'Continue Learning'}
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="certificates" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>My Certificates</CardTitle>
                <CardDescription>Your earned certificates and achievements</CardDescription>
              </CardHeader>
              <CardContent>
                {recentCertificates.length > 0 ? (
                  <div className="space-y-4">
                    {recentCertificates.map((cert) => (
                      <div key={cert.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <Award className="w-6 h-6 text-green-600" />
                          </div>
                          <div>
                            <h4 className="font-medium">{cert.title}</h4>
                            <p className="text-sm text-gray-600">{cert.courseTitle}</p>
                            <p className="text-xs text-gray-500">
                              Issued: {new Date(cert.issuedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{cert.certificateId}</p>
                          <Button variant="outline" size="sm" className="mt-2">
                            Download
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Award className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No certificates yet</h3>
                    <p className="text-gray-600">Complete courses to earn certificates</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
