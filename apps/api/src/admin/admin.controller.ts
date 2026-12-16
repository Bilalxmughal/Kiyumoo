import {
  Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Put, Query, UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminManagementService } from './admin-management.service';
import {
  CreateCategoryDto, CreateCmsItemDto, CreateRoleDto, ListQueryDto, PERMISSIONS, ReviewDto,
  SetMemberDto, UpdateBrandDto, UpdateCategoryDto, UpdateCmsItemDto, UpdateProductDto, UpdateRoleDto,
} from './admin.dto';
import { JwtAuthGuard, JwtUser } from '../auth/jwt-auth.guard';
import { PermissionGuard, RequirePermission } from '../auth/permission.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class AdminController {
  constructor(
    private readonly svc: AdminService,
    private readonly mgmt: AdminManagementService,
  ) {}

  @Get('me')
  @RequirePermission('any')
  me(@CurrentUser() user: JwtUser) {
    return this.svc.me(user);
  }

  @Get('dashboard')
  @RequirePermission('dashboard:view')
  dashboard(@CurrentUser() user: JwtUser) {
    return this.mgmt.dashboard(user.accessToken);
  }

  @Get('merchant-applications')
  @RequirePermission('applications:view')
  listApplications(@CurrentUser() user: JwtUser, @Query() q: ListQueryDto) {
    return this.svc.listApplications(user.accessToken, q.status);
  }

  @Patch('merchant-applications/:id')
  @RequirePermission('applications:approve')
  reviewApplication(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtUser,
    @Body() dto: ReviewDto,
  ) {
    return this.svc.reviewApplication(id, user.id, user.accessToken, dto);
  }

  @Get('brands')
  @RequirePermission('brands:view')
  listBrands(@CurrentUser() user: JwtUser, @Query() q: ListQueryDto) {
    return this.mgmt.listBrands(user.accessToken, q);
  }

  @Patch('brands/:id')
  @RequirePermission('brands:update')
  updateBrand(@CurrentUser() user: JwtUser, @Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateBrandDto) {
    return this.mgmt.updateBrand(user.accessToken, id, dto);
  }

  @Get('products')
  @RequirePermission('catalogue:view')
  listProducts(@CurrentUser() user: JwtUser, @Query() q: ListQueryDto) {
    return this.mgmt.listProducts(user.accessToken, q);
  }

  @Patch('products/:id')
  @RequirePermission('catalogue:update')
  updateProduct(@CurrentUser() user: JwtUser, @Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateProductDto) {
    return this.mgmt.updateProduct(user.accessToken, id, dto);
  }

  @Get('categories')
  @RequirePermission('categories:view')
  listCategories(@CurrentUser() user: JwtUser) {
    return this.mgmt.listCategories(user.accessToken);
  }

  @Post('categories')
  @RequirePermission('categories:create')
  createCategory(@CurrentUser() user: JwtUser, @Body() dto: CreateCategoryDto) {
    return this.mgmt.createCategory(user.accessToken, dto);
  }

  @Patch('categories/:id')
  @RequirePermission('categories:update')
  updateCategory(@CurrentUser() user: JwtUser, @Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateCategoryDto) {
    return this.mgmt.updateCategory(user.accessToken, id, dto);
  }

  @Delete('categories/:id')
  @RequirePermission('categories:delete')
  deleteCategory(@CurrentUser() user: JwtUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.mgmt.deleteCategory(user.accessToken, id);
  }

  @Get('cms')
  @RequirePermission('cms:view')
  listCms(@CurrentUser() user: JwtUser) {
    return this.mgmt.listCms(user.accessToken);
  }

  @Post('cms')
  @RequirePermission('cms:create')
  createCms(@CurrentUser() user: JwtUser, @Body() dto: CreateCmsItemDto) {
    return this.mgmt.createCms(user.accessToken, dto);
  }

  @Patch('cms/:id')
  @RequirePermission('cms:update')
  updateCms(@CurrentUser() user: JwtUser, @Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateCmsItemDto) {
    return this.mgmt.updateCms(user.accessToken, id, dto);
  }

  @Delete('cms/:id')
  @RequirePermission('cms:delete')
  deleteCms(@CurrentUser() user: JwtUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.mgmt.deleteCms(user.accessToken, id);
  }

  @Get('users')
  @RequirePermission('users:view')
  listUsers(@CurrentUser() user: JwtUser, @Query() q: ListQueryDto) {
    return this.mgmt.listUsers(user.accessToken, q);
  }

  @Get('permissions')
  @RequirePermission('superadmin')
  listPermissions() {
    return PERMISSIONS;
  }

  @Get('roles')
  @RequirePermission('superadmin')
  listRoles(@CurrentUser() user: JwtUser) {
    return this.mgmt.listRoles(user.accessToken);
  }

  @Post('roles')
  @RequirePermission('superadmin')
  createRole(@CurrentUser() user: JwtUser, @Body() dto: CreateRoleDto) {
    return this.mgmt.createRole(user.accessToken, dto);
  }

  @Patch('roles/:id')
  @RequirePermission('superadmin')
  updateRole(@CurrentUser() user: JwtUser, @Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateRoleDto) {
    return this.mgmt.updateRole(user.accessToken, id, dto);
  }

  @Delete('roles/:id')
  @RequirePermission('superadmin')
  deleteRole(@CurrentUser() user: JwtUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.mgmt.deleteRole(user.accessToken, id);
  }

  @Get('members')
  @RequirePermission('superadmin')
  listMembers(@CurrentUser() user: JwtUser) {
    return this.mgmt.listMembers(user.accessToken);
  }

  @Put('members/:userId')
  @RequirePermission('superadmin')
  setMember(@CurrentUser() user: JwtUser, @Param('userId', ParseUUIDPipe) userId: string, @Body() dto: SetMemberDto) {
    return this.mgmt.setMember(user.accessToken, userId, dto.role_id);
  }

  @Delete('members/:userId')
  @RequirePermission('superadmin')
  removeMember(@CurrentUser() user: JwtUser, @Param('userId', ParseUUIDPipe) userId: string) {
    return this.mgmt.removeMember(user.accessToken, userId);
  }

  @Get('audit-logs')
  @RequirePermission('audit:view')
  listAudit(@CurrentUser() user: JwtUser, @Query() q: ListQueryDto) {
    return this.mgmt.listAudit(user.accessToken, q);
  }
}
