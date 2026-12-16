import { Controller, Get } from '@nestjs/common';
import { AdminManagementService } from './admin-management.service';

@Controller('cms')
export class CmsController {
  constructor(private readonly mgmt: AdminManagementService) {}

  @Get()
  listPublished() {
    return this.mgmt.listPublishedCms();
  }
}
