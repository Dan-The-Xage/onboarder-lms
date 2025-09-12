import { Module } from '@nestjs/common';
import { OrganizationAdminService } from './organization-admin.service';
import { OrganizationAdminController } from './organization-admin.controller';

@Module({
  providers: [OrganizationAdminService],
  controllers: [OrganizationAdminController]
})
export class OrganizationAdminModule {}
