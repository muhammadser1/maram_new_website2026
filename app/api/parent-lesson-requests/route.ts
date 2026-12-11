/**
 * POST /api/parent-lesson-requests - Public. Parents submit a lesson for a future day.
 * GET  /api/parent-lesson-requests - Admin. Optional ?from=YYYY-MM-DD&to=YYYY-MM-DD
 */

import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { getUserFromRequest } from '@/lib/utils/get-user-from-request';
import { successResponse, errorResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/utils/api-response';
import { getEarliestParentLessonDate } from '@/lib/utils/date';
import { isAllowedParentLessonDuration } from '@/lib/parent-lesson-hours';

const CLASSES = [
  'أول', 'ثاني', 'ثالث', 'رابع', 'خامس', 'سادس',
  'سابع', 'ثامن', 'تاسع',
  'عاشر', 'حادي عشر', 'ثاني عشر',
  'جامعي', 'بعد الثانوي',
];

function isAdminRole(role: string) {
  return role === 'admin' || role === 'subAdmin';
}

function clean(value: unknown, max: number) {
  return String(value ?? '').trim().slice(0, max);
}

export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user) return unauthorizedResponse();
    if (!isAdminRole(user.role)) return forbiddenResponse('Admin access required');

    const { searchParams } = new URL(request.url);
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    let query = supabaseAdmin
      .from('parent_lesson_requests')
      .select('*')
      .order('lesson_date', { ascending: true })
      .order('start_time', { ascending: true })
      .order('id', { ascending: false });

    if (from) query = query.gte('lesson_date', from);
    if (to) query = query.lte('lesson_date', to);

    const { data, error } = await query;
    if (error) {
      console.error('List parent lesson requests error:', error);
      return errorResponse('فشل تحميل الطلبات');
    }
    return successResponse(data ?? []);
  } catch (error) {
    console.error('List parent lesson requests error:', error);
    return errorResponse('فشل تحميل الطلبات');
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const fullName = clean(body.full_name, 120);
    const className = clean(body.class_name, 50);
    const subject = clean(body.subject, 80);
    const lessonDate = clean(body.lesson_date, 10);
    const startTime = clean(body.start_time, 5);
    const endTime = clean(body.end_time, 5);
    const phone = clean(body.phone, 20);
    const note = clean(body.note, 500);
    const hours = Number(body.hours);

    if (!fullName || !className || !subject || !lessonDate || !startTime || !endTime || !phone) {
      return errorResponse('يرجى تعبئة كل الحقول المطلوبة');
    }
    if (!CLASSES.includes(className)) {
      return errorResponse('الصف غير صالح');
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(lessonDate)) {
      return errorResponse('التاريخ غير صالح');
    }
    const earliest = getEarliestParentLessonDate();
    if (lessonDate < earliest) {
      return errorResponse('لا يمكن طلب حصة لنفس اليوم. أقرب موعد هو غداً');
    }
    if (!Number.isFinite(hours) || !isAllowedParentLessonDuration(hours)) {
      return errorResponse('المدة يجب أن تكون من 45 دقيقة حتى 3 ساعات');
    }
    const toMinutes = (value: string) => {
      if (!/^\d{2}:\d{2}$/.test(value)) return null;
      const [hours, minutes] = value.split(':').map(Number);
      if (minutes % 15 !== 0) return null;
      return hours * 60 + minutes;
    };
    const startMinutes = toMinutes(startTime);
    const endMinutes = toMinutes(endTime);
    if (startMinutes == null || startMinutes < 8 * 60 || startMinutes > 20 * 60) {
      return errorResponse('وقت البداية من 08:00 حتى 20:00، كل 15 دقيقة');
    }
    if (endMinutes == null || endMinutes > 22 * 60 || endMinutes <= startMinutes) {
      return errorResponse('وقت النهاية يجب أن يكون بعد البداية وحتى 22:00');
    }
    if (!/^[0-9+\-\s]{8,20}$/.test(phone)) {
      return errorResponse('رقم الهاتف غير صالح');
    }

    const { data, error } = await supabaseAdmin
      .from('parent_lesson_requests')
      .insert({
        full_name: fullName,
        class_name: className,
        subject,
        lesson_date: lessonDate,
        hours,
        start_time: startTime,
        end_time: endTime,
        phone,
        note: note || null,
      })
      .select('id')
      .single();

    if (error || !data) {
      console.error('Create parent lesson request error:', error);
      return errorResponse('فشل إرسال الطلب');
    }

    return successResponse({ id: data.id }, 'تم إرسال طلب الحصة');
  } catch (error) {
    console.error('Create parent lesson request error:', error);
    return errorResponse('فشل إرسال الطلب');
  }
}
