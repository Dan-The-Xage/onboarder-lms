import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaClient, ModuleType, ProgressStatus, UserRole } from '@prisma/client';

@Injectable()
export class OrganizationAdminService {
  constructor(private prisma: PrismaClient) {}

  // Course Management
  async getCourses(organizationId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [courses, total] = await Promise.all([
      this.prisma.course.findMany({
        where: { organizationId },
        skip,
        take: limit,
        include: {
          modules: {
            include: {
              _count: { select: { learnerProgress: true } },
            },
          },
          enrollments: {
            include: {
              user: { select: { id: true, firstName: true, lastName: true, email: true } },
            },
          },
          _count: {
            select: {
              enrollments: true,
              certificates: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.course.count({ where: { organizationId } }),
    ]);

    return {
      courses,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async createCourse(organizationId: string, data: {
    title: string;
    description?: string;
    isMandatory?: boolean;
    estimatedHours?: number;
    deadlineDays?: number;
  }) {
    return this.prisma.course.create({
      data: {
        ...data,
        organizationId,
        isPublished: false,
      },
      include: {
        modules: true,
      },
    });
  }

  async updateCourse(courseId: string, organizationId: string, data: Partial<{
    title: string;
    description: string;
    isMandatory: boolean;
    estimatedHours: number;
    deadlineDays: number;
    isPublished: boolean;
  }>) {
    const course = await this.prisma.course.findFirst({
      where: { id: courseId, organizationId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    return this.prisma.course.update({
      where: { id: courseId },
      data,
      include: {
        modules: true,
        enrollments: true,
      },
    });
  }

  async deleteCourse(courseId: string, organizationId: string) {
    const course = await this.prisma.course.findFirst({
      where: { id: courseId, organizationId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    return this.prisma.course.delete({
      where: { id: courseId },
    });
  }
}
