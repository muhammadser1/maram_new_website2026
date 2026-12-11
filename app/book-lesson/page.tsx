'use client';

import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { api } from '@/lib/api-client';
import { getEarliestParentLessonDate } from '@/lib/utils/date';
import { PARENT_LESSON_DURATIONS } from '@/lib/parent-lesson-hours';

function timeLabel(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function timeChoices(fromMinutes: number, toMinutes: number) {
  const options = [{ value: '', label: 'اختر' }];
  for (let minutes = fromMinutes; minutes <= toMinutes; minutes += 15) {
    const label = timeLabel(minutes);
    options.push({ value: label, label });
  }
  return options;
}

const START_OPTIONS = timeChoices(8 * 60, 20 * 60);
const LATEST_END_MINUTES = 22 * 60;

function endFromStartAndDuration(start: string, hours: string) {
  if (!start || !hours) return '';
  const [hour, minute] = start.split(':').map(Number);
  const total = hour * 60 + minute + Math.round(Number(hours) * 60);
  if (!Number.isFinite(total) || total > LATEST_END_MINUTES) return '';
  return timeLabel(total);
}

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
    start_time: '',
    phone: '',
    note: '',
  });

  const endTime = useMemo(
    () => endFromStartAndDuration(form.start_time, form.hours),
    [form.start_time, form.hours]
  );

  const durationOptions = useMemo(() => {
    const choices = PARENT_LESSON_DURATIONS.filter((item) => {
      if (!form.start_time) return true;
      return endFromStartAndDuration(form.start_time, item.value) !== '';
    });
    return [{ value: '', label: 'اختر' }, ...choices.map((item) => ({ value: item.value, label: item.label }))];
  }, [form.start_time]);

  const setField = (key: keyof typeof form, value: string) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (next.start_time && next.hours && !endFromStartAndDuration(next.start_time, next.hours)) {
        next.hours = '';
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (form.lesson_date < earliest) {
      setError('لا يمكن طلب حصة لنفس اليوم. أقرب موعد هو غداً');
      return;
    }
    if (!endTime) {
      setError('وقت النهاية يجب أن يكون حتى 22:00');
      return;
    }
    try {
      setSubmitting(true);
      const res = await api.createParentLessonRequest({
        ...form,
        hours: Number(form.hours),
        end_time: endTime,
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
        start_time: '',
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
                options={durationOptions}
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <Select
                  label="من الساعة"
                  value={form.start_time}
                  onChange={(e) => setField('start_time', e.target.value)}
                  options={START_OPTIONS}
                  required
                />
                <Input
                  label="إلى الساعة"
                  value={endTime}
                  readOnly
                  placeholder="تُحسب تلقائياً"
                />
              </div>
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
