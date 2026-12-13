'use client';

import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { api } from '@/lib/api-client';
import { getEarliestParentLessonDate } from '@/lib/utils/date';
import { PARENT_LESSON_DURATIONS } from '@/lib/parent-lesson-hours';

const DURATION_OPTIONS = [
  { value: '', label: 'اختر' },
  ...PARENT_LESSON_DURATIONS.map((item) => ({ value: item.value, label: item.label })),
];

const CLASS_OPTIONS = [
  { value: '', label: 'اختر الصف' },
  { value: 'أول', label: 'أول' },
  { value: 'ثاني', label: 'ثاني' },
  { value: 'ثالث', label: 'ثالث' },
  { value: 'رابع', label: 'رابع' },
  { value: 'خامس', label: 'خامس' },
  { value: 'سادس', label: 'سادس' },
  { value: 'سابع', label: 'سابع' },
  { value: 'ثامن', label: 'ثامن' },
  { value: 'تاسع', label: 'تاسع' },
  { value: 'عاشر', label: 'عاشر' },
  { value: 'حادي عشر', label: 'حادي عشر' },
  { value: 'ثاني عشر', label: 'ثاني عشر' },
  { value: 'جامعي', label: 'جامعي' },
  { value: 'بعد الثانوي', label: 'بعد الثانوي' },
];

export default function BookLessonPage() {
  const earliest = useMemo(() => getEarliestParentLessonDate(), []);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    full_name: '',
    class_name: '',
    subject: '',
    lesson_date: earliest,
    hours: '',
    phone: '',
    note: '',
  });

  const setField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (form.lesson_date < earliest) {
      setError('لا يمكن طلب حصة لنفس اليوم. أقرب موعد هو غداً');
      return;
    }
    try {
      setSubmitting(true);
      const res = await api.createParentLessonRequest({
        ...form,
        hours: Number(form.hours),
        note: form.note || null,
      });
      if (!res.success) {
        setError(res.error || 'فشل إرسال الطلب');
        return;
      }
      setSuccess('تم إرسال طلب الحصة. سنتواصل معكم قريباً.');
      setForm({
        full_name: '',
        class_name: '',
        subject: '',
        lesson_date: earliest,
        hours: '',
        phone: '',
        note: '',
      });
    } catch (err: any) {
      setError(err?.message || 'فشل إرسال الطلب');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-white py-10 px-4" dir="rtl">
      <div className="max-w-xl mx-auto">
        <h1 className="text-3xl font-black text-slate-900 mb-6">طلب حصة</h1>
        <Card title="بيانات الحصة" variant="elevated">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="اسم الطالب"
              value={form.full_name}
              onChange={(e) => setField('full_name', e.target.value)}
              required
              maxLength={120}
            />
            <Select
              label="الصف"
              value={form.class_name}
              onChange={(e) => setField('class_name', e.target.value)}
              options={CLASS_OPTIONS}
              required
            />
            <Input
              label="المادة"
              value={form.subject}
              onChange={(e) => setField('subject', e.target.value)}
              placeholder="مثال: رياضيات، حاسوب"
              required
              maxLength={80}
            />
            <Input
              label="تاريخ الحصة"
              type="date"
              min={earliest}
              value={form.lesson_date}
              onChange={(e) => setField('lesson_date', e.target.value)}
              required
            />
            <Select
              label="المدة"
              value={form.hours}
              onChange={(e) => setField('hours', e.target.value)}
              options={DURATION_OPTIONS}
              required
            />
            <Input
              label="رقم الهاتف"
              type="tel"
              value={form.phone}
              onChange={(e) => setField('phone', e.target.value)}
              required
              maxLength={20}
            />
            <Input
              label="ملاحظات (اختياري)"
              value={form.note}
              onChange={(e) => setField('note', e.target.value)}
              maxLength={500}
            />
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
            {success && (
              <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                {success}
              </div>
            )}
            <Button type="submit" disabled={submitting} isLoading={submitting}>
              إرسال الطلب
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
