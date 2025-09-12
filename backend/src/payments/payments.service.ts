import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient, SubscriptionPlan, SubscriptionStatus } from '@prisma/client';
// Note: In a real implementation, you would install and import these packages:
// import Stripe from 'stripe';
// import Paystack from 'paystack-node';
// import Flutterwave from 'flutterwave-node';

@Injectable()
export class PaymentsService {
  // private stripe: Stripe;
  // private paystack: Paystack;
  // private flutterwave: any;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaClient,
  ) {
    // Initialize payment providers (commented out until packages are installed)
    /*
    this.stripe = new Stripe(this.configService.get<string>('payments.stripe.secretKey'), {
      apiVersion: '2023-10-16',
    });

    this.paystack = Paystack({
      secretKey: this.configService.get<string>('payments.paystack.secretKey'),
    });

    this.flutterwave = new Flutterwave(
      this.configService.get<string>('payments.flutterwave.secretKey'),
      this.configService.get<string>('payments.flutterwave.publicKey'),
    );
    */
  }

  // Subscription Management
  async createSubscription(
    organizationId: string,
    plan: SubscriptionPlan,
    paymentMethod: 'stripe' | 'paystack' | 'flutterwave',
    paymentMethodId?: string,
  ) {
    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    // Create or update subscription
    const subscription = await this.prisma.subscription.upsert({
      where: { organizationId },
      update: {
        plan,
        status: SubscriptionStatus.ACTIVE,
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
      create: {
        organizationId,
        plan,
        status: SubscriptionStatus.ACTIVE,
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        stripeCustomerId: paymentMethod === 'stripe' ? paymentMethodId : undefined,
        paystackCustomerId: paymentMethod === 'paystack' ? paymentMethodId : undefined,
        flutterwaveCustomerId: paymentMethod === 'flutterwave' ? paymentMethodId : undefined,
      },
    });

    return subscription;
  }

  async cancelSubscription(subscriptionId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { id: subscriptionId },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    // Cancel with payment provider
    // This would integrate with the specific payment provider

    // Update local subscription
    return this.prisma.subscription.update({
      where: { id: subscriptionId },
      data: {
        status: SubscriptionStatus.CANCELLED,
        cancelAtPeriodEnd: true,
      },
    });
  }

  // Payment Processing
  async processPayment(
    organizationId: string,
    amount: number,
    currency: string,
    paymentMethod: 'stripe' | 'paystack' | 'flutterwave',
    paymentData: any,
  ) {
    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    try {
      let paymentResult;

      switch (paymentMethod) {
        case 'stripe':
          paymentResult = await this.processStripePayment(amount, currency, paymentData);
          break;
        case 'paystack':
          paymentResult = await this.processPaystackPayment(amount, currency, paymentData);
          break;
        case 'flutterwave':
          paymentResult = await this.processFlutterwavePayment(amount, currency, paymentData);
          break;
        default:
          throw new BadRequestException('Unsupported payment method');
      }

      // Record payment in database
      const payment = await this.prisma.payment.create({
        data: {
          subscriptionId: organizationId, // This should be the actual subscription ID
          amount,
          currency,
          status: paymentResult.status,
          paymentMethod: paymentMethod,
          transactionId: paymentResult.transactionId,
          gateway: paymentMethod,
          gatewayData: paymentResult,
        },
      });

      return payment;
    } catch (error) {
      throw new BadRequestException(`Payment processing failed: ${error.message}`);
    }
  }

  private async processStripePayment(amount: number, currency: string, paymentData: any) {
    // Mock Stripe payment processing
    console.log('Processing Stripe payment:', { amount, currency, paymentData });

    // In a real implementation:
    // const paymentIntent = await this.stripe.paymentIntents.create({
    //   amount: amount * 100, // Convert to cents
    //   currency,
    //   payment_method: paymentData.paymentMethodId,
    //   confirm: true,
    // });

    return {
      status: 'completed',
      transactionId: `stripe_${Date.now()}`,
      amount,
      currency,
    };
  }

  private async processPaystackPayment(amount: number, currency: string, paymentData: any) {
    // Mock Paystack payment processing
    console.log('Processing Paystack payment:', { amount, currency, paymentData });

    // In a real implementation:
    // const response = await this.paystack.transaction.initialize({
    //   amount: amount * 100, // Convert to kobo
    //   email: paymentData.email,
    //   reference: paymentData.reference,
    // });

    return {
      status: 'completed',
      transactionId: `paystack_${Date.now()}`,
      amount,
      currency,
    };
  }

  private async processFlutterwavePayment(amount: number, currency: string, paymentData: any) {
    // Mock Flutterwave payment processing
    console.log('Processing Flutterwave payment:', { amount, currency, paymentData });

    // In a real implementation:
    // const payload = {
    //   tx_ref: paymentData.tx_ref,
    //   amount,
    //   currency,
    //   payment_options: 'card,mobilemoney,ussd',
    //   redirect_url: paymentData.redirect_url,
    //   customer: paymentData.customer,
    // };
    // const response = await this.flutterwave.charge(payload);

    return {
      status: 'completed',
      transactionId: `flutterwave_${Date.now()}`,
      amount,
      currency,
    };
  }

  // Webhook Handling
  async handleStripeWebhook(event: any) {
    switch (event.type) {
      case 'invoice.payment_succeeded':
        await this.handleSuccessfulPayment(event.data.object);
        break;
      case 'invoice.payment_failed':
        await this.handleFailedPayment(event.data.object);
        break;
      case 'customer.subscription.deleted':
        await this.handleSubscriptionCancelled(event.data.object);
        break;
    }

    return { received: true };
  }

  async handlePaystackWebhook(event: any) {
    switch (event.event) {
      case 'charge.success':
        await this.handleSuccessfulPayment(event.data);
        break;
      case 'charge.failed':
        await this.handleFailedPayment(event.data);
        break;
    }

    return { received: true };
  }

  async handleFlutterwaveWebhook(event: any) {
    switch (event.event) {
      case 'charge.completed':
        await this.handleSuccessfulPayment(event.data);
        break;
      case 'charge.failed':
        await this.handleFailedPayment(event.data);
        break;
    }

    return { received: true };
  }

  private async handleSuccessfulPayment(paymentData: any) {
    // Update payment status and subscription
    await this.prisma.payment.updateMany({
      where: { transactionId: paymentData.id },
      data: { status: 'completed' },
    });

    // Additional business logic for successful payments
    console.log('Payment successful:', paymentData);
  }

  private async handleFailedPayment(paymentData: any) {
    // Update payment status
    await this.prisma.payment.updateMany({
      where: { transactionId: paymentData.id },
      data: { status: 'failed' },
    });

    // Handle failed payment logic
    console.log('Payment failed:', paymentData);
  }

  private async handleSubscriptionCancelled(subscriptionData: any) {
    // Update subscription status
    await this.prisma.subscription.updateMany({
      where: { stripeCustomerId: subscriptionData.customer },
      data: { status: SubscriptionStatus.CANCELLED },
    });

    console.log('Subscription cancelled:', subscriptionData);
  }

  // Billing and Invoices
  async generateInvoice(subscriptionId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: {
        organization: true,
        payments: {
          where: { status: 'completed' },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    const invoice = await this.prisma.invoice.create({
      data: {
        subscriptionId,
        invoiceNumber: `INV-${Date.now()}`,
        amount: this.getPlanPrice(subscription.plan),
        currency: 'USD',
        status: 'paid',
        dueDate: subscription.currentPeriodEnd,
        paidAt: new Date(),
      },
    });

    return invoice;
  }

  async getInvoices(organizationId: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return this.prisma.invoice.findMany({
      where: {
        subscription: { organizationId },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  private getPlanPrice(plan: SubscriptionPlan): number {
    switch (plan) {
      case SubscriptionPlan.FREE_TRIAL:
        return 0;
      case SubscriptionPlan.BASIC:
        return 49;
      case SubscriptionPlan.PRO:
        return 99;
      case SubscriptionPlan.ENTERPRISE:
        return 299;
      default:
        return 0;
    }
  }

  // Analytics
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
      by: ['gateway'],
      _sum: { amount: true },
      _count: true,
      where: whereClause,
    });

    const totalRevenue = await this.prisma.payment.aggregate({
      _sum: { amount: true },
      where: whereClause,
    });

    return {
      byGateway: revenue,
      total: totalRevenue._sum.amount || 0,
    };
  }
}
