"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus,
  Edit,
  Trash2,
  GripVertical,
  FileText,
  Video,
  Image,
  HelpCircle,
  Save,
  Eye,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

interface Module {
  id: string;
  title: string;
  description?: string;
  type: 'TEXT' | 'VIDEO' | 'DOCUMENT' | 'QUIZ' | 'SIGNATURE';
  order: number;
  isMandatory: boolean;
  estimatedMinutes?: number;
  content?: any;
  videoUrl?: string;
  documentUrl?: string;
  settings?: any;
}

interface Course {
  id: string;
  title: string;
  description: string;
  isPublished: boolean;
  modules: Module[];
}

export default function CourseBuilder() {
  const params = useParams();
  const courseId = params.courseId as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModule, setShowCreateModule] = useState(false);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [activeTab, setActiveTab] = useState("modules");

  // Module creation form
  const [moduleForm, setModuleForm] = useState({
    title: "",
    description: "",
    type: "TEXT" as Module['type'],
    order: 0,
    isMandatory: true,
    estimatedMinutes: 0,
    content: "",
    videoUrl: "",
    documentUrl: "",
  });

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      // TODO: Replace with actual API call
      const response = await fetch(`/api/organization-admin/courses/${courseId}`);
      const data = await response.json();
      setCourse(data);
    } catch (error) {
      console.error('Failed to fetch course:', error);
      // Mock data for development
      setCourse({
        id: courseId,
        title: "Welcome to Company",
        description: "Introduction to our company culture and values",
        isPublished: true,
        modules: [
          {
            id: "1",
            title: "Company Overview",
            description: "Learn about our company's mission and vision",
            type: "VIDEO",
            order: 1,
            isMandatory: true,
            estimatedMinutes: 15,
            videoUrl: "https://example.com/video1.mp4",
          },
          {
            id: "2",
            title: "Team Introduction",
            description: "Meet your colleagues and team members",
            type: "TEXT",
            order: 2,
            isMandatory: true,
            estimatedMinutes: 10,
            content: "<p>Welcome to the team! Here are the people you'll be working with...</p>",
          },
          {
            id: "3",
            title: "Company Policies Quiz",
            description: "Test your knowledge of company policies",
            type: "QUIZ",
            order: 3,
            isMandatory: true,
            estimatedMinutes: 20,
          },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateModule = async () => {
    try {
      // TODO: Replace with actual API call
      const response = await fetch(`/api/organization-admin/courses/${courseId}/modules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(moduleForm),
      });
      const newModule = await response.json();

      if (course) {
        setCourse({
          ...course,
          modules: [...course.modules, newModule].sort((a, b) => a.order - b.order),
        });
      }

      setModuleForm({
        title: "",
        description: "",
        type: "TEXT",
        order: course?.modules.length || 0 + 1,
        isMandatory: true,
        estimatedMinutes: 0,
        content: "",
        videoUrl: "",
        documentUrl: "",
      });
      setShowCreateModule(false);
    } catch (error) {
      console.error('Failed to create module:', error);
    }
  };

  const getModuleIcon = (type: Module['type']) => {
    switch (type) {
      case 'VIDEO':
        return <Video className="w-5 h-5" />;
      case 'DOCUMENT':
        return <FileText className="w-5 h-5" />;
      case 'QUIZ':
        return <HelpCircle className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  const getModuleColor = (type: Module['type']) => {
    switch (type) {
      case 'VIDEO':
        return 'text-red-600 bg-red-100';
      case 'DOCUMENT':
        return 'text-blue-600 bg-blue-100';
      case 'QUIZ':
        return 'text-green-600 bg-green-100';
      case 'SIGNATURE':
        return 'text-purple-600 bg-purple-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <FileText className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Course not found</h2>
          <p className="text-gray-600">The course you're looking for doesn't exist</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <Link href="/admin/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{course.title}</h1>
                <p className="text-sm text-gray-600">{course.description}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant={course.isPublished ? "default" : "secondary"}>
                {course.isPublished ? "Published" : "Draft"}
              </Badge>
              <Button variant="outline">
                <Eye className="w-4 h-4 mr-2" />
                Preview
              </Button>
              <Button>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="modules">Modules</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="modules" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold">Course Modules</h2>
                <p className="text-sm text-gray-600">Build and organize your course content</p>
              </div>
              <Dialog open={showCreateModule} onOpenChange={setShowCreateModule}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Module
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px]">
                  <DialogHeader>
                    <DialogTitle>Create New Module</DialogTitle>
                    <DialogDescription>
                      Add a new module to your course
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="moduleTitle">Module Title</Label>
                      <Input
                        id="moduleTitle"
                        value={moduleForm.title}
                        onChange={(e) => setModuleForm({...moduleForm, title: e.target.value})}
                        placeholder="Enter module title"
                      />
                    </div>
                    <div>
                      <Label htmlFor="moduleDescription">Description</Label>
                      <Textarea
                        id="moduleDescription"
                        value={moduleForm.description}
                        onChange={(e) => setModuleForm({...moduleForm, description: e.target.value})}
                        placeholder="Enter module description"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="moduleType">Module Type</Label>
                        <Select
                          value={moduleForm.type}
                          onValueChange={(value) => setModuleForm({...moduleForm, type: value as Module['type']})}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="TEXT">Text Content</SelectItem>
                            <SelectItem value="VIDEO">Video</SelectItem>
                            <SelectItem value="DOCUMENT">Document</SelectItem>
                            <SelectItem value="QUIZ">Quiz</SelectItem>
                            <SelectItem value="SIGNATURE">Signature</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="estimatedMinutes">Estimated Minutes</Label>
                        <Input
                          id="estimatedMinutes"
                          type="number"
                          value={moduleForm.estimatedMinutes}
                          onChange={(e) => setModuleForm({...moduleForm, estimatedMinutes: parseInt(e.target.value) || 0})}
                        />
                      </div>
                    </div>

                    {/* Dynamic fields based on module type */}
                    {moduleForm.type === 'VIDEO' && (
                      <div>
                        <Label htmlFor="videoUrl">Video URL</Label>
                        <Input
                          id="videoUrl"
                          value={moduleForm.videoUrl}
                          onChange={(e) => setModuleForm({...moduleForm, videoUrl: e.target.value})}
                          placeholder="Enter video URL or upload file"
                        />
                      </div>
                    )}

                    {moduleForm.type === 'DOCUMENT' && (
                      <div>
                        <Label htmlFor="documentUrl">Document URL</Label>
                        <Input
                          id="documentUrl"
                          value={moduleForm.documentUrl}
                          onChange={(e) => setModuleForm({...moduleForm, documentUrl: e.target.value})}
                          placeholder="Enter document URL or upload file"
                        />
                      </div>
                    )}

                    {moduleForm.type === 'TEXT' && (
                      <div>
                        <Label htmlFor="content">Content</Label>
                        <Textarea
                          id="content"
                          value={moduleForm.content}
                          onChange={(e) => setModuleForm({...moduleForm, content: e.target.value})}
                          placeholder="Enter text content"
                          rows={6}
                        />
                      </div>
                    )}

                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setShowCreateModule(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleCreateModule}>
                        Create Module
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Modules List */}
            <div className="space-y-4">
              {course.modules.map((module, index) => (
                <Card key={module.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getModuleColor(module.type)}`}>
                          {getModuleIcon(module.type)}
                        </div>
                        <div>
                          <h3 className="font-medium">{module.title}</h3>
                          <p className="text-sm text-gray-600">{module.description}</p>
                          <div className="flex items-center space-x-4 mt-2">
                            <Badge variant="outline">{module.type}</Badge>
                            {module.isMandatory && <Badge variant="secondary">Mandatory</Badge>}
                            {module.estimatedMinutes && (
                              <span className="text-sm text-gray-500">
                                {module.estimatedMinutes} min
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <div className="cursor-move">
                          <GripVertical className="w-4 h-4 text-gray-400" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Course Settings</CardTitle>
                <CardDescription>Configure course properties and settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="courseTitle">Course Title</Label>
                  <Input id="courseTitle" value={course.title} />
                </div>
                <div>
                  <Label htmlFor="courseDescription">Description</Label>
                  <Textarea id="courseDescription" value={course.description} />
                </div>
                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="isPublished" checked={course.isPublished} />
                  <Label htmlFor="isPublished">Publish course</Label>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Course Analytics</CardTitle>
                <CardDescription>Track learner progress and engagement</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Analytics coming soon</h3>
                  <p className="text-gray-600">Detailed analytics and learner insights will be available here.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
