import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

export interface ReviewDto {
  status: 'approved' | 'rejected';
  reviewer_note?: string;
}

@Injectable()
export class AdminService {
  constructor(private readonly db: SupabaseService) {}

  async listApplications(accessToken: string, status?: string) {
    let query = this.db.forUser(accessToken)
      .from('merchant_applications')
      .select('*, applicant:profiles!applicant_id(full_name, phone, avatar_url)')
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status as any);
    }

    const { data, error } = await query;
    if (error) throw new InternalServerErrorException(error.message);
    return data ?? [];
  }

  async reviewApplication(
    applicationId: string,
    reviewerId: string,
    accessToken: string,
    dto: ReviewDto,
  ) {
    const { data, error } = await this.db.forUser(accessToken)
      .from('merchant_applications')
      .update({
        status: dto.status,
        reviewer_id: reviewerId,
        reviewer_note: dto.reviewer_note ?? null,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', applicationId)
      .eq('status', 'pending')
      .select()
      .single();

    if (error || !data) throw new NotFoundException('Application not found or not reviewable');
    return data;
  }
}
