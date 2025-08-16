'use client';
import { DateTime } from 'luxon';

/**
 * функция обработки данных для отображений
 * в tooltip отображаемого графика
 * @param date
 * @param params
 */
function getDateFromWeek(date: string, params: 'WEEKLY' | 'MONTHLY'): string {
  if (params === 'MONTHLY') {
    return date;
  }
  const week = Number(date.split('/')[0]);
  const year = Number(date.split('/')[1]);
  const startOfWeek = DateTime.fromObject({ weekYear: year, weekNumber: week }).startOf('week');
  const days = Array.from({ length: 7 }, (_, i) => startOfWeek.plus({ days: i }).toISODate());
  const firstDay = `${days[0]?.split('-')[2]} - ${days[0]?.split('-')[1]} - ${days[0]?.split('-')[0]}`;
  const secondDay = `${days[6]?.split('-')[2]} - ${days[6]?.split('-')[1]} - ${days[6]?.split('-')[0]}`;
  return `${firstDay} : ${secondDay}`;
}

export { getDateFromWeek };
