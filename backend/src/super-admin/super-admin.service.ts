import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient, SubscriptionStatus, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SuperAdminService {
  constructor(private prisma: PrismaClient) {}

  // Organization Management
  async getAllOrganizations(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [organizations, total] = await Promise.all([
      this.prisma.organization.findMany({
        skip,
        take: limit,
        include: {
          subscription: true,
          _count: {
            select: {
              users: true,
              courses: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.organization.count(),
    ]);

    return {
      organizations,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getOrganizationById(id: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
      include: {
        subscription: {
          include: {
            payments: true,
            invoices: true,
          },
        },
        users: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            isActive: true,
            createdAt: true,
          },
        },
        _count: {
          select: {
            courses: true,
            certificates: true,
            documents: true,
          },
        },
      },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return organization;
  }

  async createOrganization(data: {
    name: string;
    subdomain: string;
    domain?: string;
    contactEmail: string;
    contactPhone?: string;
    address?: string;
    subscriptionPlan: string;
  }) {
    const organization = await this.prisma.organization.create({
      data: {
        name: data.name,
        subdomain: data.subdomain,
        domain: data.domain,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,
        address: data.address,
        subscription: {
          create: {
            plan: data.subscriptionPlan as any,
            status: SubscriptionStatus.TRIAL,
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days trial
            trialEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          },
        },
      },
      include: {
        subscription: true,
      },
    });

    return organization;
  }

  async updateOrganization(id: string, data: Partial<{
    name: string;
    subdomain: string;
    domain: string;
    contactEmail: string;
    contactPhone: string;
    address: string;
    isActive: boolean;
    branding: any;
  }>) {
    const organization = await this.prisma.organization.update({
      where: { id },
      data,
      include: {
        subscription: true,
      },
    });

    return organization;
  }

  async suspendOrganization(id: string) {
    const organization = await this.prisma.organization.update({
      where: { id },
      data: { isActive: false },
    });

    await this.prisma.subscription.updateMany({
      where: { organizationId: id },
      data: { status: SubscriptionStatus.SUSPENDED },
    });

    return organization;
  }

  async reactivateOrganization(id: string) {
    const organization = await this.prisma.organization.update({
      where: { id },
      data: { isActive: true },
    });

    await this.prisma.subscription.updateMany({
      where: { organizationId: id },
      data: { status: SubscriptionStatus.ACTIVE },
    });

    return organization;
  }

  // Subscription Management
  async getAllSubscriptions(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [subscriptions, total] = await Promise.all([
      this.prisma.subscription.findMany({
        skip,
        take: limit,
        include: {
          organization: {
            select: {
              id: true,
              name: true,
              subdomain: true,
              contactEmail: true,
            },
          },
          payments: {
            orderBy: { createdAt: 'desc' },
            take: 5,
          },
          invoices: {
            orderBy: { createdAt: 'desc' },
            take: 5,
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.subscription.count(),
    ]);

    return {
      subscriptions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async updateSubscriptionStatus(id: string, status: SubscriptionStatus) {
    const subscription = await this.prisma.subscription.update({
      where: { id },
      data: { status },
    });

    return subscription;
  }

  async updateSubscriptionPlan(id: string, plan: string, features?: any) {
    const subscription = await this.prisma.subscription.update({
      where: { id },
      data: {
        plan: plan as any,
        features,
      },
    });

    return subscription;
  }

  // User Management
  async getAllUsers(page: number = 1, limit: number = 10, role?: UserRole) {
    const skip = (page - 1) * limit;

    const where = role ? { role } : {};

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        skip,
        take: limit,
        where,
        include: {
          organization: {
            select: {
              id: true,
              name: true,
              subdomain: true,
            },
          },
          _count: {
            select: {
              courseEnrollments: true,
              certificates: true,
              quizAttempts: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async createSuperAdmin(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) {
    const hashedPassword = await bcrypt.hash(data.password, 12);

    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
        role: UserRole.SUPER_ADMIN,
        isActive: true,
      },
    });

    return user;
  }

  async deactivateUser(id: string) {
    const user = await this.prisma.user.update({
      where: { id },
      data: { isActive: false },
    });

    return user;
  }

  async reactivateUser(id: string) {
    const user = await this.prisma.user.update({
      where: { id },
      data: { isActive: true },
    });

    return user;
  }

  // Analytics and Reports
  async getPlatformAnalytics() {
    const [
      totalOrganizations,
      activeOrganizations,
      totalUsers,
      activeUsers,
      totalCourses,
      totalCertificates,
      totalRevenue,
      subscriptionStats,
    ] = await Promise.all([
      this.prisma.organization.count(),
      this.prisma.organization.count({ where: { isActive: true } }),
      this.prisma.user.count(),
      this.prisma.user.count({ where: { isActive: true } }),
      this.prisma.course.count(),
      this.prisma.certificate.count(),
      this.prisma.payment.aggregate({
        _sum: { amount: true },
        where: { status: 'completed' },
      }),
      this.prisma.subscription.groupBy({
        by: ['status'],
        _count: true,
      }),
    ]);

    return {
      overview: {
        totalOrganizations,
        activeOrganizations,
        totalUsers,
        activeUsers,
        totalCourses,
        totalCertificates,
        totalRevenue: totalRevenue._sum.amount || 0,
      },
      subscriptions: subscriptionStats.reduce((acc, stat) => {
        acc[stat.status] = stat._count;
        return acc;
      }, {}),
    };
  }

  async getRevenueAnalytics(startDate?: Date, endDate?: Date) {
    const whereClause = {
      status: 'completed',
      ...(startDate && endDate && {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      }),
    };

    const revenue = await this.prisma.payment.groupBy({
      by: ['createdAt'],
      _sum: { amount: true },
      where: whereClause,
      orderBy: { createdAt: 'asc' },
    });

    return revenue;
  }

  async getUserGrowthAnalytics() {
    const userGrowth = await this.prisma.user.groupBy({
      by: ['createdAt'],
      _count: true,
      orderBy: { createdAt: 'asc' },
    });

    return userGrowth;
  }

  // System Health
  async getSystemHealth() {
    const [
      dbConnection,
      totalApiCalls,
      errorLogs,
      activeSessions,
    ] = await Promise.all([
      // Database connection check
      this.prisma.organization.findFirst().then(() => true).catch(() => false),
      // These would be implemented with proper monitoring/logging
      Promise.resolve(0), // Placeholder for API calls count
      Promise.resolve(0), // Placeholder for error logs count
      Promise.resolve(0), // Placeholder for active sessions count
    ]);

    return {
      database: {
        status: dbConnection ? 'healthy' : 'unhealthy',
        timestamp: new Date().toISOString(),
      },
      api: {
        status: 'healthy',
        totalCalls: totalApiCalls,
      },
      errors: {
        count: errorLogs,
        status: errorLogs > 100 ? 'warning' : 'healthy',
      },
      sessions: {
        active: activeSessions,
      },
    };
  }

  // Audit Logs
  async getAuditLogs(page: number = 1, limit: number = 50) {
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      this.prisma.superAdminAction.findMany({
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.superAdminAction.count(),
    ]);

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async logAction(
    userId: string,
    action: string,
    entityType: string,
    entityId: string,
    details?: any,
    ipAddress?: string,
    userAgent?: string,
  ) {
    const log = await this.prisma.superAdminAction.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        details,
        ipAddress,
        userAgent,
      },
    });

    return log;
  }
}
