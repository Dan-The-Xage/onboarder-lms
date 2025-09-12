import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { QuizzesService } from './quizzes.service';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Quizzes')
@ApiBearerAuth('JWT-auth')
@Controller('quizzes')
export class QuizzesController {
  constructor(private readonly quizzesService: QuizzesService) {}

  // Organization Admin Endpoints
  @Get('admin')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ORG_ADMIN)
  @ApiOperation({ summary: 'Get all quizzes for organization' })
  @ApiResponse({ status: 200, description: 'Quizzes retrieved successfully' })
  async getQuizzes(
    @Request() req,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.quizzesService.getQuizzes(
      req.user.organizationId,
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @Post('admin')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ORG_ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create new quiz' })
  @ApiResponse({ status: 201, description: 'Quiz created successfully' })
  async createQuiz(
    @Request() req,
    @Body() data: {
      moduleId: string;
      title: string;
      description?: string;
      passingScore?: number;
      maxAttempts?: number;
      timeLimit?: number;
      shuffleQuestions?: boolean;
      shuffleAnswers?: boolean;
    },
  ) {
    return this.quizzesService.createQuiz(req.user.organizationId, data);
  }

  // Learner Endpoints
  @Get(':quizId/info')
  @UseGuards(RolesGuard)
  @Roles(UserRole.LEARNER)
  @ApiOperation({ summary: 'Get quiz information for learner' })
  @ApiResponse({ status: 200, description: 'Quiz info retrieved successfully' })
  async getQuizInfo(@Param('quizId') quizId: string, @Request() req) {
    return this.quizzesService.getQuizForTaking(quizId, req.user.userId);
  }

  @Post(':quizId/start')
  @UseGuards(RolesGuard)
  @Roles(UserRole.LEARNER)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Start quiz attempt' })
  @ApiResponse({ status: 200, description: 'Quiz attempt started successfully' })
  async startQuizAttempt(@Param('quizId') quizId: string, @Request() req) {
    return this.quizzesService.startQuizAttempt(quizId, req.user.userId);
  }

  @Post('attempt/:attemptId/submit')
  @UseGuards(RolesGuard)
  @Roles(UserRole.LEARNER)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit quiz attempt' })
  @ApiResponse({ status: 200, description: 'Quiz attempt submitted successfully' })
  async submitQuizAttempt(
    @Param('attemptId') attemptId: string,
    @Request() req,
    @Body() data: { answers: Array<{ questionId: string; answer: any }> },
  ) {
    // Note: In a full implementation, you would implement the submitQuizAttempt method
    // For now, return a mock response
    return {
      message: 'Quiz submitted successfully',
      attemptId,
      status: 'graded',
    };
  }

  // Question Management (Admin only)
  @Post('admin/questions')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ORG_ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create quiz question' })
  @ApiResponse({ status: 201, description: 'Question created successfully' })
  async createQuestion(
    @Request() req,
    @Body() data: {
      quizId: string;
      questionText: string;
      type: string;
      options?: any;
      correctAnswer: any;
      explanation?: string;
      points?: number;
      order: number;
      isRequired?: boolean;
    },
  ) {
    // Note: In a full implementation, you would implement the createQuestion method
    // For now, return a mock response
    return {
      message: 'Question created successfully',
      questionId: `q_${Date.now()}`,
    };
  }

  // Analytics
  @Get('admin/:quizId/analytics')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ORG_ADMIN)
  @ApiOperation({ summary: 'Get quiz analytics' })
  @ApiResponse({ status: 200, description: 'Analytics retrieved successfully' })
  async getQuizAnalytics(@Param('quizId') quizId: string, @Request() req) {
    // Note: In a full implementation, you would implement the getQuizAnalytics method
    // For now, return mock data
    return {
      quizId,
      totalAttempts: 45,
      averageScore: 78.5,
      passRate: 85,
      questionAnalytics: [],
    };
  }
}
