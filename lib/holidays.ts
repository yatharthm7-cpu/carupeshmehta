/**
 * Indian & Gujarat Public Holidays (2026–2027) for appointment scheduling.
 * Dates are in YYYY-MM-DD format.
 */
export const PUBLIC_HOLIDAYS: Record<string, string> = {
  // 2026
  '2026-01-14': 'Makar Sankranti / Uttarayan',
  '2026-01-26': 'Republic Day',
  '2026-02-15': 'Maha Shivaratri',
  '2026-03-04': 'Holi / Dhuleti',
  '2026-03-21': 'Eid-ul-Fitr',
  '2026-03-26': 'Ram Navami',
  '2026-03-31': 'Mahavir Jayanti',
  '2026-04-03': 'Good Friday',
  '2026-04-14': 'Dr. Ambedkar Jayanti',
  '2026-05-01': 'Gujarat Foundation Day',
  '2026-08-15': 'Independence Day',
  '2026-08-28': 'Raksha Bandhan',
  '2026-09-04': 'Janmashtami',
  '2026-09-14': 'Ganesh Chaturthi',
  '2026-10-02': 'Mahatma Gandhi Jayanti',
  '2026-10-20': 'Dussehra',
  '2026-11-08': 'Diwali',
  '2026-11-09': 'Gujarati New Year (Bestu Varas)',
  '2026-11-10': 'Bhai Dooj',
  '2026-11-24': 'Guru Nanak Jayanti',
  '2026-12-25': 'Christmas Day',

  // 2027
  '2027-01-14': 'Makar Sankranti / Uttarayan',
  '2027-01-26': 'Republic Day',
  '2027-03-06': 'Maha Shivaratri',
  '2027-03-22': 'Holi / Dhuleti',
  '2027-03-26': 'Good Friday',
  '2027-04-14': 'Dr. Ambedkar Jayanti',
  '2027-04-15': 'Ram Navami',
  '2027-04-19': 'Mahavir Jayanti',
  '2027-05-01': 'Gujarat Foundation Day',
  '2027-08-15': 'Independence Day',
  '2027-08-17': 'Raksha Bandhan',
  '2027-08-25': 'Janmashtami',
  '2027-09-04': 'Ganesh Chaturthi',
  '2027-10-02': 'Mahatma Gandhi Jayanti',
  '2027-10-09': 'Dussehra',
  '2027-10-29': 'Diwali',
  '2027-10-30': 'Gujarati New Year (Bestu Varas)',
  '2027-10-31': 'Bhai Dooj',
  '2027-12-25': 'Christmas Day',
};

export const CONSULTATION_TIME_SLOTS = [
  { value: '11:00', label: '11:00 AM' },
  { value: '11:30', label: '11:30 AM' },
  { value: '12:00', label: '12:00 PM' },
  { value: '12:30', label: '12:30 PM' },
  { value: '13:00', label: '1:00 PM' },
  { value: '13:30', label: '1:30 PM' },
  { value: '14:00', label: '2:00 PM' },
  { value: '14:30', label: '2:30 PM' },
  { value: '15:00', label: '3:00 PM' },
  { value: '15:30', label: '3:30 PM' },
  { value: '16:00', label: '4:00 PM' },
  { value: '16:30', label: '4:30 PM' },
  { value: '17:00', label: '5:00 PM' },
  { value: '17:30', label: '5:30 PM' },
  { value: '18:00', label: '6:00 PM' },
] as const;

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isSundayDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCDay() === 0;
}

export function getPublicHolidayName(dateStr: string): string | null {
  return PUBLIC_HOLIDAYS[dateStr] || null;
}

export function validateAppointmentDate(dateStr: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return 'Please select a valid date.';
  }
  if (dateStr < getTodayDateString()) {
    return 'Please select today or a future date.';
  }
  if (isSundayDate(dateStr)) {
    return 'Office is closed on Sundays. Please choose Monday to Saturday.';
  }
  const holiday = getPublicHolidayName(dateStr);
  if (holiday) {
    return `Office is closed on ${holiday} (Public Holiday). Please choose another working day.`;
  }
  return null;
}

export function isValidBusinessTime(timeStr: string): boolean {
  const match = /^(\d{2}):(\d{2})(?::\d{2})?$/.exec(timeStr);
  if (!match) return false;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (minutes < 0 || minutes > 59) return false;
  const totalMinutes = hours * 60 + minutes;
  // 11:00 AM (660) to 6:00 PM (1080) inclusive
  return totalMinutes >= 11 * 60 && totalMinutes <= 18 * 60;
}

/**
 * Strict email validation: must contain letters in the local part (blocks raw phone numbers),
 * an '@', and a valid domain with TLD (e.g., name@gmail.com).
 */
export function isStrictEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(trimmed)) {
    return false;
  }
  const [localPart] = trimmed.split('@');
  // Require at least one alphabet character in local part so raw phone numbers are rejected
  return /[A-Za-z]/.test(localPart);
}

/**
 * Strict full name validation: letters, spaces, dots, apostrophes, hyphens only (no digits).
 */
export function isStrictPersonName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length >= 2 && /^[A-Za-z\u0900-\u097F\s.'-]+$/.test(trimmed);
}
