export type UserRole = 'ADMIN' | 'TEACHER' | 'PARENT';

export interface UserAccount {
  id: string;
  username: string;
  password?: string;
  role: UserRole;
  name: string;
  assignedClass?: string; // e.g. "5th" or "KG-1"
  linkedStudentId?: string; // (for Parent)
  isAccessGranted: boolean;
  mobileNumber: string; // 10 digits
}

export interface MonthlyFeeBreakdown {
  july: number;
  august: number;
  september: number;
  october: number;
  november: number;
  december: number;
  january: number;
  february: number;
  march: number;
  april: number;
}

export interface FeeStructure {
  admissionFee: number;
  monthlyFees: MonthlyFeeBreakdown;
  transportFee: number; // Locked at 0 if Transport Option is '0. No Transport'
  quarterlyExamFee: number;
  halfYearlyExamFee: number;
  yearlyExamFee: number;
  otherFees: number;
  totalFee: number; // Auto-calculated sum, read-only
  paidFee: number;
}

export interface Student {
  id: string;
  name: string;
  rollNo: string;
  className: string; // "KG-1", "KG-2", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"
  section: string;
  parentName: string;
  parentMobile: string; // 10 digits
  photoUrl?: string; // Base64 or image URL
  transportOption: string; // '0. No Transport' | '1. Patpari' | '2. Sudour' | '3. Atarhai' | '4. Tuda' | '5. Rampur Khajuri' | '6. Jugarwara' | '7. Madaiyan(khajuri)' | '8. Khamtara'
  feeStructure: FeeStructure;
  remainingFee: number; // totalFee - paidFee
  feeDueDate: string;
}

export interface Teacher {
  id: string;
  name: string;
  username: string;
  assignedClass: string; // e.g. "5th" or "KG-1"
  mobileNumber: string; // 10 digits
  monthlyAttendanceDays: number;
  totalWorkingDays: number;
  monthlySalary: number;
  isSalaryPaid: boolean;
  subject: string;
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  className: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE';
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  date: string; // YYYY-MM-DD
  targetGroup: 'ALL' | 'TEACHERS' | 'PARENTS';
  postedBy: string; // Always Admin
}

export interface TimetableSlot {
  id: string;
  className: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  period: number;
  subject: string;
  teacherName: string;
  timeSlot: string;
}

export interface DirectMessage {
  id: string;
  parentId: string;
  parentName: string;
  parentMobile: string; // 10 digits
  studentName: string;
  messageText: string;
  remainingFee: number;
  sentAt: string;
}

export const SCHOOL_CLASSES = [
  'KG-1',
  'KG-2',
  '1st',
  '2nd',
  '3rd',
  '4th',
  '5th',
  '6th',
  '7th',
  '8th',
] as const;

export const TRANSPORT_OPTIONS = [
  '0. No Transport',
  '1. Patpari',
  '2. Sudour',
  '3. Atarhai',
  '4. Tuda',
  '5. Rampur Khajuri',
  '6. Jugarwara',
  '7. Madaiyan(khajuri)',
  '8. Khamtara',
] as const;

export const MONTH_NAMES = [
  { key: 'july', label: 'July' },
  { key: 'august', label: 'August' },
  { key: 'september', label: 'September' },
  { key: 'october', label: 'October' },
  { key: 'november', label: 'November' },
  { key: 'december', label: 'December' },
  { key: 'january', label: 'January' },
  { key: 'february', label: 'February' },
  { key: 'march', label: 'March' },
  { key: 'april', label: 'April' },
] as const;

