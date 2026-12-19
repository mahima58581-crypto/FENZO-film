import { CountryCodeOption } from '../types/authTypes';

/**
 * Supported country dial codes with Iraq (+964) prioritized first.
 */
export const COUNTRY_CODE_OPTIONS: CountryCodeOption[] = [
  {
    iso: 'IQ',
    dialCode: '+964',
    name: { ar: 'العراق', en: 'Iraq', fa: 'عراق' },
    example: '770 123 4567',
    minDigits: 10,
    maxDigits: 10,
    // Iraqi mobile prefixes: 07x (Asiacell 77, Zain 78/79, Korek 75) -> normalized 7[3-9]xxxxxxxx
    nationalPattern: /^7[3-9]\d{8}$/,
  },
  {
    iso: 'AE',
    dialCode: '+971',
    name: { ar: 'الإمارات', en: 'United Arab Emirates', fa: 'امارات' },
    example: '50 123 4567',
    minDigits: 9,
    maxDigits: 9,
    nationalPattern: /^5\d{8}$/,
  },
  {
    iso: 'SA',
    dialCode: '+966',
    name: { ar: 'السعودية', en: 'Saudi Arabia', fa: 'عربستان سعودی' },
    example: '50 123 4567',
    minDigits: 9,
    maxDigits: 9,
    nationalPattern: /^5\d{8}$/,
  },
  {
    iso: 'KW',
    dialCode: '+965',
    name: { ar: 'الكويت', en: 'Kuwait', fa: 'کویت' },
    example: '5012 3456',
    minDigits: 8,
    maxDigits: 8,
  },
  {
    iso: 'JO',
    dialCode: '+962',
    name: { ar: 'الأردن', en: 'Jordan', fa: 'اردن' },
    example: '79 123 4567',
    minDigits: 9,
    maxDigits: 9,
    nationalPattern: /^7\d{8}$/,
  },
  {
    iso: 'QA',
    dialCode: '+974',
    name: { ar: 'قطر', en: 'Qatar', fa: 'قطر' },
    example: '5012 3456',
    minDigits: 8,
    maxDigits: 8,
  },
  {
    iso: 'LB',
    dialCode: '+961',
    name: { ar: 'لبنان', en: 'Lebanon', fa: 'لبنان' },
    example: '71 123 456',
    minDigits: 7,
    maxDigits: 8,
  },
  {
    iso: 'EG',
    dialCode: '+20',
    name: { ar: 'مصر', en: 'Egypt', fa: 'مصر' },
    example: '10 1234 5678',
    minDigits: 10,
    maxDigits: 10,
    nationalPattern: /^1[0125]\d{8}$/,
  },
  {
    iso: 'IR',
    dialCode: '+98',
    name: { ar: 'إيران', en: 'Iran', fa: 'ایران' },
    example: '912 345 6789',
    minDigits: 10,
    maxDigits: 10,
    nationalPattern: /^9\d{9}$/,
  },
  {
    iso: 'TR',
    dialCode: '+90',
    name: { ar: 'تركيا', en: 'Turkey', fa: 'ترکیه' },
    example: '532 123 4567',
    minDigits: 10,
    maxDigits: 10,
    nationalPattern: /^5\d{9}$/,
  },
  {
    iso: 'GB',
    dialCode: '+44',
    name: { ar: 'المملكة المتحدة', en: 'United Kingdom', fa: 'بریتانیا' },
    example: '7911 123456',
    minDigits: 10,
    maxDigits: 10,
  },
  {
    iso: 'DE',
    dialCode: '+49',
    name: { ar: 'ألمانيا', en: 'Germany', fa: 'آلمان' },
    example: '151 23456789',
    minDigits: 10,
    maxDigits: 11,
  },
  {
    iso: 'US',
    dialCode: '+1',
    name: { ar: 'الولايات المتحدة', en: 'United States', fa: 'ایالات متحده' },
    example: '415 555 0199',
    minDigits: 10,
    maxDigits: 10,
  },
];

export const DEFAULT_COUNTRY_CODE = COUNTRY_CODE_OPTIONS[0]; // Iraq +964

export function digitsOnly(value: string): string {
  // Convert Arabic-Indic and Eastern Arabic-Indic digits to ASCII digits
  const converted = value
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0));
  return converted.replace(/\D/g, '');
}

export function normalizePhoneNumber(
  dialCode: string,
  localInput: string
): { valid: boolean; e164: string; nationalDigits: string } {
  const cleanDial = dialCode.startsWith('+') ? dialCode : `+${dialCode}`;
  const country = COUNTRY_CODE_OPTIONS.find((c) => c.dialCode === cleanDial);
  let digits = digitsOnly(localInput);

  // Strip country code if user pasted full number with dial code
  const rawDialDigits = cleanDial.slice(1);
  if (digits.startsWith(`00${rawDialDigits}`)) {
    digits = digits.slice(rawDialDigits.length + 2);
  } else if (digits.startsWith(rawDialDigits) && digits.length > (country?.maxDigits ?? 10)) {
    digits = digits.slice(rawDialDigits.length);
  }

  // Strip single leading trunk zero (e.g., Iraq 0770... -> 770...)
  if (digits.startsWith('0') && cleanDial !== '+1') {
    digits = digits.slice(1);
  }

  const minLen = country?.minDigits ?? 7;
  const maxLen = country?.maxDigits ?? 15;
  const lengthOk = digits.length >= minLen && digits.length <= maxLen;
  const patternOk = country?.nationalPattern ? country.nationalPattern.test(digits) : true;

  const valid = lengthOk && patternOk;
  return {
    valid,
    e164: `${cleanDial}${digits}`,
    nationalDigits: digits,
  };
}

export function maskPhoneNumber(e164: string): string {
  const clean = e164.replace(/\s+/g, '');
  if (clean.length < 7) return '••••••';
  const match = COUNTRY_CODE_OPTIONS.find((c) => clean.startsWith(c.dialCode));
  const dial = match?.dialCode ?? clean.slice(0, 3);
  const tail = clean.slice(-4);
  return `${dial} ••• ••• ${tail}`;
}

export function validateFullName(name: string): boolean {
  const trimmed = name.trim().replace(/\s+/g, ' ');
  if (trimmed.length < 2 || trimmed.length > 80) return false;
  // Allow Arabic, Persian, Latin letters, spaces, apostrophes, hyphens
  return /^[\p{L}\p{M}]+(?:[\s'-][\p{L}\p{M}]+)*$/u.test(trimmed);
}
