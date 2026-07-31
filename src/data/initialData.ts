import {
  UserAccount,
  Student,
  Teacher,
  AttendanceRecord,
  Notice,
  TimetableSlot,
  DirectMessage,
  FeeStructure,
} from '../types';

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

export const MONTH_NAMES: { key: keyof FeeStructure['monthlyFees']; label: string }[] = [
  { key: 'july', label: 'Jul' },
  { key: 'august', label: 'Aug' },
  { key: 'september', label: 'Sep' },
  { key: 'october', label: 'Oct' },
  { key: 'november', label: 'Nov' },
  { key: 'december', label: 'Dec' },
  { key: 'january', label: 'Jan' },
  { key: 'february', label: 'Feb' },
  { key: 'march', label: 'Mar' },
  { key: 'april', label: 'Apr' },
];

export const INITIAL_ADMIN_USER: UserAccount = {
  id: 'usr_admin',
  username: 'gbvn17118',
  password: 'admin123',
  role: 'ADMIN',
  name: 'Admin (GBVN Shahnagar)',
  isAccessGranted: true,
  mobileNumber: '9755404030',
};

export const DEFAULT_SCHOOL_FACILITY = `Gayatri Bal Vidhya Niketan, Shahnagar provides high-quality education from KG-1 to 8th class with comprehensive academic and holistic child development facilities:

• Modern Digital Classrooms with Interactive Learning Tools
• Experienced, Dedicated & Qualified Teaching Faculty
• Safe Transport Service covering key routes (Patpari, Sudour, Atarhai, Tuda, Rampur Khajuri, Jugarwara, Madaiyan, Khamtara)
• Science & Computer Labs for Practical Knowledge
• Well-stocked Library & Reading Room
• Spacious Playground & Sports Activities
• Complete CCTV Surveillance & Student Safety Protocols
• Regular Parent-Teacher Meetings & Transparent Digital ERP`;

export const createDefaultFeeStructure = (
  monthlyRate: number = 600,
  transportFee: number = 0
): FeeStructure => {
  const monthlyFees = {
    july: monthlyRate,
    august: monthlyRate,
    september: monthlyRate,
    october: monthlyRate,
    november: monthlyRate,
    december: monthlyRate,
    january: monthlyRate,
    february: monthlyRate,
    march: monthlyRate,
    april: monthlyRate,
  };
  const totalMonthly = monthlyRate * 10;
  const admissionFee = 1000;
  const quarterlyExamFee = 300;
  const halfYearlyExamFee = 500;
  const yearlyExamFee = 500;
  const otherFees = 200;
  const totalFee =
    admissionFee +
    totalMonthly +
    transportFee +
    quarterlyExamFee +
    halfYearlyExamFee +
    yearlyExamFee +
    otherFees;

  return {
    admissionFee,
    monthlyFees,
    transportFee,
    quarterlyExamFee,
    halfYearlyExamFee,
    yearlyExamFee,
    otherFees,
    totalFee,
    paidFee: 3000,
  };
};

export const INITIAL_TEACHERS: Teacher[] = [
  {
    id: 'tch_1',
    name: 'Sharma Sir',
    username: 'teacher_sharma',
    assignedClass: '5th',
    mobileNumber: '9826012345',
    monthlyAttendanceDays: 24,
    totalWorkingDays: 26,
    monthlySalary: 22000,
    isSalaryPaid: true,
    subject: 'Mathematics',
  },
  {
    id: 'tch_2',
    name: 'Verma Maam',
    username: 'teacher_verma',
    assignedClass: '4th',
    mobileNumber: '9425098765',
    monthlyAttendanceDays: 25,
    totalWorkingDays: 26,
    monthlySalary: 21000,
    isSalaryPaid: false,
    subject: 'Science',
  },
];

export const INITIAL_USER_ACCOUNTS: UserAccount[] = [
  INITIAL_ADMIN_USER,
  {
    id: 'usr_tch1',
    username: 'teacher_sharma',
    password: 'pass123',
    role: 'TEACHER',
    name: 'Sharma Sir',
    assignedClass: '5th',
    isAccessGranted: true,
    mobileNumber: '9826012345',
  },
  {
    id: 'usr_tch2',
    username: 'teacher_verma',
    password: 'pass123',
    role: 'TEACHER',
    name: 'Verma Maam',
    assignedClass: '4th',
    isAccessGranted: true,
    mobileNumber: '9425098765',
  },
  {
    id: 'usr_prn1',
    username: 'parent_aarav',
    password: 'pass123',
    role: 'PARENT',
    name: 'Rajesh Kumar (Father of Aarav)',
    linkedStudentId: 'std_1',
    isAccessGranted: true,
    mobileNumber: '9988776655',
  },
  {
    id: 'usr_prn2',
    username: 'parent_ananya',
    password: 'pass123',
    role: 'PARENT',
    name: 'Suresh Patel (Father of Ananya)',
    linkedStudentId: 'std_2',
    isAccessGranted: true,
    mobileNumber: '9123456789',
  },
];

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'std_1',
    name: 'Aarav Kumar',
    rollNo: '101',
    className: '5th',
    section: 'A',
    parentName: 'Rajesh Kumar',
    parentMobile: '9988776655',
    transportOption: '1. Patpari',
    feeStructure: createDefaultFeeStructure(600, 3000),
    remainingFee: 5500,
    feeDueDate: '2026-08-15',
  },
  {
    id: 'std_2',
    name: 'Ananya Patel',
    rollNo: '102',
    className: '5th',
    section: 'A',
    parentName: 'Suresh Patel',
    parentMobile: '9123456789',
    transportOption: '0. No Transport',
    feeStructure: createDefaultFeeStructure(600, 0),
    remainingFee: 2500,
    feeDueDate: '2026-08-15',
  },
  {
    id: 'std_3',
    name: 'Rohan Singh',
    rollNo: '103',
    className: '5th',
    section: 'A',
    parentName: 'Vikram Singh',
    parentMobile: '9876501234',
    transportOption: '3. Atarhai',
    feeStructure: createDefaultFeeStructure(650, 3500),
    remainingFee: 6500,
    feeDueDate: '2026-08-10',
  },
  {
    id: 'std_4',
    name: 'Priya Verma',
    rollNo: '201',
    className: '4th',
    section: 'B',
    parentName: 'Amit Verma',
    parentMobile: '9765432109',
    transportOption: '0. No Transport',
    feeStructure: createDefaultFeeStructure(550, 0),
    remainingFee: 2200,
    feeDueDate: '2026-08-20',
  },
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  { id: 'att_1', date: '2026-07-31', className: '5th', studentId: 'std_1', studentName: 'Aarav Kumar', rollNo: '101', status: 'PRESENT' },
  { id: 'att_2', date: '2026-07-31', className: '5th', studentId: 'std_2', studentName: 'Ananya Patel', rollNo: '102', status: 'PRESENT' },
  { id: 'att_3', date: '2026-07-31', className: '5th', studentId: 'std_3', studentName: 'Rohan Singh', rollNo: '103', status: 'ABSENT' },
  { id: 'att_4', date: '2026-07-31', className: '4th', studentId: 'std_4', studentName: 'Priya Verma', rollNo: '201', status: 'PRESENT' },
];

export const INITIAL_NOTICES: Notice[] = [
  {
    id: 'ntc_1',
    title: 'Independence Day Function Rehearsal',
    content: 'All students from KG-1 to 8th are requested to wear full clean white uniform on Monday for Independence Day practice.',
    date: '2026-07-30',
    targetGroup: 'ALL',
    postedBy: 'Admin (GBVN Shahnagar)',
  },
  {
    id: 'ntc_2',
    title: 'Monthly Staff Meeting',
    content: 'Staff meeting scheduled for Saturday at 2:00 PM in Conference Room.',
    date: '2026-07-29',
    targetGroup: 'TEACHERS',
    postedBy: 'Admin (GBVN Shahnagar)',
  },
];

export const INITIAL_TIMETABLE: TimetableSlot[] = [
  { id: 'tt_1', className: '5th', day: 'Monday', period: 1, subject: 'Mathematics', teacherName: 'Sharma Sir', timeSlot: '08:00 - 08:45 AM' },
  { id: 'tt_2', className: '5th', day: 'Monday', period: 2, subject: 'Science', teacherName: 'Verma Maam', timeSlot: '08:45 - 09:30 AM' },
  { id: 'tt_3', className: '5th', day: 'Monday', period: 3, subject: 'English', teacherName: 'Gupta Sir', timeSlot: '09:30 - 10:15 AM' },
  { id: 'tt_4', className: '5th', day: 'Monday', period: 4, subject: 'Hindi', teacherName: 'Mishra Sir', timeSlot: '10:30 - 11:15 AM' },
  { id: 'tt_5', className: '4th', day: 'Monday', period: 1, subject: 'Science', teacherName: 'Verma Maam', timeSlot: '08:00 - 08:45 AM' },
  { id: 'tt_6', className: '4th', day: 'Monday', period: 2, subject: 'Mathematics', teacherName: 'Sharma Sir', timeSlot: '08:45 - 09:30 AM' },
];

export const INITIAL_DIRECT_MESSAGES: DirectMessage[] = [
  {
    id: 'msg_1',
    parentId: 'usr_prn1',
    parentName: 'Rajesh Kumar',
    parentMobile: '9988776655',
    studentName: 'Aarav Kumar',
    messageText: 'Dear Parent, fee balance of ₹5,500 for Aarav Kumar is due on 15 Aug 2026. Please submit at school counter.',
    remainingFee: 5500,
    sentAt: '2026-07-31 09:15 AM',
  },
];

