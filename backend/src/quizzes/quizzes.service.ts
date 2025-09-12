import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaClient, QuestionType, ProgressStatus } from '@prisma/client';

@Injectable()
export class QuizzesService {
  constructor(private prisma: PrismaClient) {}

  // Quiz Management (Organization Admin)
  async getQuizzes(organizationId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [quizzes, total] = await Promise.all([
      this.prisma.quiz.findMany({
        where: {
          module: {
            course: { organizationId },
          },
        },
        include: {
          module: {
            include: {
              course: { select: { id: true, title: true } },
            },
          },
          questions: {
            select: {
              id: true,
              questionText: true,
              type: true,
              order: true,
              points: true,
            },
          },
          attempts: {
            select: {
              id: true,
              userId: true,
              score: true,
              percentage: true,
              passed: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.quiz.count({
        where: {
          module: {
            course: { organizationId },
          },
        },
      }),
    ]);

    return {
      quizzes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async createQuiz(organizationId: string, data: {
    moduleId: string;
    title: string;
    description?: string;
    passingScore?: number;
    maxAttempts?: number;
    timeLimit?: number;
    shuffleQuestions?: boolean;
    shuffleAnswers?: boolean;
  }) {
    // Verify module belongs to organization
    const module = await this.prisma.module.findFirst({
      where: {
        id: data.moduleId,
        course: { organizationId },
      },
    });

    if (!module) {
      throw new NotFoundException('Module not found');
    }

    return this.prisma.quiz.create({
      data: {
        ...data,
        moduleId: data.moduleId,
      },
      include: {
        questions: true,
      },
    });
  }

  // Quiz Taking (Learners)
  async startQuizAttempt(quizId: string, userId: string) {
    // Check if quiz exists and user has access
    const quiz = await this.prisma.quiz.findFirst({
      where: {
        id: quizId,
        module: {
          course: {
            enrollments: {
              some: { userId },
            },
          },
        },
      },
      include: {
        attempts: {
          where: { userId },
          orderBy: { attemptNumber: 'desc' },
          take: 1,
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found or access denied');
    }

    // Check attempt limits
    const lastAttempt = quiz.attempts[0];
    if (lastAttempt && quiz.maxAttempts && lastAttempt.attemptNumber >= quiz.maxAttempts) {
      throw new ForbiddenException('Maximum attempts reached');
    }

    const attemptNumber = lastAttempt ? lastAttempt.attemptNumber + 1 : 1;

    // Create new attempt
    const attempt = await this.prisma.quizAttempt.create({
      data: {
        quizId,
        userId,
        attemptNumber,
        startedAt: new Date(),
      },
    });

    // Get questions (shuffled if needed)
    let questions = await this.prisma.question.findMany({
      where: { quizId },
      orderBy: { order: 'asc' },
    });

    if (quiz.shuffleQuestions) {
      questions = this.shuffleArray(questions);
    }

    return {
      attempt: {
        id: attempt.id,
        attemptNumber,
        startedAt: attempt.startedAt,
        timeLimit: quiz.timeLimit,
      },
      quiz: {
        id: quiz.id,
        title: quiz.title,
        description: quiz.description,
        timeLimit: quiz.timeLimit,
        maxAttempts: quiz.maxAttempts,
      },
      questions: questions.map(q => ({
        id: q.id,
        questionText: q.questionText,
        type: q.type,
        options: q.options,
        points: q.points,
        order: q.order,
        isRequired: q.isRequired,
      })),
    };
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // Get quiz for taking (without answers)
  async getQuizForTaking(quizId: string, userId: string) {
    const quiz = await this.prisma.quiz.findFirst({
      where: {
        id: quizId,
        isActive: true,
        module: {
          course: {
            enrollments: {
              some: { userId },
            },
          },
        },
      },
      include: {
        questions: {
          orderBy: { order: 'asc' },
        },
        attempts: {
          where: { userId },
          orderBy: { attemptNumber: 'desc' },
          take: 1,
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found or not accessible');
    }

    const lastAttempt = quiz.attempts[0];
    const attemptsUsed = lastAttempt?.attemptNumber || 0;
    const attemptsLeft = quiz.maxAttempts ? Math.max(0, quiz.maxAttempts - attemptsUsed) : Infinity;

    return {
      quiz: {
        id: quiz.id,
        title: quiz.title,
        description: quiz.description,
        timeLimit: quiz.timeLimit,
        maxAttempts: quiz.maxAttempts,
        passingScore: quiz.passingScore,
        attemptsUsed,
        attemptsLeft,
        canTake: attemptsLeft > 0,
      },
      questionsCount: quiz.questions.length,
      lastAttempt: lastAttempt ? {
        score: lastAttempt.score,
        percentage: lastAttempt.percentage,
        passed: lastAttempt.passed,
        completedAt: lastAttempt.completedAt,
      } : null,
    };
  }
}
