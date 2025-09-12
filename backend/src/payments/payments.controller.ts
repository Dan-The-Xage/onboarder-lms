import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  Headers,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole, SubscriptionPlan } from '@prisma/client';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Payments')
@ApiBearerAuth('JWT-auth')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  // Subscription Management
  @Post('subscriptions')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ORG_ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create or update subscription' })
  @ApiResponse({ status: 201, description: 'Subscription created/updated successfully' })
  async createSubscription(
    @Request() req,
    @Body() data: {
      plan: SubscriptionPlan;
      paymentMethod: 'stripe' | 'paystack' | 'flutterwave';
      paymentMethodId?: string;
    },
  ) {
    return this.paymentsService.createSubscription(
      req.user.organizationId,
      data.plan,
      data.paymentMethod,
      data.paymentMethodId,
    );
  }

  @Post('subscriptions/:subscriptionId/cancel')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ORG_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel subscription' })
  @ApiResponse({ status: 200, description: 'Subscription cancelled successfully' })
  async cancelSubscription(@Param('subscriptionId') subscriptionId: string) {
    return this.paymentsService.cancelSubscription(subscriptionId);
  }

  // Payment Processing
  @Post('process')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ORG_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Process payment' })
  @ApiResponse({ status: 200, description: 'Payment processed successfully' })
  async processPayment(
    @Request() req,
    @Body() data: {
      amount: number;
      currency: string;
      paymentMethod: 'stripe' | 'paystack' | 'flutterwave';
      paymentData: any;
    },
  ) {
    return this.paymentsService.processPayment(
      req.user.organizationId,
      data.amount,
      data.currency,
      data.paymentMethod,
      data.paymentData,
    );
  }

  // Webhooks
  @Post('webhooks/stripe')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Handle Stripe webhooks' })
  @ApiResponse({ status: 200, description: 'Webhook processed successfully' })
  async handleStripeWebhook(
    @Body() event: any,
    @Headers('stripe-signature') signature: string,
  ) {
    // In production, verify the signature
    return this.paymentsService.handleStripeWebhook(event);
  }

  @Post('webhooks/paystack')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Handle Paystack webhooks' })
  @ApiResponse({ status: 200, description: 'Webhook processed successfully' })
  async handlePaystackWebhook(@Body() event: any) {
    return this.paymentsService.handlePaystackWebhook(event);
  }

  @Post('webhooks/flutterwave')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Handle Flutterwave webhooks' })
  @ApiResponse({ status: 200, description: 'Webhook processed successfully' })
  async handleFlutterwaveWebhook(@Body() event: any) {
    return this.paymentsService.handleFlutterwaveWebhook(event);
  }

  // Billing and Invoices
  @Post('subscriptions/:subscriptionId/invoice')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ORG_ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Generate invoice' })
  @ApiResponse({ status: 201, description: 'Invoice generated successfully' })
  async generateInvoice(@Param('subscriptionId') subscriptionId: string) {
    return this.paymentsService.generateInvoice(subscriptionId);
  }

  @Get('invoices')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ORG_ADMIN)
  @ApiOperation({ summary: 'Get organization invoices' })
  @ApiResponse({ status: 200, description: 'Invoices retrieved successfully' })
  async getInvoices(@Request() req) {
    return this.paymentsService.getInvoices(req.user.organizationId);
  }

  // Analytics (Super Admin only)
  @Get('analytics/revenue')
  @UseGuards(RolesGuard)
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get revenue analytics' })
  @ApiResponse({ status: 200, description: 'Revenue analytics retrieved successfully' })
  async getRevenueAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.paymentsService.getRevenueAnalytics(start, end);
  }

  // Public endpoints (no authentication required)
  @Get('plans')
  @ApiOperation({ summary: 'Get available subscription plans' })
  @ApiResponse({ status: 200, description: 'Plans retrieved successfully' })
  async getPlans() {
    return {
      plans: [
        {
          id: SubscriptionPlan.FREE_TRIAL,
          name: 'Free Trial',
          price: 0,
          currency: 'USD',
          interval: '14 days',
          features: [
            'Up to 5 users',
            'Limited modules',
            'Basic support',
            '14-day trial',
          ],
        },
        {
          id: SubscriptionPlan.BASIC,
          name: 'Basic',
          price: 49,
          currency: 'USD',
          interval: 'month',
          features: [
            'Up to 100 users',
            'All module types',
            'Email support',
            'Basic analytics',
          ],
        },
        {
          id: SubscriptionPlan.PRO,
          name: 'Professional',
          price: 99,
          currency: 'USD',
          interval: 'month',
          features: [
            'Unlimited users',
            'Custom branding',
            'Priority support',
            'Advanced analytics',
            'API access',
          ],
        },
        {
          id: SubscriptionPlan.ENTERPRISE,
          name: 'Enterprise',
          price: 299,
          currency: 'USD',
          interval: 'month',
          features: [
            'Everything in Pro',
            'Dedicated support',
            'Custom integrations',
            'SLA guarantee',
            'Advanced security',
          ],
        },
      ],
    };
  }

  @Post('create-payment-intent')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Create payment intent for client-side payment' })
  @ApiResponse({ status: 200, description: 'Payment intent created successfully' })
  async createPaymentIntent(@Body() data: {
    amount: number;
    currency: string;
    paymentMethod: 'stripe' | 'paystack' | 'flutterwave';
    metadata?: any;
  }) {
    // This would create a payment intent with the respective provider
    // For now, return mock data
    return {
      clientSecret: `mock_secret_${Date.now()}`,
      paymentIntentId: `mock_pi_${Date.now()}`,
      amount: data.amount,
      currency: data.currency,
      paymentMethod: data.paymentMethod,
    };
  }
}
