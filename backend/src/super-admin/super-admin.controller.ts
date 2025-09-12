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
import { SuperAdminService } from './super-admin.service';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole, SubscriptionStatus } from '@prisma/client';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Super Admin')
@ApiBearerAuth('JWT-auth')
@Controller('super-admin')
@UseGuards(RolesGuard)
@Roles(UserRole.SUPER_ADMIN)
export class SuperAdminController {
  constructor(private readonly superAdminService: SuperAdminService) {}

  // Organization Management
  @Get('organizations')
  @ApiOperation({ summary: 'Get all organizations' })
  @ApiResponse({ status: 200, description: 'Organizations retrieved successfully' })
  async getAllOrganizations(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.superAdminService.getAllOrganizations(
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @Get('organizations/:id')
  @ApiOperation({ summary: 'Get organization by ID' })
  @ApiResponse({ status: 200, description: 'Organization retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  async getOrganizationById(@Param('id') id: string) {
    return this.superAdminService.getOrganizationById(id);
  }

  @Post('organizations')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create new organization' })
  @ApiResponse({ status: 201, description: 'Organization created successfully' })
  async createOrganization(@Body() data: {
    name: string;
    subdomain: string;
    domain?: string;
    contactEmail: string;
    contactPhone?: string;
    address?: string;
    subscriptionPlan: string;
  }) {
    return this.superAdminService.createOrganization(data);
  }

  @Put('organizations/:id')
  @ApiOperation({ summary: 'Update organization' })
  @ApiResponse({ status: 200, description: 'Organization updated successfully' })
  async updateOrganization(
    @Param('id') id: string,
    @Body() data: Partial<{
      name: string;
      subdomain: string;
      domain: string;
      contactEmail: string;
      contactPhone: string;
      address: string;
      isActive: boolean;
      branding: any;
    }>,
  ) {
    return this.superAdminService.updateOrganization(id, data);
  }

  @Post('organizations/:id/suspend')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Suspend organization' })
  @ApiResponse({ status: 200, description: 'Organization suspended successfully' })
  async suspendOrganization(@Param('id') id: string, @Request() req) {
    const result = await this.superAdminService.suspendOrganization(id);
    await this.superAdminService.logAction(
      req.user.userId,
      'suspend_organization',
      'organization',
      id,
      { organizationName: result.name },
    );
    return result;
  }

  @Post('organizations/:id/reactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reactivate organization' })
  @ApiResponse({ status: 200, description: 'Organization reactivated successfully' })
  async reactivateOrganization(@Param('id') id: string, @Request() req) {
    const result = await this.superAdminService.reactivateOrganization(id);
    await this.superAdminService.logAction(
      req.user.userId,
      'reactivate_organization',
      'organization',
      id,
      { organizationName: result.name },
    );
    return result;
  }

  // Subscription Management
  @Get('subscriptions')
  @ApiOperation({ summary: 'Get all subscriptions' })
  @ApiResponse({ status: 200, description: 'Subscriptions retrieved successfully' })
  async getAllSubscriptions(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.superAdminService.getAllSubscriptions(
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @Put('subscriptions/:id/status')
  @ApiOperation({ summary: 'Update subscription status' })
  @ApiResponse({ status: 200, description: 'Subscription status updated successfully' })
  async updateSubscriptionStatus(
    @Param('id') id: string,
    @Body() data: { status: SubscriptionStatus },
  ) {
    return this.superAdminService.updateSubscriptionStatus(id, data.status);
  }

  @Put('subscriptions/:id/plan')
  @ApiOperation({ summary: 'Update subscription plan' })
  @ApiResponse({ status: 200, description: 'Subscription plan updated successfully' })
  async updateSubscriptionPlan(
    @Param('id') id: string,
    @Body() data: { plan: string; features?: any },
  ) {
    return this.superAdminService.updateSubscriptionPlan(id, data.plan, data.features);
  }

  // User Management
  @Get('users')
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
  async getAllUsers(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('role') role?: UserRole,
  ) {
    return this.superAdminService.getAllUsers(
      parseInt(page, 10),
      parseInt(limit, 10),
      role,
    );
  }

  @Post('super-admins')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create super admin user' })
  @ApiResponse({ status: 201, description: 'Super admin created successfully' })
  async createSuperAdmin(@Body() data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) {
    return this.superAdminService.createSuperAdmin(data);
  }

  @Post('users/:id/deactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deactivate user' })
  @ApiResponse({ status: 200, description: 'User deactivated successfully' })
  async deactivateUser(@Param('id') id: string, @Request() req) {
    const result = await this.superAdminService.deactivateUser(id);
    await this.superAdminService.logAction(
      req.user.userId,
      'deactivate_user',
      'user',
      id,
      { userEmail: result.email },
    );
    return result;
  }

  @Post('users/:id/reactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reactivate user' })
  @ApiResponse({ status: 200, description: 'User reactivated successfully' })
  async reactivateUser(@Param('id') id: string, @Request() req) {
    const result = await this.superAdminService.reactivateUser(id);
    await this.superAdminService.logAction(
      req.user.userId,
      'reactivate_user',
      'user',
      id,
      { userEmail: result.email },
    );
    return result;
  }

  // Analytics and Reports
  @Get('analytics/overview')
  @ApiOperation({ summary: 'Get platform analytics overview' })
  @ApiResponse({ status: 200, description: 'Analytics retrieved successfully' })
  async getPlatformAnalytics() {
    return this.superAdminService.getPlatformAnalytics();
  }

  @Get('analytics/revenue')
  @ApiOperation({ summary: 'Get revenue analytics' })
  @ApiResponse({ status: 200, description: 'Revenue analytics retrieved successfully' })
  async getRevenueAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.superAdminService.getRevenueAnalytics(start, end);
  }

  @Get('analytics/users')
  @ApiOperation({ summary: 'Get user growth analytics' })
  @ApiResponse({ status: 200, description: 'User growth analytics retrieved successfully' })
  async getUserGrowthAnalytics() {
    return this.superAdminService.getUserGrowthAnalytics();
  }

  // System Health
  @Get('system/health')
  @ApiOperation({ summary: 'Get system health status' })
  @ApiResponse({ status: 200, description: 'System health retrieved successfully' })
  async getSystemHealth() {
    return this.superAdminService.getSystemHealth();
  }

  // Audit Logs
  @Get('audit-logs')
  @ApiOperation({ summary: 'Get audit logs' })
  @ApiResponse({ status: 200, description: 'Audit logs retrieved successfully' })
  async getAuditLogs(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '50',
  ) {
    return this.superAdminService.getAuditLogs(
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  // Dashboard data for Super Admin
  @Get('dashboard')
  @ApiOperation({ summary: 'Get Super Admin dashboard data' })
  @ApiResponse({ status: 200, description: 'Dashboard data retrieved successfully' })
  async getDashboardData() {
    const [analytics, recentOrganizations, recentUsers, systemHealth] = await Promise.all([
      this.superAdminService.getPlatformAnalytics(),
      this.superAdminService.getAllOrganizations(1, 5),
      this.superAdminService.getAllUsers(1, 5),
      this.superAdminService.getSystemHealth(),
    ]);

    return {
      analytics,
      recentOrganizations: recentOrganizations.organizations,
      recentUsers: recentUsers.users,
      systemHealth,
    };
  }
}
