/**
 * DELETE /api/parent-lesson-requests/[id] - Admin only
 */

import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { getUserFromRequest } from '@/lib/utils/get-user-from-request';
import { successResponse, errorResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/utils/api-response';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user) return unauthorizedResponse();
    if (user.role !== 'admin' && user.role !== 'subAdmin') {
      return forbiddenResponse('Admin access required');
    }

    const id = parseInt(params.id, 10);
    if (!Number.isFinite(id)) return errorResponse('معرف غير صالح');

    const { error } = await supabaseAdmin.from('parent_lesson_requests').delete().eq('id', id);
    if (error) {
      console.error('Delete parent lesson request error:', error);
      return errorResponse('فشل حذف الطلب');
    }
    return successResponse({}, 'تم حذف الطلب');
  } catch (error) {
    console.error('Delete parent lesson request error:', error);
    return errorResponse('فشل حذف الطلب');
  }
}
