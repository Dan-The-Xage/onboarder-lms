# Onboarder LMS SaaS

A comprehensive multi-tenant Learning Management System (LMS) designed for employee onboarding and training. Built with modern technologies for scalability, security, and ease of use.

![Onboarder LMS](https://img.shields.io/badge/LMS-SaaS-blue?style=for-the-badge)
![Multi-Tenant](https://img.shields.io/badge/Multi--Tenant-Ready-green?style=for-the-badge)
![Production Ready](https://img.shields.io/badge/Production-Ready-red?style=for-the-badge)

## 🚀 Features

### Core Functionality
- **Multi-Tenant Architecture**: Complete organization isolation and management
- **Role-Based Access Control**: Super Admin, Organization Admin, and Learner roles
- **Course Management**: Create and manage interactive courses with multiple content types
- **Assessment System**: Comprehensive quiz and assessment capabilities
- **Progress Tracking**: Real-time learner progress monitoring and analytics
- **Certificate Generation**: Automated certificate creation and verification
- **Document Signing**: Digital signature capabilities for compliance

### Payment Integration
- **Multiple Gateways**: Stripe, Paystack, and Flutterwave support
- **Subscription Management**: Flexible pricing plans and billing cycles
- **Invoice Generation**: Automated invoice and receipt management
- **Revenue Analytics**: Comprehensive financial reporting

### Advanced Features
- **Real-time Analytics**: Platform and course performance metrics
- **Mobile Responsive**: Works seamlessly on all devices
- **API-First Design**: Complete REST API for integrations
- **Audit Trails**: Complete activity logging for compliance
- **GDPR Compliant**: Built-in data protection and privacy features

## 🏗️ Architecture

### Tech Stack
- **Frontend**: Next.js 15, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: NestJS, TypeScript, Prisma ORM
- **Database**: SQLite (development) / PostgreSQL (production)
- **Authentication**: JWT with role-based access control
- **Payments**: Stripe, Paystack, Flutterwave integration

### Project Structure
```
Onboarder/
├── frontend/              # Next.js application
│   ├── src/
│   │   ├── app/          # App router pages
│   │   ├── components/   # Reusable UI components
│   │   └── lib/          # Utilities and configurations
├── backend/               # NestJS API server
│   ├── src/
│   │   ├── auth/         # Authentication module
│   │   ├── super-admin/  # Super Admin functionality
│   │   ├── organization-admin/  # Org Admin features
│   │   ├── payments/     # Payment processing
│   │   ├── quizzes/      # Quiz system
│   │   └── config/       # Configuration files
│   └── prisma/           # Database schema
└── shared/               # Shared utilities (future use)
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Git
- SQLite (for development) or PostgreSQL (for production)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/onboarder-lms.git
   cd onboarder-lms
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   # Copy environment variables
   cp .env.example .env
   # Generate Prisma client and run migrations
   npx prisma generate
   npx prisma migrate dev --name init
   # Start development server
   npm run start:dev
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   # Start development server
   npm run dev
   ```

4. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - API Documentation: http://localhost:3001/api

## 📋 User Roles

### Super Admin
- Manage multiple organizations/tenants
- Platform-wide analytics and reporting
- Subscription and billing management
- System health monitoring
- User and organization management

### Organization Admin
- Create and manage courses
- Invite and manage learners
- Monitor learner progress
- Generate reports and analytics
- Customize organization branding

### Learner
- Access assigned courses and modules
- Complete interactive content
- Take quizzes and assessments
- Track personal progress
- Download certificates

## 🎓 Course Features

### Content Types
- **Text Content**: Rich text with formatting and media
- **Video Content**: Upload or embed videos with progress tracking
- **Documents**: PDF, DOCX with built-in viewer
- **Quizzes**: Multiple question types with auto-grading
- **Signature Fields**: Digital signature collection

### Assessment System
- Multiple choice, true/false, short answer questions
- File upload capabilities
- Time limits and attempt restrictions
- Automatic grading with detailed feedback
- Performance analytics and reporting

## 💳 Subscription Plans

### Free Trial
- 14-day trial period
- Up to 5 users
- Basic course creation
- Email support

### Basic Plan ($49/month)
- Up to 100 users
- All course content types
- Basic analytics
- Email support

### Professional Plan ($99/month)
- Unlimited users
- Custom branding
- Advanced analytics
- Priority support
- API access

### Enterprise Plan ($299/month)
- Everything in Professional
- Dedicated support
- Custom integrations
- SLA guarantee
- Advanced security features

## 🔧 API Documentation

Complete API documentation is available at `/api` when the backend is running. The API includes:

- Authentication endpoints
- Organization management
- Course and module management
- User management
- Payment processing
- Quiz and assessment management
- Analytics and reporting

## 🗄️ Database Schema

The application uses Prisma ORM with a comprehensive database schema including:

- Users with role-based permissions
- Organizations with tenant isolation
- Courses, modules, and lessons
- Quizzes, questions, and attempts
- Certificates and achievements
- Payment and subscription management
- Audit logs and activity tracking

## 🔒 Security Features

- JWT-based authentication
- Role-based access control (RBAC)
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- GDPR compliance features
- Data encryption at rest
- Secure password hashing

## 📊 Analytics & Reporting

### Platform Analytics
- User engagement metrics
- Course completion rates
- Revenue and subscription analytics
- System performance monitoring

### Course Analytics
- Learner progress tracking
- Assessment performance
- Completion rates by module
- Time spent on content

### Business Intelligence
- Revenue forecasting
- User growth trends
- Feature usage analytics
- ROI measurement

## 🚀 Deployment

### Environment Variables
Create `.env` files in both frontend and backend directories:

```bash
# Backend .env
DATABASE_URL="postgresql://username:password@localhost:5432/onboarder_db"
JWT_SECRET="your-super-secret-jwt-key"
STRIPE_SECRET_KEY="sk_live_..."
PAYSTACK_SECRET_KEY="sk_live_..."
NODE_ENV="production"

# Frontend .env.local
NEXT_PUBLIC_API_URL="https://api.yourdomain.com"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_live_..."
```

### Production Deployment
1. Set up PostgreSQL database
2. Configure environment variables
3. Build and deploy backend
4. Build and deploy frontend
5. Set up SSL certificates
6. Configure domain and DNS
7. Set up monitoring and logging

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support and questions:
- Email: support@onboarder.com
- Documentation: [docs.onboarder.com](https://docs.onboarder.com)
- Issues: [GitHub Issues](https://github.com/yourusername/onboarder-lms/issues)

## 🙏 Acknowledgments

- Built with [NestJS](https://nestjs.com/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- UI Components from [shadcn/ui](https://ui.shadcn.com/)
- Database ORM: [Prisma](https://prisma.io/)

---

**Onboarder LMS SaaS** - Transforming employee onboarding through innovative technology. 🚀
