'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api-client';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { parentLessonDurationLabel } from '@/lib/parent-lesson-hours';

interface ParentLessonRequest {
  id: number;
  full_name: string;
  class_name: string;
  subject: string;
  lesson_date: string;
  hours: number;
  start_time: string;
  end_time: string;
  phone: string;
  note: string | null;
  created_at: string;
}

function clock(value: string) {
  return value ? value.slice(0, 5) : '—';
}

export default function ParentLessonsAdminPage() {
  const { isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [rows, setRows] = useState<ParentLessonRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) router.replace('/dashboard');
  }, [authLoading, isAdmin, router]);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.getParentLessonRequests({
        from: from || undefined,
        to: to || undefined,
      });
      if (res.success && Array.isArray(res.data)) {
        setRows(res.data as ParentLessonRequest[]);
      } else {
        setError(res.error || 'فشل التحميل');
        setRows([]);
      }
    } catch (e) {
      console.error(e);
      setError('فشل التحميل');
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    if (!authLoading && isAdmin) load();
  }, [authLoading, isAdmin, load]);

  const handleDelete = async (id: number) => {
    if (!confirm('حذف هذا الطلب؟')) return;
    try {
      setDeletingId(id);
      const res = await api.deleteParentLessonRequest(id);
      if (!res.success) {
        setError(res.error || 'فشل الحذف');
        return;
      }
      setRows((prev) => prev.filter((row) => row.id !== id));
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading || !isAdmin) {
    return (
      <div className="p-6" dir="rtl">
        <p className="text-gray-600">جاري التحميل...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" dir="rtl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">طلبات الأهل</h1>
        <p className="text-gray-600 mt-1">طلبات الحصص التي أرسلها الأهل بدون تسجيل دخول</p>
      </div>

      <Card title={`الطلبات (${rows.length})`} variant="elevated">
        <div className="flex flex-wrap items-end gap-3 mb-4">
          <Input
            label="من يوم"
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-44"
          />
          <Input
            label="إلى يوم"
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-44"
          />
          <Button type="button" variant="secondary" onClick={() => { setFrom(''); setTo(''); }}>
            كل الأيام
          </Button>
        </div>
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {loading ? (
          <p className="text-gray-500 py-6 text-center">جاري التحميل...</p>
        ) : rows.length === 0 ? (
          <p className="text-gray-500 py-6 text-center">لا توجد طلبات في هذه الأيام</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-right py-2.5 px-3">التاريخ</th>
                  <th className="text-right py-2.5 px-3">الاسم</th>
                  <th className="text-right py-2.5 px-3">الصف</th>
                  <th className="text-right py-2.5 px-3">المادة</th>
                  <th className="text-right py-2.5 px-3">الساعات</th>
                  <th className="text-right py-2.5 px-3">الوقت</th>
                  <th className="text-right py-2.5 px-3">الهاتف</th>
                  <th className="text-right py-2.5 px-3">ملاحظات</th>
                  <th className="text-right py-2.5 px-3"></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t border-gray-200">
                    <td className="py-2 px-3">{row.lesson_date}</td>
                    <td className="py-2 px-3 font-medium">{row.full_name}</td>
                    <td className="py-2 px-3">{row.class_name}</td>
                    <td className="py-2 px-3">{row.subject}</td>
                    <td className="py-2 px-3">{parentLessonDurationLabel(Number(row.hours))}</td>
                    <td className="py-2 px-3">{clock(row.start_time)} – {clock(row.end_time)}</td>
                    <td className="py-2 px-3" dir="ltr">{row.phone}</td>
                    <td className="py-2 px-3">{row.note || '—'}</td>
                    <td className="py-2 px-3">
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        disabled={deletingId === row.id}
                        isLoading={deletingId === row.id}
                        onClick={() => handleDelete(row.id)}
                      >
                        حذف
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
