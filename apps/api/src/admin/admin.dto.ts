import { Type } from 'class-transformer';
import {
  ArrayUnique, IsArray, IsBoolean, IsIn, IsISO8601, IsInt, IsNumber, IsOptional, IsString,
  IsUUID, Matches, Max, MaxLength, Min, MinLength, ValidateIf,
} from 'class-validator';

export const PERMISSIONS = [
  'dashboard:view',
  'applications:view', 'applications:approve',
  'brands:view', 'brands:update',
  'catalogue:view', 'catalogue:update',
  'categories:view', 'categories:create', 'categories:update', 'categories:delete',
  'cms:view', 'cms:create', 'cms:update', 'cms:delete',
  'users:view',
  'audit:view',
];

export class ListQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  page = 1;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100)
  limit = 20;

  @IsOptional() @IsString() @MaxLength(100)
  search?: string;

  @IsOptional() @IsString() @MaxLength(30)
  status?: string;
}

export class UpdateBrandDto {
  @IsOptional() @IsIn(['pending', 'approved', 'suspended'])
  status?: 'pending' | 'approved' | 'suspended';

  @IsOptional() @IsBoolean()
  is_verified?: boolean;

  @IsOptional() @IsNumber({ maxDecimalPlaces: 2 }) @Min(0) @Max(99.99)
  cashback_pct?: number;

  @IsOptional() @IsString() @MinLength(1) @MaxLength(120)
  name?: string;

  @ValidateIf((_, v) => v !== undefined && v !== null) @IsString() @MaxLength(2000)
  description?: string | null;

  @ValidateIf((_, v) => v !== undefined && v !== null) @IsString() @MaxLength(100)
  city?: string | null;
}

export class UpdateProductDto {
  @IsOptional() @IsBoolean()
  admin_hidden?: boolean;

  @ValidateIf((_, v) => v !== undefined && v !== null) @IsUUID()
  category_id?: string | null;
}

export class CreateCategoryDto {
  @IsString() @MinLength(1) @MaxLength(120)
  name!: string;

  @IsString() @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/) @MaxLength(120)
  slug!: string;

  @ValidateIf((_, v) => v !== undefined && v !== null) @IsUUID()
  parent_id?: string | null;

  @ValidateIf((_, v) => v !== undefined && v !== null) @Matches(/^https:\/\//) @MaxLength(2000)
  image_url?: string | null;

  @IsOptional() @IsInt()
  sort_order?: number;
}

export class UpdateCategoryDto {
  @IsOptional() @IsString() @MinLength(1) @MaxLength(120)
  name?: string;

  @IsOptional() @IsString() @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/) @MaxLength(120)
  slug?: string;

  @ValidateIf((_, v) => v !== undefined && v !== null) @IsUUID()
  parent_id?: string | null;

  @ValidateIf((_, v) => v !== undefined && v !== null) @Matches(/^https:\/\//) @MaxLength(2000)
  image_url?: string | null;

  @IsOptional() @IsInt()
  sort_order?: number;
}

export class UpdateCmsItemDto {
  @IsOptional() @IsIn(['banner', 'announcement'])
  kind?: 'banner' | 'announcement';

  @IsOptional() @IsString() @MinLength(1) @MaxLength(160)
  title?: string;

  @ValidateIf((_, v) => v !== undefined && v !== null) @IsString() @MaxLength(5000)
  body?: string | null;

  @ValidateIf((_, v) => v !== undefined && v !== null) @Matches(/^https:\/\//) @MaxLength(2000)
  image_url?: string | null;

  @ValidateIf((_, v) => v !== undefined && v !== null) @Matches(/^(https:\/\/|kiyumoo:\/\/|\/(?!\/))/) @MaxLength(2000)
  deep_link?: string | null;

  @IsOptional() @IsIn(['draft', 'published'])
  status?: 'draft' | 'published';

  @IsOptional() @IsInt()
  sort_order?: number;

  @ValidateIf((_, v) => v !== undefined && v !== null) @IsISO8601()
  starts_at?: string | null;

  @ValidateIf((_, v) => v !== undefined && v !== null) @IsISO8601()
  ends_at?: string | null;
}

export class CreateCmsItemDto extends UpdateCmsItemDto {
  @IsIn(['banner', 'announcement'])
  declare kind: 'banner' | 'announcement';

  @IsString() @MinLength(1) @MaxLength(160)
  declare title: string;
}

export class CreateRoleDto {
  @IsString() @MinLength(2) @MaxLength(60)
  name!: string;

  @IsOptional() @IsString() @MaxLength(300)
  description?: string;

  @IsArray() @ArrayUnique() @IsIn(PERMISSIONS, { each: true })
  permissions!: string[];
}

export class UpdateRoleDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(60)
  name?: string;

  @IsOptional() @IsString() @MaxLength(300)
  description?: string;

  @IsOptional() @IsArray() @ArrayUnique() @IsIn(PERMISSIONS, { each: true })
  permissions?: string[];
}

export class SetMemberDto {
  @IsUUID()
  role_id!: string;
}

export class ReviewDto {
  @IsIn(['approved', 'rejected'])
  status!: 'approved' | 'rejected';

  @IsString() @IsOptional() @MaxLength(1000)
  reviewer_note?: string;
}
