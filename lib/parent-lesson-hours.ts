export const PARENT_LESSON_DURATIONS = [
  { value: '0.75', label: '45 دقيقة' },
  { value: '1', label: 'ساعة' },
  { value: '1.25', label: 'ساعة وربع' },
  { value: '1.5', label: 'ساعة ونص' },
  { value: '1.75', label: 'ساعة وثلاثة أرباع' },
  { value: '2', label: 'ساعتان' },
  { value: '2.25', label: 'ساعتان وربع' },
  { value: '2.5', label: 'ساعتان ونص' },
  { value: '2.75', label: 'ساعتان وثلاثة أرباع' },
  { value: '3', label: '3 ساعات' },
] as const;

export function isAllowedParentLessonDuration(hours: number) {
  return PARENT_LESSON_DURATIONS.some((item) => Math.abs(Number(item.value) - hours) < 0.001);
}

export function parentLessonDurationLabel(hours: number) {
  const match = PARENT_LESSON_DURATIONS.find((item) => Math.abs(Number(item.value) - Number(hours)) < 0.001);
  return match ? match.label : String(hours);
}
