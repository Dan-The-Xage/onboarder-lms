"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Users,
  BookOpen,
  Award,
  TrendingUp,
  Plus,
  Edit,
  Trash2,
  Eye,
  BarChart3,
  UserPlus,
  FileText,
  Settings,
} from "lucide-react";

interface DashboardData {
  overview: {
    totalUsers: number;
    activeUsers: number;
    totalCourses: number;
    publishedCourses: number;
    totalEnrollments: number;
    completedEnrollments: number;
    completionRate: number;
    totalCertificates: number;
  };
  recentActivity: Array<{
    id: string;
    user: {
      firstName: string;
      lastName: string;
      email: string;
    };
    course: {
      title: string;
    };
    status: string;
    lastActivityAt: string;
  }>;
}

interface Course {
  id: string;
  title: string;
  description: string;
  isPublished: boolean;
  isMandatory: boolean;
  estimatedHours: number;
  deadlineDays: number;
  createdAt: string;
  modules: Array<{
    id: string;
    title: string;
    type: string;
    order: number;
    _count: {
      learnerProgress: number;
    };
  }>;
  enrollments: Array<{
    id: string;
    user: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
  }>;
  _count: {
    enrollments: number;
    certificates: number;
  };
}

export default function OrganizationAdminDashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [showCreateCourse, setShowCreateCourse] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  // Course creation form
  const [courseForm, setCourseForm] = useState({
    title: "",
    description: "",
    isMandatory: false,
    estimatedHours: 0,
    deadlineDays: 0,
  });

  useEffect(() => {
    fetchDashboardData();
    fetchCourses();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/organization-admin/dashboard');
      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      // Mock data for development
      setDashboardData({
        overview: {
          totalUsers: 245,
          activeUsers: 220,
          totalCourses: 8,
          publishedCourses: 6,
          totalEnrollments: 189,
          completedEnrollments: 134,
          completionRate: 71,
          totalCertificates: 89,
        },
        recentActivity: [
          {
            id: "1",
            user: { firstName: "John", lastName: "Doe", email: "john@example.com" },
            course: { title: "Welcome to Company" },
            status: "IN_PROGRESS",
            lastActivityAt: "2025-01-15T10:30:00Z",
          },
          {
            id: "2",
            user: { firstName: "Jane", lastName: "Smith", email: "jane@example.com" },
            course: { title: "HR Policies" },
            status: "COMPLETED",
            lastActivityAt: "2025-01-14T14:20:00Z",
          },
        ],
      });
    }
  };

  const fetchCourses = async () => {
    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/organization-admin/courses');
      const data = await response.json();
      setCourses(data.courses || []);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
      // Mock data for development
      setCourses([
        {
          id: "1",
          title: "Welcome to Company",
          description: "Introduction to our company culture and values",
          isPublished: true,
          isMandatory: true,
          estimatedHours: 2,
          deadlineDays: 7,
          createdAt: "2025-01-10T10:00:00Z",
          modules: [
            { id: "1", title: "Company Overview", type: "VIDEO", order: 1, _count: { learnerProgress: 45 } },
            { id: "2", title: "Team Introduction", type: "TEXT", order: 2, _count: { learnerProgress: 42 } },
          ],
          enrollments: [],
          _count: { enrollments: 50, certificates: 32 },
        },
        {
          id: "2",
          title: "HR Policies",
          description: "Essential HR policies and procedures",
          isPublished: true,
          isMandatory: true,
          estimatedHours: 3,
          deadlineDays: 14,
          createdAt: "2025-01-08T09:00:00Z",
          modules: [
            { id: "3", title: "Code of Conduct", type: "DOCUMENT", order: 1, _count: { learnerProgress: 38 } },
            { id: "4", title: "Leave Policy", type: "QUIZ", order: 2, _count: { learnerProgress: 35 } },
          ],
          enrollments: [],
          _count: { enrollments: 45, certificates: 28 },
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourse = async () => {
    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/organization-admin/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(courseForm),
      });
      const newCourse = await response.json();

      setCourses([newCourse, ...courses]);
      setCourseForm({
        title: "",
        description: "",
        isMandatory: false,
        estimatedHours: 0,
        deadlineDays: 0,
      });
      setShowCreateCourse(false);
    } catch (error) {
      console.error('Failed to create course:', error);
    }
  };

  const handlePublishCourse = async (courseId: string, isPublished: boolean) => {
    try {
      // TODO: Replace with actual API call
      await fetch(`/api/organization-admin/courses/${courseId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished }),
      });

      setCourses(courses.map(course =>
        course.id === courseId
          ? { ...course, isPublished }
          : course
      ));
    } catch (error) {
      console.error('Failed to update course:', error);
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
          <FileText className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Failed to load dashboard</h2>
          <p className="text-gray-600">Please try refreshing the page</p>
        </div>
      </div>
    );
  }

  const { overview, recentActivity } = dashboardData;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <BookOpen className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Organization Admin</h1>
                <p className="text-sm text-gray-600">Manage courses, users, and analytics</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline">
                <UserPlus className="w-4 h-4 mr-2" />
                Invite Users
              </Button>
              <Dialog open={showCreateCourse} onOpenChange={setShowCreateCourse}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Course
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Create New Course</DialogTitle>
                    <DialogDescription>
                      Set up a new course for your learners
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="title">Course Title</Label>
                      <Input
                        id="title"
                        value={courseForm.title}
                        onChange={(e) => setCourseForm({...courseForm, title: e.target.value})}
                        placeholder="Enter course title"
                      />
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={courseForm.description}
                        onChange={(e) => setCourseForm({...courseForm, description: e.target.value})}
                        placeholder="Enter course description"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="estimatedHours">Estimated Hours</Label>
                        <Input
                          id="estimatedHours"
                          type="number"
                          value={courseForm.estimatedHours}
                          onChange={(e) => setCourseForm({...courseForm, estimatedHours: parseInt(e.target.value) || 0})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="deadlineDays">Deadline (Days)</Label>
                        <Input
                          id="deadlineDays"
                          type="number"
                          value={courseForm.deadlineDays}
                          onChange={(e) => setCourseForm({...courseForm, deadlineDays: parseInt(e.target.value) || 0})}
                        />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="isMandatory"
                        checked={courseForm.isMandatory}
                        onCheckedChange={(checked) => setCourseForm({...courseForm, isMandatory: checked as boolean})}
                      />
                      <Label htmlFor="isMandatory">Mandatory course</Label>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setShowCreateCourse(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleCreateCourse}>
                        Create Course
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{overview.totalUsers}</div>
                  <p className="text-xs text-muted-foreground">
                    {overview.activeUsers} active
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Courses</CardTitle>
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{overview.totalCourses}</div>
                  <p className="text-xs text-muted-foreground">
                    {overview.publishedCourses} published
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Enrollments</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{overview.totalEnrollments}</div>
                  <p className="text-xs text-muted-foreground">
                    {overview.completionRate}% completion rate
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Certificates</CardTitle>
                  <Award className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{overview.totalCertificates}</div>
                  <p className="text-xs text-muted-foreground">
                    Issued this month
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest user activity and progress</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Users className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">
                            {activity.user.firstName} {activity.user.lastName}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {activity.course.title}
                          </p>
                        </div>
                      </div>
                      <Badge variant={activity.status === 'COMPLETED' ? 'default' : 'secondary'}>
                        {activity.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="courses" className="space-y-6">
            <div className="grid gap-6">
              {courses.map((course) => (
                <Card key={course.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {course.title}
                          {course.isMandatory && (
                            <Badge variant="destructive">Mandatory</Badge>
                          )}
                        </CardTitle>
                        <CardDescription>{course.description}</CardDescription>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={course.isPublished ? "default" : "secondary"}>
                          {course.isPublished ? "Published" : "Draft"}
                        </Badge>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePublishCourse(course.id, !course.isPublished)}
                        >
                          {course.isPublished ? "Unpublish" : "Publish"}
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Modules</p>
                        <p className="text-lg font-medium">{course.modules.length}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Enrollments</p>
                        <p className="text-lg font-medium">{course._count.enrollments}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Certificates</p>
                        <p className="text-lg font-medium">{course._count.certificates}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Modules:</p>
                      <div className="flex flex-wrap gap-2">
                        {course.modules.map((module) => (
                          <Badge key={module.id} variant="outline">
                            {module.title} ({module.type})
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>Manage users and their enrollments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">User management coming soon</h3>
                  <p className="text-gray-600">This feature will allow you to invite users, manage enrollments, and track progress.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Course Analytics</CardTitle>
                <CardDescription>Detailed analytics and reports</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Analytics dashboard coming soon</h3>
                  <p className="text-gray-600">This feature will provide detailed insights into course performance and learner engagement.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
