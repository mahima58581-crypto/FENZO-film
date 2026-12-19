export interface DateValidationResult {
  valid: boolean;
  errorCode?: 'MISSING' | 'INVALID_DATE' | 'FUTURE_DATE' | 'UNREALISTIC_YEAR' | 'TOO_YOUNG';
  age?: number;
  isAdult?: boolean;
  isoDate?: string;
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(month: number, year?: number): number {
  if (month === 2) {
    return year && isLeapYear(year) ? 29 : 28;
  }
  if ([4, 6, 9, 11].includes(month)) return 30;
  return 31;
}

export function validateDateOfBirth(
  dayInput: string | number,
  monthInput: string | number,
  yearInput: string | number,
  now: Date = new Date()
): DateValidationResult {
  const dayStr = String(dayInput ?? '').trim();
  const monthStr = String(monthInput ?? '').trim();
  const yearStr = String(yearInput ?? '').trim();

  if (!dayStr || !monthStr || !yearStr) {
    return { valid: false, errorCode: 'MISSING' };
  }

  const day = Number.parseInt(dayStr, 10);
  const month = Number.parseInt(monthStr, 10);
  const year = Number.parseInt(yearStr, 10);

  if (!Number.isInteger(day) || !Number.isInteger(month) || !Number.isInteger(year)) {
    return { valid: false, errorCode: 'INVALID_DATE' };
  }

  const currentYear = now.getUTCFullYear();
  if (year < 1900 || year > currentYear) {
    return { valid: false, errorCode: 'UNREALISTIC_YEAR' };
  }

  if (month < 1 || month > 12) {
    return { valid: false, errorCode: 'INVALID_DATE' };
  }

  const maxDay = getDaysInMonth(month, year);
  if (day < 1 || day > maxDay) {
    return { valid: false, errorCode: 'INVALID_DATE' };
  }

  // Exact UTC date check (prevents rollover like Feb 30 -> Mar 2)
  const dob = new Date(Date.UTC(year, month - 1, day));
  if (
    dob.getUTCFullYear() !== year ||
    dob.getUTCMonth() !== month - 1 ||
    dob.getUTCDate() !== day
  ) {
    return { valid: false, errorCode: 'INVALID_DATE' };
  }

  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  if (dob.getTime() > todayUtc) {
    return { valid: false, errorCode: 'FUTURE_DATE' };
  }

  let age = now.getUTCFullYear() - year;
  const monthDiff = now.getUTCMonth() - (month - 1);
  if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < day)) {
    age -= 1;
  }

  if (age < 4) {
    return { valid: false, errorCode: 'TOO_YOUNG' };
  }

  const isoDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return {
    valid: true,
    age,
    isAdult: age >= 18,
    isoDate,
  };
}
