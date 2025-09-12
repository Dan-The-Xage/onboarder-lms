import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { OrganizationAdminService } from './organization-admin.service';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole, ModuleType } from '@prisma/client';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Organization Admin')
@ApiBearerAuth('JWT-auth')
@Controller('organization-admin')
@UseGuards(RolesGuard)
@Roles(UserRole.ORG_ADMIN)
export class OrganizationAdminController {
  constructor(private readonly orgAdminService: OrganizationAdminService) {}

  // Dashboard
  @Get('dashboard')
  @ApiOperation({ summary: 'Get organization admin dashboard data' })
  @ApiResponse({ status: 200, description: 'Dashboard data retrieved successfully' })
  async getDashboard(@Request() req) {
    return this.orgAdminService.getDashboardAnalytics(req.user.organizationId);
  }

  // Course Management
  @Get('courses')
  @ApiOperation({ summary: 'Get all courses for organization' })
  @ApiResponse({ status: 200, description: 'Courses retrieved successfully' })
  async getCourses(
    @Request() req,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.orgAdminService.getCourses(
      req.user.organizationId,
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @Post('courses')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create new course' })
  @ApiResponse({ status: 201, description: 'Course created successfully' })
  async createCourse(
    @Request() req,
    @Body() data: {
      title: string;
      description?: string;
      isMandatory?: boolean;
      estimatedHours?: number;
      deadlineDays?: number;
    },
  ) {
    return this.orgAdminService.createCourse(req.user.organizationId, data);
  }

  @Put('courses/:courseId')
  @ApiOperation({ summary: 'Update course' })
  @ApiResponse({ status: 200, description: 'Course updated successfully' })
  async updateCourse(
    @Request() req,
    @Param('courseId') courseId: string,
    @Body() data: Partial<{
      title: string;
      description: string;
      isMandatory: boolean;
      estimatedHours: number;
      deadlineDays: number;
      isPublished: boolean;
    }>,
  ) {
    return this.orgAdminService.updateCourse(courseId, req.user.organizationId, data);
  }

  @Delete('courses/:courseId')
  @ApiOperation({ summary: 'Delete course' })
  @ApiResponse({ status: 200, description: 'Course deleted successfully' })
  async deleteCourse(@Request() req, @Param('courseId') courseId: string) {
    return this.orgAdminService.deleteCourse(courseId, req.user.organizationId);
  }

  @Get('courses/:courseId/analytics')
  @ApiOperation({ summary: 'Get course analytics' })
  @ApiResponse({ status: 200, description: 'Course analytics retrieved successfully' })
  async getCourseAnalytics(@Request() req, @Param('courseId') courseId: string) {
    return this.orgAdminService.getCourseAnalytics(courseId, req.user.organizationId);
  }

  // Module Management
  @Post('courses/:courseId/modules')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create module in course' })
  @ApiResponse({ status: 201, description: 'Module created successfully' })
  async createModule(
    @Request() req,
    @Param('courseId') courseId: string,
    @Body() data: {
      title: string;
      description?: string;
      type: ModuleType;
      order: number;
      isMandatory?: boolean;
      estimatedMinutes?: number;
      content?: any;
      videoUrl?: string;
      documentUrl?: string;
      settings?: any;
    },
  ) {
    return this.orgAdminService.createModule(courseId, req.user.organizationId, data);
  }

  @Put('modules/:moduleId')
  @ApiOperation({ summary: 'Update module' })
  @ApiResponse({ status: 200, description: 'Module updated successfully' })
  async updateModule(
    @Request() req,
    @Param('moduleId') moduleId: string,
    @Body() data: Partial<{
      title: string;
      description: string;
      type: ModuleType;
      order: number;
      isMandatory: boolean;
      estimatedMinutes: number;
      content: any;
      videoUrl: string;
      documentUrl: string;
      settings: any;
    }>,
  ) {
    return this.orgAdminService.updateModule(moduleId, req.user.organizationId, data);
  }

  @Delete('modules/:moduleId')
  @ApiOperation({ summary: 'Delete module' })
  @ApiResponse({ status: 200, description: 'Module deleted successfully' })
  async deleteModule(@Request() req, @Param('moduleId') moduleId: string) {
    return this.orgAdminService.deleteModule(moduleId, req.user.organizationId);
  }

  // User Management
  @Get('users')
  @ApiOperation({ summary: 'Get all users in organization' })
  @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
  async getUsers(
    @Request() req,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.orgAdminService.getUsers(
      req.user.organizationId,
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @Post('users/invite')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Invite user to organization' })
  @ApiResponse({ status: 201, description: 'User invited successfully' })
  async inviteUser(
    @Request() req,
    @Body() data: {
      email: string;
      firstName: string;
      lastName: string;
      role?: UserRole;
    },
  ) {
    return this.orgAdminService.inviteUser(req.user.organizationId, data);
  }

  @Post('courses/:courseId/enroll/:userId')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Enroll user in course' })
  @ApiResponse({ status: 201, description: 'User enrolled successfully' })
  async enrollUserInCourse(
    @Request() req,
    @Param('courseId') courseId: string,
    @Param('userId') userId: string,
  ) {
    return this.orgAdminService.enrollUserInCourse(courseId, userId, req.user.organizationId);
  }

  // Learner Progress
  @Get('progress')
  @ApiOperation({ summary: 'Get learner progress' })
  @ApiResponse({ status: 200, description: 'Progress data retrieved successfully' })
  async getLearnerProgress(
    @Request() req,
    @Query('userId') userId?: string,
    @Query('courseId') courseId?: string,
  ) {
    return this.orgAdminService.getLearnerProgress(req.user.organizationId, userId, courseId);
  }

  // Documents
  @Get('documents')
  @ApiOperation({ summary: 'Get all documents' })
  @ApiResponse({ status: 200, description: 'Documents retrieved successfully' })
  async getDocuments(@Request() req) {
    return this.orgAdminService.getDocuments(req.user.organizationId);
  }

  @Post('documents')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create document' })
  @ApiResponse({ status: 201, description: 'Document created successfully' })
  async createDocument(
    @Request() req,
    @Body() data: {
      title: string;
      description?: string;
      fileUrl: string;
      fileType: string;
      fileSize: number;
      isRequired?: boolean;
      isTemplate?: boolean;
    },
  ) {
    return this.orgAdminService.createDocument(req.user.organizationId, data);
  }

  // Certificates
  @Get('certificates')
  @ApiOperation({ summary: 'Get all certificates' })
  @ApiResponse({ status: 200, description: 'Certificates retrieved successfully' })
  async getCertificates(@Request() req) {
    return this.orgAdminService.getCertificates(req.user.organizationId);
  }
}
