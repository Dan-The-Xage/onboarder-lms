"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  Building2,
  DollarSign,
  BookOpen,
  Award,
  Activity,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Shield,
} from "lucide-react";

interface DashboardData {
  analytics: {
    overview: {
      totalOrganizations: number;
      activeOrganizations: number;
      totalUsers: number;
      activeUsers: number;
      totalCourses: number;
      totalCertificates: number;
      totalRevenue: number;
    };
    subscriptions: Record<string, number>;
  };
  recentOrganizations: Array<{
    id: string;
    name: string;
    subdomain: string;
    isActive: boolean;
    createdAt: string;
    subscription: {
      plan: string;
      status: string;
    };
    _count: {
      users: number;
      courses: number;
    };
  }>;
  recentUsers: Array<{
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    isActive: boolean;
    createdAt: string;
    organization?: {
      name: string;
    };
  }>;
  systemHealth: {
    database: {
      status: string;
      timestamp: string;
    };
    api: {
      status: string;
      totalCalls: number;
    };
    errors: {
      count: number;
      status: string;
    };
    sessions: {
      active: number;
    };
  };
}

export default function SuperAdminDashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/super-admin/dashboard');
      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      // Mock data for development
      setDashboardData({
        analytics: {
          overview: {
            totalOrganizations: 45,
            activeOrganizations: 42,
            totalUsers: 1250,
            activeUsers: 1180,
            totalCourses: 89,
            totalCertificates: 567,
            totalRevenue: 15750,
          },
          subscriptions: {
            ACTIVE: 35,
            TRIAL: 7,
            EXPIRED: 2,
            SUSPENDED: 1,
          },
        },
        recentOrganizations: [
          {
            id: "1",
            name: "TechCorp Inc",
            subdomain: "techcorp",
            isActive: true,
            createdAt: "2025-01-10T10:00:00Z",
            subscription: { plan: "PRO", status: "ACTIVE" },
            _count: { users: 45, courses: 12 },
          },
          {
            id: "2",
            name: "Global Solutions",
            subdomain: "globalsolutions",
            isActive: true,
            createdAt: "2025-01-09T14:30:00Z",
            subscription: { plan: "ENTERPRISE", status: "ACTIVE" },
            _count: { users: 120, courses: 25 },
          },
        ],
        recentUsers: [
          {
            id: "1",
            email: "john.doe@techcorp.com",
            firstName: "John",
            lastName: "Doe",
            role: "LEARNER",
            isActive: true,
            createdAt: "2025-01-10T10:00:00Z",
            organization: { name: "TechCorp Inc" },
          },
          {
            id: "2",
            email: "sarah.admin@globalsolutions.com",
            firstName: "Sarah",
            lastName: "Admin",
            role: "ORG_ADMIN",
            isActive: true,
            createdAt: "2025-01-09T14:30:00Z",
            organization: { name: "Global Solutions" },
          },
        ],
        systemHealth: {
          database: { status: "healthy", timestamp: new Date().toISOString() },
          api: { status: "healthy", totalCalls: 15420 },
          errors: { count: 3, status: "healthy" },
          sessions: { active: 156 },
        },
      });
    } finally {
      setLoading(false);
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
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Failed to load dashboard</h2>
          <p className="text-gray-600">Please try refreshing the page</p>
        </div>
      </div>
    );
  }

  const { analytics, recentOrganizations, recentUsers, systemHealth } = dashboardData;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Shield className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Super Admin Dashboard</h1>
                <p className="text-sm text-gray-600">Platform management and analytics</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="flex items-center">
                <Activity className="w-4 h-4 mr-1" />
                System: {systemHealth.database.status}
              </Badge>
              <Button variant="outline">
                <TrendingUp className="w-4 h-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="organizations">Organizations</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="system">System Health</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Organizations</CardTitle>
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics.overview.totalOrganizations}</div>
                  <p className="text-xs text-muted-foreground">
                    {analytics.overview.activeOrganizations} active
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics.overview.totalUsers}</div>
                  <p className="text-xs text-muted-foreground">
                    {analytics.overview.activeUsers} active
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${analytics.overview.totalRevenue.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    +12% from last month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Courses Created</CardTitle>
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics.overview.totalCourses}</div>
                  <p className="text-xs text-muted-foreground">
                    {analytics.overview.totalCertificates} certificates issued
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Subscription Status */}
            <Card>
              <CardHeader>
                <CardTitle>Subscription Overview</CardTitle>
                <CardDescription>Current subscription status across all organizations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{analytics.subscriptions.ACTIVE || 0}</div>
                    <p className="text-sm text-muted-foreground">Active</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{analytics.subscriptions.TRIAL || 0}</div>
                    <p className="text-sm text-muted-foreground">Trial</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">{analytics.subscriptions.EXPIRED || 0}</div>
                    <p className="text-sm text-muted-foreground">Expired</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">{analytics.subscriptions.SUSPENDED || 0}</div>
                    <p className="text-sm text-muted-foreground">Suspended</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="organizations" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Organizations</CardTitle>
                <CardDescription>Latest organizations that joined the platform</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentOrganizations.map((org) => (
                    <div key={org.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">{org.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {org.subdomain}.onboarderapp.com
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <Badge variant={org.isActive ? "default" : "secondary"}>
                          {org.isActive ? "Active" : "Inactive"}
                        </Badge>
                        <Badge variant="outline">{org.subscription.plan}</Badge>
                        <div className="text-right">
                          <p className="text-sm font-medium">{org._count.users} users</p>
                          <p className="text-xs text-muted-foreground">{org._count.courses} courses</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Users</CardTitle>
                <CardDescription>Latest users who joined the platform</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentUsers.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                          <Users className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">{user.firstName} {user.lastName}</h4>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                          <p className="text-xs text-muted-foreground">
                            {user.organization?.name || 'No Organization'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <Badge variant="outline">{user.role}</Badge>
                        <Badge variant={user.isActive ? "default" : "secondary"}>
                          {user.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="system" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Database</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2">
                    {systemHealth.database.status === 'healthy' ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-600" />
                    )}
                    <span className="text-sm capitalize">{systemHealth.database.status}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">API Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm">Healthy</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {systemHealth.api.totalCalls.toLocaleString()} calls
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2">
                    {systemHealth.errors.status === 'healthy' ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-orange-600" />
                    )}
                    <span className="text-sm">{systemHealth.errors.count} errors</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-blue-600" />
                    <span className="text-sm">{systemHealth.sessions.active}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
