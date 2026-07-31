import React, { useState, useRef } from 'react';
import {
  UserAccount,
  Student,
  Teacher,
  AttendanceRecord,
  Notice,
  TimetableSlot,
  DirectMessage,
  FeeStructure,
  MonthlyFeeBreakdown,
} from '../types';
import {
  Users,
  UserPlus,
  IndianRupee,
  Bell,
  Calendar,
  CheckCircle,
  MessageSquare,
  Shield,
  BarChart2,
  Phone,
  Clock,
  Lock,
  Camera,
  Upload,
  ArrowUpRight,
  Trash2,
  Edit2,
  Eye,
  Bus,
  Building2,
  Check,
  Receipt,
  X,
  FileText,
  KeyRound,
  GraduationCap,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  SCHOOL_CLASSES,
  TRANSPORT_OPTIONS,
  MONTH_NAMES,
  createDefaultFeeStructure,
} from '../data/initialData';
import { FeeReceiptModal } from './FeeReceiptModal';

interface AdminDashboardProps {
  userAccounts: UserAccount[];
  students: Student[];
  teachers: Teacher[];
  attendanceRecords: AttendanceRecord[];
  notices: Notice[];
  timetable: TimetableSlot[];
  directMessages: DirectMessage[];
  schoolFacilityText: string;
  onAddUserAccount: (account: UserAccount) => void;
  onUpdateUserPassword: (userId: string, newPass: string) => void;
  onToggleUserAccess: (userId: string) => void;
  onAddStudent: (student: Student) => void;
  onPromoteStudent: (studentId: string, targetClass: string) => void;
  onDeleteStudent: (studentId: string) => void;
  onUpdateStudent: (student: Student) => void;
  onUpdateTeacherDetails: (teacher: Teacher) => void;
  onUpdateStudentFee: (studentId: string, remainingFee: number) => void;
  onSendDirectMessage: (msg: DirectMessage) => void;
  onUpdateTeacherSalaryAndAttendance: (
    teacherId: string,
    monthlyAttendanceDays: number,
    monthlySalary: number,
    isSalaryPaid: boolean
  ) => void;
  onAddNotice: (notice: Notice) => void;
  onAddTimetableSlot: (slot: TimetableSlot) => void;
  onUpdateSchoolFacilityText: (text: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  userAccounts,
  students,
  teachers,
  attendanceRecords,
  notices,
  timetable,
  directMessages,
  schoolFacilityText,
  onAddUserAccount,
  onUpdateUserPassword,
  onToggleUserAccess,
  onAddStudent,
  onPromoteStudent,
  onDeleteStudent,
  onUpdateStudent,
  onUpdateTeacherDetails,
  onUpdateStudentFee,
  onSendDirectMessage,
  onUpdateTeacherSalaryAndAttendance,
  onAddNotice,
  onAddTimetableSlot,
  onUpdateSchoolFacilityText,
}) => {
  const [activeTab, setActiveTab] = useState<
    | 'OVERVIEW'
    | 'ADMISSION'
    | 'STUDENTS'
    | 'USERS'
    | 'FEES'
    | 'TEACHERS'
    | 'FACILITY'
    | 'TIMETABLE'
    | 'NOTICES'
  >('OVERVIEW');

  // Selected Student for Fee Receipt Modal
  const [receiptStudent, setReceiptStudent] = useState<Student | null>(null);

  // --- ADMISSION FORM STATE ---
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [studentName, setStudentName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [selectedClass, setSelectedClass] = useState('5th');
  const [section, setSection] = useState('A');
  const [parentName, setParentName] = useState('');
  const [parentMobile, setParentMobile] = useState('');
  const [transportOption, setTransportOption] = useState('0. No Transport');

  // Fee Calculation Mode: 'BREAKDOWN' (Option 1) vs 'MANUAL_YEARLY' (Option 2)
  const [feeCalculationMode, setFeeCalculationMode] = useState<'BREAKDOWN' | 'MANUAL_YEARLY'>('BREAKDOWN');
  const [manualYearlyFeeInput, setManualYearlyFeeInput] = useState<number>(8000);

  // Fee Breakdown inputs
  const [admissionFeeInput, setAdmissionFeeInput] = useState<number>(1000);
  const [monthlyRates, setMonthlyRates] = useState<MonthlyFeeBreakdown>({
    july: 600, august: 600, september: 600, october: 600, november: 600,
    december: 600, january: 600, february: 600, march: 600, april: 600,
  });
  const [transportFeeInput, setTransportFeeInput] = useState<number>(0);
  const [quarterlyFeeInput, setQuarterlyFeeInput] = useState<number>(300);
  const [halfYearlyFeeInput, setHalfYearlyFeeInput] = useState<number>(500);
  const [yearlyFeeInput, setYearlyFeeInput] = useState<number>(500);
  const [otherFeeInput, setOtherFeeInput] = useState<number>(200);
  const [paidFeeInput, setPaidFeeInput] = useState<number>(3000);
  const [admissionSuccessMsg, setAdmissionSuccessMsg] = useState('');

  // Auto-calculated Total Fee depending on active mode
  const totalMonthlySum = (Object.values(monthlyRates) as number[]).reduce((a: number, b: number) => a + Number(b || 0), 0);
  const itemizedCalculatedFee =
    Number(admissionFeeInput || 0) +
    totalMonthlySum +
    Number(transportFeeInput || 0) +
    Number(quarterlyFeeInput || 0) +
    Number(halfYearlyFeeInput || 0) +
    Number(yearlyFeeInput || 0) +
    Number(otherFeeInput || 0);

  const calculatedTotalFee =
    feeCalculationMode === 'MANUAL_YEARLY'
      ? Number(manualYearlyFeeInput || 0)
      : itemizedCalculatedFee;

  const calculatedRemainingFee = Math.max(0, calculatedTotalFee - Number(paidFeeInput || 0));

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle Photo Upload from device
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Camera capture simulation/prompt
  const handleCameraCapture = () => {
    if (fileInputRef.current) {
      fileInputRef.current.setAttribute('capture', 'environment');
      fileInputRef.current.click();
    }
  };

  // Auto adjust transport fee when transport route changes
  const handleTransportChange = (opt: string) => {
    setTransportOption(opt);
    if (opt.startsWith('0.')) {
      setTransportFeeInput(0);
    } else {
      setTransportFeeInput(3000);
    }
  };

  // Handle Admission Submit
  const handleAdmissionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName || !rollNo || !parentName || !parentMobile) {
      alert('Please fill all required student details.');
      return;
    }

    if (parentMobile.length !== 10) {
      alert('Parent Mobile Number must be exactly 10 digits.');
      return;
    }

    const fs: FeeStructure = {
      admissionFee: feeCalculationMode === 'MANUAL_YEARLY' ? manualYearlyFeeInput : admissionFeeInput,
      monthlyFees: feeCalculationMode === 'MANUAL_YEARLY' ? {
        july: 0, august: 0, september: 0, october: 0, november: 0,
        december: 0, january: 0, february: 0, march: 0, april: 0,
      } : { ...monthlyRates },
      transportFee: feeCalculationMode === 'MANUAL_YEARLY' ? 0 : transportFeeInput,
      quarterlyExamFee: feeCalculationMode === 'MANUAL_YEARLY' ? 0 : quarterlyFeeInput,
      halfYearlyExamFee: feeCalculationMode === 'MANUAL_YEARLY' ? 0 : halfYearlyFeeInput,
      yearlyExamFee: feeCalculationMode === 'MANUAL_YEARLY' ? 0 : yearlyFeeInput,
      otherFees: feeCalculationMode === 'MANUAL_YEARLY' ? 0 : otherFeeInput,
      totalFee: calculatedTotalFee,
      paidFee: paidFeeInput,
    };

    const newStudent: Student = {
      id: `std_${Date.now()}`,
      name: studentName.trim(),
      rollNo: rollNo.trim(),
      className: selectedClass,
      section: section,
      parentName: parentName.trim(),
      parentMobile: parentMobile.trim(),
      photoUrl: photoUrl || undefined,
      transportOption: transportOption,
      feeStructure: fs,
      remainingFee: calculatedRemainingFee,
      feeDueDate: '2026-08-31',
    };

    onAddStudent(newStudent);
    setAdmissionSuccessMsg(`Student ${newStudent.name} admitted successfully into Class ${newStudent.className}!`);
    
    // Reset form
    setStudentName('');
    setRollNo('');
    setParentName('');
    setParentMobile('');
    setPhotoUrl('');
    setAdmissionFeeInput(1000);
    setPaidFeeInput(3000);
    setTimeout(() => setAdmissionSuccessMsg(''), 4000);
  };

  // --- EDIT PASSWORDS STATE ---
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [newPasswordValue, setNewPasswordValue] = useState('');

  // --- REGISTER USER STATE ---
  const [newUserRole, setNewUserRole] = useState<'TEACHER' | 'PARENT'>('TEACHER');
  const [newUserName, setNewUserName] = useState('');
  const [newUserUsername, setNewUserUsername] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserMobile, setNewUserMobile] = useState('');
  const [newUserAssignedClass, setNewUserAssignedClass] = useState('5th');
  const [newUserLinkedStudentId, setNewUserLinkedStudentId] = useState('');
  const [userMsgSuccess, setUserMsgSuccess] = useState('');

  // Fee Notice Message state
  const [selectedStudentForMsg, setSelectedStudentForMsg] = useState<Student | null>(null);
  const [msgContent, setMsgContent] = useState('');
  const [customFeeAmount, setCustomFeeAmount] = useState<number>(0);

  // Teacher Edit state
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [tAttDays, setTAttDays] = useState<number>(24);
  const [tSalary, setTSalary] = useState<number>(20000);
  const [tPaid, setTPaid] = useState<boolean>(false);

  // Facility Text state
  const [facilityTextState, setFacilityTextState] = useState(schoolFacilityText);
  const [facilitySavedMsg, setFacilitySavedMsg] = useState('');

  // Notice form state
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeContent, setNoticeContent] = useState('');
  const [noticeTarget, setNoticeTarget] = useState<'ALL' | 'TEACHERS' | 'PARENTS'>('ALL');

  // Timetable form state
  const [ttClass, setTtClass] = useState('5th');
  const [ttDay, setTtDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday'>('Monday');
  const [ttPeriod, setTtPeriod] = useState<number>(1);
  const [ttSubject, setTtSubject] = useState('');
  const [ttTeacher, setTtTeacher] = useState('');
  const [ttTimeSlot, setTtTimeSlot] = useState('08:00 - 08:45 AM');

  // Search & Filter students list
  const [studentSearch, setStudentSearch] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');

  const filteredStudents = students.filter((s) => {
    const matchesClass = classFilter === 'ALL' || s.className === classFilter;
    const matchesSearch =
      s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.parentName.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.rollNo.includes(studentSearch);
    return matchesClass && matchesSearch;
  });

  const handleCreateUserAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserUsername || !newUserPassword) {
      alert('Please fill all required user fields.');
      return;
    }

    if (newUserMobile.length !== 10) {
      alert('Mobile number must be exactly 10 digits.');
      return;
    }

    const newAcc: UserAccount = {
      id: `usr_${Date.now()}`,
      username: newUserUsername.trim(),
      password: newUserPassword.trim(),
      role: newUserRole,
      name: newUserName.trim(),
      assignedClass: newUserRole === 'TEACHER' ? newUserAssignedClass : undefined,
      linkedStudentId: newUserRole === 'PARENT' ? newUserLinkedStudentId : undefined,
      isAccessGranted: true,
      mobileNumber: newUserMobile,
    };

    onAddUserAccount(newAcc);
    setUserMsgSuccess(`Account created for ${newAcc.name}!`);
    setNewUserName('');
    setNewUserUsername('');
    setNewUserPassword('');
    setNewUserMobile('');
    setTimeout(() => setUserMsgSuccess(''), 3000);
  };

  const handleSendFeeMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentForMsg) return;

    if (selectedStudentForMsg.parentMobile.length !== 10) {
      alert('Parent mobile number must be 10 digits.');
      return;
    }

    const msg: DirectMessage = {
      id: `msg_${Date.now()}`,
      parentId: `usr_${selectedStudentForMsg.id}`,
      parentName: selectedStudentForMsg.parentName,
      parentMobile: selectedStudentForMsg.parentMobile,
      studentName: selectedStudentForMsg.name,
      messageText:
        msgContent ||
        `Dear Parent, remaining fee balance for ${selectedStudentForMsg.name} is ₹${customFeeAmount}. Please pay at school counter.`,
      remainingFee: customFeeAmount,
      sentAt: new Date().toLocaleString(),
    };

    onSendDirectMessage(msg);
    onUpdateStudentFee(selectedStudentForMsg.id, customFeeAmount);
    alert(`Fee notice sent to ${selectedStudentForMsg.parentName} (${selectedStudentForMsg.parentMobile})!`);
    setSelectedStudentForMsg(null);
  };

  const handleSaveFacilityText = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSchoolFacilityText(facilityTextState);
    setFacilitySavedMsg('School facilities text updated successfully!');
    setTimeout(() => setFacilitySavedMsg(''), 3000);
  };

  const handlePostNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle || !noticeContent) return;

    const n: Notice = {
      id: `ntc_${Date.now()}`,
      title: noticeTitle,
      content: noticeContent,
      date: new Date().toISOString().split('T')[0],
      targetGroup: noticeTarget,
      postedBy: 'School Principal (Admin)',
    };

    onAddNotice(n);
    setNoticeTitle('');
    setNoticeContent('');
    alert('Notice published successfully!');
  };

  const handleCreateTimetableSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ttSubject || !ttTeacher) return;

    const slot: TimetableSlot = {
      id: `tt_${Date.now()}`,
      className: ttClass,
      day: ttDay,
      period: Number(ttPeriod),
      subject: ttSubject,
      teacherName: ttTeacher,
      timeSlot: ttTimeSlot,
    };

    onAddTimetableSlot(slot);
    setTtSubject('');
    setTtTeacher('');
    alert('Timetable period added!');
  };

  // Metrics
  const totalPendingFees = students.reduce((sum, s) => sum + s.remainingFee, 0);
  const classFeeData = SCHOOL_CLASSES.map((cls) => {
    const totalRemaining = students
      .filter((s) => s.className === cls)
      .reduce((sum, s) => sum + s.remainingFee, 0);
    return { name: cls, PendingFee: totalRemaining };
  });

  return (
    <div className="space-y-4">
      {/* Header Banner - Master Admin Controls */}
      <div className="bg-gradient-to-r from-amber-900/70 via-indigo-900/80 to-slate-900/90 backdrop-blur-xl text-white rounded-2xl p-4 shadow-2xl border border-amber-400/30 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-amber-300" />
            <h2 className="font-extrabold text-sm tracking-tight text-white uppercase">
              SINGLE ADMIN MASTER ERP PANEL
            </h2>
          </div>
          <p className="text-[11px] text-amber-200 mt-0.5 font-medium">
            Gayatri Bal Vidhya Niketan Shahnagar • Full Administrative Control
          </p>
        </div>
        <div className="text-right">
          <span className="text-[10px] bg-amber-400 text-slate-950 font-black px-2.5 py-1 rounded-lg border border-amber-300 uppercase shadow">
            Admin
          </span>
        </div>
      </div>

      {/* Sub-Navigation Pills */}
      <div className="flex overflow-x-auto gap-1.5 pb-1 scrollbar-none">
        {[
          { key: 'OVERVIEW', label: 'Overview', icon: BarChart2 },
          { key: 'ADMISSION', label: 'Admission Form', icon: FileText },
          { key: 'STUDENTS', label: 'Manage Students', icon: Users },
          { key: 'USERS', label: 'Login Passwords', icon: KeyRound },
          { key: 'FEES', label: 'Fee Notices', icon: IndianRupee },
          { key: 'TEACHERS', label: 'Staff Salaries', icon: Shield },
          { key: 'FACILITY', label: 'About Facilities', icon: Building2 },
          { key: 'TIMETABLE', label: 'Timetable', icon: Calendar },
          { key: 'NOTICES', label: 'Notices', icon: Bell },
        ].map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition border backdrop-blur-md ${
                isActive
                  ? 'bg-amber-400 text-slate-950 font-bold border-amber-300 shadow-lg shadow-amber-500/25'
                  : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
              }`}
            >
              <IconComponent className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/10 backdrop-blur-xl p-3.5 rounded-2xl border border-white/15 shadow-xl">
              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">
                Total Enrolled Students
              </span>
              <div className="text-xl font-black text-white mt-1">{students.length}</div>
              <span className="text-[10px] text-amber-300 font-semibold mt-0.5 block">
                KG-1 to 8th Class
              </span>
            </div>

            <div className="bg-white/10 backdrop-blur-xl p-3.5 rounded-2xl border border-white/15 shadow-xl">
              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">
                Teaching Faculty
              </span>
              <div className="text-xl font-black text-amber-300 mt-1">{teachers.length}</div>
              <span className="text-[10px] text-slate-300 font-semibold mt-0.5 block">
                Registered Teachers
              </span>
            </div>

            <div className="bg-white/10 backdrop-blur-xl p-3.5 rounded-2xl border border-white/15 shadow-xl col-span-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">
                  Total Pending Fees (Admin Only)
                </span>
                <span className="text-xs bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-md border border-amber-500/40">
                  Due Alert
                </span>
              </div>
              <div className="text-2xl font-black text-amber-400 mt-1 font-mono">
                ₹{totalPendingFees.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-slate-300 mt-1">
                Only Admin can view remaining fees and dispatch fee notices to parents.
              </p>
            </div>
          </div>

          {/* Recharts Analytics */}
          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-white/15 shadow-xl">
            <h3 className="text-xs font-bold text-white mb-3 flex items-center justify-between">
              <span>Pending Fees Across Classes (KG-1 to 8th)</span>
              <span className="text-[10px] text-amber-300 font-medium">Live Chart</span>
            </h3>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={classFeeData}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} />
                  <YAxis stroke="#94a3b8" fontSize={9} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.95)',
                      borderColor: 'rgba(251, 191, 36, 0.4)',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '11px',
                    }}
                    formatter={(value) => `₹${value}`}
                  />
                  <Bar dataKey="PendingFee" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ADMISSION FORM */}
      {activeTab === 'ADMISSION' && (
        <div className="space-y-4">
          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-white/15 shadow-xl space-y-4">
            <div className="border-b border-white/10 pb-2">
              <h3 className="text-xs font-extrabold text-amber-300 flex items-center gap-2 uppercase tracking-wider">
                <FileText className="w-4 h-4" />
                <span>New Student Admission Form (KG-1 to 8th)</span>
              </h3>
              <p className="text-[10px] text-slate-300 mt-0.5">
                Complete student enrollment, photo attachment, transport selection, and auto-computed fee breakdown.
              </p>
            </div>

            {admissionSuccessMsg && (
              <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs rounded-xl flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{admissionSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleAdmissionSubmit} className="space-y-4 text-xs">
              
              {/* Photo Upload Section */}
              <div className="p-3 bg-white/5 rounded-2xl border border-white/10 space-y-2">
                <label className="block font-bold text-slate-200">
                  Student Photo Upload / Camera Capture
                </label>

                <div className="flex items-center gap-4">
                  {photoUrl ? (
                    <div className="relative w-20 h-20 shrink-0">
                      <img
                        src={photoUrl}
                        alt="Student Preview"
                        className="w-20 h-20 rounded-xl object-cover border-2 border-amber-300 shadow-md"
                      />
                      <button
                        type="button"
                        onClick={() => setPhotoUrl('')}
                        className="absolute -top-1 -right-1 bg-rose-600 text-white p-0.5 rounded-full"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-white/10 border-2 border-dashed border-white/20 flex items-center justify-center text-slate-400 shrink-0">
                      <Camera className="w-8 h-8 opacity-60" />
                    </div>
                  )}

                  <div className="space-y-2 flex-1">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex-1 py-2 px-3 bg-white/10 hover:bg-white/20 text-slate-200 font-bold rounded-xl text-[11px] flex items-center justify-center gap-1.5 border border-white/15 transition"
                      >
                        <Upload className="w-3.5 h-3.5 text-amber-300" />
                        <span>Upload Photo</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCameraCapture}
                        className="flex-1 py-2 px-3 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold rounded-xl text-[11px] flex items-center justify-center gap-1.5 border border-amber-500/40 transition"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Take Photo</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Basic Details */}
              <div className="space-y-3">
                <h4 className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                  Basic Student Information
                </h4>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Student Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter student's full name"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full p-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:border-amber-400"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Class *</label>
                    <select
                      value={selectedClass}
                      onChange={(e) => setSelectedClass(e.target.value)}
                      className="w-full p-2.5 bg-slate-900 border border-white/20 rounded-xl text-white font-bold focus:border-amber-400"
                    >
                      {SCHOOL_CLASSES.map((cls) => (
                        <option key={cls} value={cls}>
                          {cls}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Section</label>
                    <select
                      value={section}
                      onChange={(e) => setSection(e.target.value)}
                      className="w-full p-2.5 bg-slate-900 border border-white/20 rounded-xl text-white focus:border-amber-400"
                    >
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="C">C</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Roll No. *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 108"
                      value={rollNo}
                      onChange={(e) => setRollNo(e.target.value)}
                      className="w-full p-2.5 bg-white/10 border border-white/20 rounded-xl text-white font-mono focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Father / Parent Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="Father's full name"
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      className="w-full p-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Parent Mobile (10 Digits) *</label>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      placeholder="10-digit mobile"
                      value={parentMobile}
                      onChange={(e) => setParentMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      className="w-full p-2.5 bg-white/10 border border-white/20 rounded-xl text-white font-mono focus:border-amber-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Transport Route Selection (Options 0 to 8)
                  </label>
                  <select
                    value={transportOption}
                    onChange={(e) => handleTransportChange(e.target.value)}
                    className="w-full p-2.5 bg-slate-900 border border-white/20 rounded-xl text-white focus:border-amber-400"
                  >
                    {TRANSPORT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Fee Mode Selector Header */}
              <div className="p-3.5 bg-gradient-to-r from-amber-950/80 via-slate-900 to-indigo-950/80 rounded-2xl border border-amber-400/40 shadow-xl space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <div>
                    <h4 className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                      <IndianRupee className="w-4 h-4 text-amber-400" />
                      <span>Select Student Fee Mode (Option 1 or Option 2)</span>
                    </h4>
                    <p className="text-[10px] text-slate-300 mt-0.5">
                      Choose Option 1 (Detailed Breakdown) OR Option 2 (Manual Total Yearly Fee). Selecting one automatically locks the other.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  {/* Option 1 Button */}
                  <button
                    type="button"
                    onClick={() => setFeeCalculationMode('BREAKDOWN')}
                    className={`p-3 rounded-xl border text-left transition flex flex-col justify-between ${
                      feeCalculationMode === 'BREAKDOWN'
                        ? 'bg-amber-400/25 border-amber-400 text-white shadow-lg ring-1 ring-amber-400'
                        : 'bg-slate-900/80 border-white/15 text-slate-400 hover:bg-white/5 opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-amber-300">Option 1: Detailed Breakdown</span>
                      {feeCalculationMode === 'BREAKDOWN' ? (
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-rose-400" />
                      )}
                    </div>
                    <p className="text-[10px] text-slate-300 mt-1">
                      Itemized admission, 10-month tuition, transport & exam fees (Auto-Sum).
                    </p>
                    {feeCalculationMode !== 'BREAKDOWN' && (
                      <span className="text-[9px] font-bold text-rose-300 mt-1 block">🔒 LOCKED (Click to switch)</span>
                    )}
                  </button>

                  {/* Option 2 Button */}
                  <button
                    type="button"
                    onClick={() => setFeeCalculationMode('MANUAL_YEARLY')}
                    className={`p-3 rounded-xl border text-left transition flex flex-col justify-between ${
                      feeCalculationMode === 'MANUAL_YEARLY'
                        ? 'bg-amber-400/25 border-amber-400 text-white shadow-lg ring-1 ring-amber-400'
                        : 'bg-slate-900/80 border-white/15 text-slate-400 hover:bg-white/5 opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-amber-300">Option 2: Manual Total Yearly Fee</span>
                      {feeCalculationMode === 'MANUAL_YEARLY' ? (
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-rose-400" />
                      )}
                    </div>
                    <p className="text-[10px] text-slate-300 mt-1">
                      Fill total annual lump-sum fee manually (Option 1 breakdown is locked).
                    </p>
                    {feeCalculationMode !== 'MANUAL_YEARLY' && (
                      <span className="text-[9px] font-bold text-rose-300 mt-1 block">🔒 LOCKED (Click to switch)</span>
                    )}
                  </button>
                </div>
              </div>

              {/* OPTION 1: DETAILED BREAKDOWN CONTAINER */}
              <div
                className={`p-3.5 rounded-2xl border transition-all space-y-3 ${
                  feeCalculationMode === 'BREAKDOWN'
                    ? 'bg-white/5 border-amber-400/30'
                    : 'bg-slate-950/60 border-slate-800 opacity-50'
                }`}
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                  <h4 className="text-[11px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    {feeCalculationMode !== 'BREAKDOWN' && <Lock className="w-3.5 h-3.5 text-rose-400" />}
                    <span>Option 1: Detailed Fee Breakdown & Auto-Sum</span>
                  </h4>
                  {feeCalculationMode === 'BREAKDOWN' ? (
                    <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-md border border-emerald-500/40 font-bold">
                      ACTIVE • Monthly Tuition: ₹{totalMonthlySum}
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-rose-300 bg-rose-500/20 px-2 py-0.5 rounded-md border border-rose-500/40">
                      🔒 LOCKED BY OPTION 2
                    </span>
                  )}
                </div>

                <fieldset disabled={feeCalculationMode !== 'BREAKDOWN'} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Admission Fee (₹)</label>
                      <input
                        type="number"
                        value={admissionFeeInput}
                        onChange={(e) => setAdmissionFeeInput(Number(e.target.value))}
                        className="w-full p-2 bg-white/10 border border-white/20 rounded-xl text-white font-mono disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Transport Fee (₹)</label>
                      <input
                        type="number"
                        value={transportFeeInput}
                        onChange={(e) => setTransportFeeInput(Number(e.target.value))}
                        className="w-full p-2 bg-white/10 border border-white/20 rounded-xl text-white font-mono disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>

                  {/* Monthly Fees Inputs (July - April) */}
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1.5">
                      Monthly Tuition Fees (July to April - 10 Months)
                    </label>
                    <div className="grid grid-cols-5 gap-1.5">
                      {MONTH_NAMES.map(({ key, label }) => (
                        <div key={key}>
                          <span className="text-[9px] text-slate-400 block uppercase text-center font-bold">{label}</span>
                          <input
                            type="number"
                            value={monthlyRates[key]}
                            onChange={(e) =>
                              setMonthlyRates({
                                ...monthlyRates,
                                [key]: Number(e.target.value),
                              })
                            }
                            className="w-full p-1 text-center bg-white/10 border border-white/20 rounded-lg text-[11px] text-white font-mono disabled:opacity-50 disabled:cursor-not-allowed"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Quarterly Exam (₹)</label>
                      <input
                        type="number"
                        value={quarterlyFeeInput}
                        onChange={(e) => setQuarterlyFeeInput(Number(e.target.value))}
                        className="w-full p-2 bg-white/10 border border-white/20 rounded-xl text-white font-mono disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Half Yearly Exam (₹)</label>
                      <input
                        type="number"
                        value={halfYearlyFeeInput}
                        onChange={(e) => setHalfYearlyFeeInput(Number(e.target.value))}
                        className="w-full p-2 bg-white/10 border border-white/20 rounded-xl text-white font-mono disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Yearly Exam (₹)</label>
                      <input
                        type="number"
                        value={yearlyFeeInput}
                        onChange={(e) => setYearlyFeeInput(Number(e.target.value))}
                        className="w-full p-2 bg-white/10 border border-white/20 rounded-xl text-white font-mono disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Other / Misc Fees (₹)</label>
                      <input
                        type="number"
                        value={otherFeeInput}
                        onChange={(e) => setOtherFeeInput(Number(e.target.value))}
                        className="w-full p-2 bg-white/10 border border-white/20 rounded-xl text-white font-mono disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <span className="block font-semibold text-slate-300 mb-1">Option 1 Auto Sum (₹)</span>
                      <div className="p-2 bg-amber-500/10 border border-amber-400/30 rounded-xl text-amber-300 font-mono font-bold text-center">
                        ₹{itemizedCalculatedFee.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                </fieldset>
              </div>

              {/* OPTION 2: TOTAL YEARLY FEES (MANUAL) CONTAINER */}
              <div
                className={`p-3.5 rounded-2xl border transition-all space-y-3 ${
                  feeCalculationMode === 'MANUAL_YEARLY'
                    ? 'bg-amber-500/10 border-amber-400/50 shadow-xl'
                    : 'bg-slate-950/60 border-slate-800 opacity-50'
                }`}
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                  <h4 className="text-[11px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    {feeCalculationMode !== 'MANUAL_YEARLY' && <Lock className="w-3.5 h-3.5 text-rose-400" />}
                    <span>Option 2: Total Yearly Fees (Manual Fill)</span>
                  </h4>
                  {feeCalculationMode === 'MANUAL_YEARLY' ? (
                    <span className="text-[10px] font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-md border border-emerald-500/40">
                      ACTIVE • Manual Lump-Sum Fee Mode
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-rose-300 bg-rose-500/20 px-2 py-0.5 rounded-md border border-rose-500/40">
                      🔒 LOCKED BY OPTION 1
                    </span>
                  )}
                </div>

                <fieldset disabled={feeCalculationMode !== 'MANUAL_YEARLY'} className="space-y-3">
                  <div>
                    <label className="block font-bold text-amber-300 mb-1 text-xs">
                      Total Lump-Sum Yearly Fee (₹) *
                    </label>
                    <input
                      type="number"
                      value={manualYearlyFeeInput}
                      onChange={(e) => setManualYearlyFeeInput(Number(e.target.value))}
                      placeholder="Enter total annual fee (e.g. 8000)"
                      className="w-full p-3 bg-slate-900 border-2 border-amber-400/60 rounded-xl text-white text-base font-extrabold font-mono focus:border-amber-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <p className="text-[10px] text-slate-300 mt-1">
                      When Option 2 is selected, Option 1 breakdown is locked and this total lump sum is assigned as the student's full annual fee.
                    </p>
                  </div>
                </fieldset>
              </div>

              {/* PAYMENT & FINAL SUMMARY BOX */}
              <div className="p-3 bg-slate-900/90 rounded-2xl border border-amber-400/40 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Initial Paid Amount (₹)</label>
                    <input
                      type="number"
                      value={paidFeeInput}
                      onChange={(e) => setPaidFeeInput(Number(e.target.value))}
                      className="w-full p-2 bg-white/10 border border-white/20 rounded-xl text-white font-mono"
                    />
                  </div>

                  <div className="p-2 bg-amber-500/15 rounded-xl border border-amber-400/40 flex flex-col justify-center text-right">
                    <span className="text-[10px] text-slate-300 font-bold uppercase">
                      Final Calculated Total Annual Fee
                    </span>
                    <span className="text-base font-black text-amber-300 font-mono">
                      ₹{calculatedTotalFee.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] text-slate-300">
                      Due Balance: <strong className="text-rose-300">₹{calculatedRemainingFee}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold rounded-xl shadow-lg border border-amber-300 text-xs transition active:scale-98"
              >
                Submit & Admit New Student
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: MANAGE STUDENTS & PROMOTION */}
      {activeTab === 'STUDENTS' && (
        <div className="space-y-4">
          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-white/15 shadow-xl space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-300" />
                <span>Student Management & Class Promotion</span>
              </h3>
              <span className="text-[10px] font-mono text-slate-300">
                {filteredStudents.length} Students
              </span>
            </div>

            {/* Filter controls */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <input
                type="text"
                placeholder="Search by name, roll, parent..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                className="p-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 text-xs"
              />

              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="p-2 bg-slate-900 border border-white/20 rounded-xl text-white text-xs font-bold"
              >
                <option value="ALL">All Classes (KG-1 to 8th)</option>
                {SCHOOL_CLASSES.map((cls) => (
                  <option key={cls} value={cls}>
                    Class {cls}
                  </option>
                ))}
              </select>
            </div>

            {/* Student Cards List */}
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {filteredStudents.length === 0 ? (
                <p className="text-xs text-slate-400 italic text-center py-6">
                  No students found for selected filter.
                </p>
              ) : (
                filteredStudents.map((std) => (
                  <div
                    key={std.id}
                    className="p-3.5 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 space-y-2.5 text-xs text-slate-200 shadow-md"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        {std.photoUrl ? (
                          <img
                            src={std.photoUrl}
                            alt={std.name}
                            className="w-11 h-11 rounded-xl object-cover border border-amber-300/50 shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/30 text-amber-300 flex items-center justify-center font-bold shrink-0">
                            #{std.rollNo}
                          </div>
                        )}
                        <div>
                          <h4 className="font-bold text-white text-xs">{std.name}</h4>
                          <div className="text-[10px] text-slate-300 mt-0.5 space-x-2">
                            <span className="bg-amber-400/20 text-amber-300 font-bold px-1.5 py-0.5 rounded border border-amber-400/30">
                              Class {std.className}
                            </span>
                            <span>Roll #{std.rollNo}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[10px] text-slate-400 block">Due Fee</span>
                        <span
                          className={`font-mono font-bold text-xs ${
                            std.remainingFee > 0 ? 'text-amber-300' : 'text-emerald-300'
                          }`}
                        >
                          ₹{std.remainingFee}
                        </span>
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-300 pt-1 border-t border-white/10 flex justify-between items-center">
                      <div>
                        Father: <strong className="text-white">{std.parentName}</strong> ({std.parentMobile})
                      </div>
                      <div className="text-teal-300 font-medium">
                        Route: {std.transportOption}
                      </div>
                    </div>

                    {/* Admin Action Bar for Student */}
                    <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-1.5">
                      {/* Promote Dropdown */}
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-300 font-semibold">Promote To:</span>
                        <select
                          value={std.className}
                          onChange={(e) => onPromoteStudent(std.id, e.target.value)}
                          className="p-1 bg-slate-900 border border-white/20 rounded-lg text-[10px] font-bold text-amber-300"
                        >
                          {SCHOOL_CLASSES.map((cls) => (
                            <option key={cls} value={cls}>
                              Class {cls}
                            </option>
                          ))}
                          <option value="Graduated">8th Passed Out</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setReceiptStudent(std)}
                          className="px-2 py-1 bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/40 rounded-lg text-[10px] font-bold flex items-center gap-1 transition"
                        >
                          <Receipt className="w-3 h-3" />
                          <span>Receipt</span>
                        </button>

                        <button
                          onClick={() => {
                            if (confirm(`Are you sure you want to permanently delete student ${std.name}?`)) {
                              onDeleteStudent(std.id);
                            }
                          }}
                          className="px-2 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-lg text-[10px] font-bold flex items-center gap-1 transition"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: LOGIN PASSWORDS & USER ACCOUNTS */}
      {activeTab === 'USERS' && (
        <div className="space-y-4">
          {/* Header Banner */}
          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-white/15 shadow-xl space-y-2">
            <h3 className="text-xs font-bold text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-amber-300" />
              <span>Admin Control: Teacher & Parent Passwords</span>
            </h3>
            <p className="text-[11px] text-slate-300">
              Manage and update login passwords separately for Teachers, Parents, and Admin staff.
            </p>
          </div>

          {/* SECTION 1: TEACHERS PASSWORDS */}
          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-teal-500/30 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h4 className="text-xs font-extrabold text-teal-300 flex items-center gap-2 uppercase tracking-wider">
                <GraduationCap className="w-4 h-4 text-teal-400" />
                <span>1. Teacher Accounts & Passwords</span>
              </h4>
              <span className="text-[10px] font-bold bg-teal-500/20 text-teal-200 border border-teal-500/40 px-2 py-0.5 rounded-full font-mono">
                {userAccounts.filter((a) => a.role === 'TEACHER').length} Teachers
              </span>
            </div>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {userAccounts.filter((a) => a.role === 'TEACHER').length === 0 ? (
                <p className="text-xs text-slate-400 italic text-center py-4">No teacher accounts found.</p>
              ) : (
                userAccounts
                  .filter((a) => a.role === 'TEACHER')
                  .map((acc) => (
                    <div
                      key={acc.id}
                      className="p-3 bg-teal-950/30 backdrop-blur-md rounded-xl border border-teal-500/30 flex flex-col gap-2 text-xs text-slate-200 shadow-md"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-xs">{acc.name}</span>
                            <span className="bg-teal-500/20 text-teal-300 border border-teal-500/40 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase">
                              {acc.classTeacherOf ? `Class ${acc.classTeacherOf}` : 'TEACHER'}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-300 mt-1 space-x-3 font-mono flex items-center flex-wrap">
                            <span>Username: <code className="bg-white/10 px-1.5 py-0.5 rounded text-teal-200 font-bold">{acc.username}</code></span>
                            <span>Current Pass: <code className="bg-amber-400/20 px-1.5 py-0.5 rounded text-amber-300 font-extrabold border border-amber-400/30">{acc.password}</code></span>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setEditingUserId(acc.id);
                            setNewPasswordValue(acc.password);
                          }}
                          className="px-2.5 py-1.5 bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/40 rounded-xl text-[10px] font-bold transition shrink-0 active:scale-95"
                        >
                          Change Password
                        </button>
                      </div>

                      {editingUserId === acc.id && (
                        <div className="bg-slate-900 p-3 rounded-xl border border-amber-400 space-y-2 text-xs animate-fade-in mt-1">
                          <div>
                            <label className="block font-semibold text-amber-300 mb-1 text-[11px]">Set New Password for {acc.name}</label>
                            <input
                              type="text"
                              value={newPasswordValue}
                              onChange={(e) => setNewPasswordValue(e.target.value)}
                              className="w-full p-2 bg-white/10 border border-white/20 rounded-xl text-white font-mono text-xs font-bold"
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => setEditingUserId(null)}
                              className="flex-1 py-1.5 bg-white/10 text-slate-300 font-bold rounded-lg text-[10px]"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => {
                                if (newPasswordValue.trim()) {
                                  onUpdateUserPassword(acc.id, newPasswordValue.trim());
                                  setEditingUserId(null);
                                  alert(`Teacher password for ${acc.name} updated to: ${newPasswordValue}`);
                                }
                              }}
                              className="flex-1 py-1.5 bg-amber-400 text-slate-950 font-extrabold rounded-lg text-[10px] shadow"
                            >
                              Save Teacher Password
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
              )}
            </div>
          </div>

          {/* SECTION 2: PARENTS PASSWORDS */}
          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-indigo-500/30 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h4 className="text-xs font-extrabold text-indigo-300 flex items-center gap-2 uppercase tracking-wider">
                <Users className="w-4 h-4 text-indigo-400" />
                <span>2. Parent Accounts & Passwords</span>
              </h4>
              <span className="text-[10px] font-bold bg-indigo-500/20 text-indigo-200 border border-indigo-500/40 px-2 py-0.5 rounded-full font-mono">
                {userAccounts.filter((a) => a.role === 'PARENT').length} Parents
              </span>
            </div>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {userAccounts.filter((a) => a.role === 'PARENT').length === 0 ? (
                <p className="text-xs text-slate-400 italic text-center py-4">No parent accounts found.</p>
              ) : (
                userAccounts
                  .filter((a) => a.role === 'PARENT')
                  .map((acc) => (
                    <div
                      key={acc.id}
                      className="p-3 bg-indigo-950/30 backdrop-blur-md rounded-xl border border-indigo-500/30 flex flex-col gap-2 text-xs text-slate-200 shadow-md"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-xs">{acc.name}</span>
                            <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase">
                              PARENT
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-300 mt-1 space-x-3 font-mono flex items-center flex-wrap">
                            <span>Username (Roll/Mobile): <code className="bg-white/10 px-1.5 py-0.5 rounded text-indigo-200 font-bold">{acc.username}</code></span>
                            <span>Current Pass: <code className="bg-amber-400/20 px-1.5 py-0.5 rounded text-amber-300 font-extrabold border border-amber-400/30">{acc.password}</code></span>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setEditingUserId(acc.id);
                            setNewPasswordValue(acc.password);
                          }}
                          className="px-2.5 py-1.5 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 rounded-xl text-[10px] font-bold transition shrink-0 active:scale-95"
                        >
                          Change Password
                        </button>
                      </div>

                      {editingUserId === acc.id && (
                        <div className="bg-slate-900 p-3 rounded-xl border border-amber-400 space-y-2 text-xs animate-fade-in mt-1">
                          <div>
                            <label className="block font-semibold text-amber-300 mb-1 text-[11px]">Set New Password for Parent ({acc.name})</label>
                            <input
                              type="text"
                              value={newPasswordValue}
                              onChange={(e) => setNewPasswordValue(e.target.value)}
                              className="w-full p-2 bg-white/10 border border-white/20 rounded-xl text-white font-mono text-xs font-bold"
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => setEditingUserId(null)}
                              className="flex-1 py-1.5 bg-white/10 text-slate-300 font-bold rounded-lg text-[10px]"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => {
                                if (newPasswordValue.trim()) {
                                  onUpdateUserPassword(acc.id, newPasswordValue.trim());
                                  setEditingUserId(null);
                                  alert(`Parent password for ${acc.name} updated to: ${newPasswordValue}`);
                                }
                              }}
                              className="flex-1 py-1.5 bg-amber-400 text-slate-950 font-extrabold rounded-lg text-[10px] shadow"
                            >
                              Save Parent Password
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
              )}
            </div>
          </div>

          {/* SECTION 3: ADMIN ACCOUNTS */}
          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-amber-500/30 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h4 className="text-xs font-extrabold text-amber-300 flex items-center gap-2 uppercase tracking-wider">
                <Shield className="w-4 h-4 text-amber-400" />
                <span>3. Admin Account Credentials</span>
              </h4>
              <span className="text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-mono">
                Master Admin
              </span>
            </div>

            <div className="space-y-2">
              {userAccounts
                .filter((a) => a.role === 'ADMIN')
                .map((acc) => (
                  <div
                    key={acc.id}
                    className="p-3 bg-amber-950/30 backdrop-blur-md rounded-xl border border-amber-500/30 flex flex-col gap-2 text-xs text-slate-200"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-xs">{acc.name}</span>
                          <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase">
                            ADMIN MASTER
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-300 mt-1 space-x-3 font-mono flex items-center flex-wrap">
                          <span>Username: <code className="bg-white/10 px-1.5 py-0.5 rounded text-amber-300 font-bold">{acc.username}</code></span>
                          <span>Password: <code className="bg-emerald-400/20 px-1.5 py-0.5 rounded text-emerald-300 font-extrabold border border-emerald-400/30">{acc.password}</code></span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setEditingUserId(acc.id);
                          setNewPasswordValue(acc.password);
                        }}
                        className="px-2.5 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl text-[10px] font-bold transition shrink-0 active:scale-95"
                      >
                        Change Admin Password
                      </button>
                    </div>

                    {editingUserId === acc.id && (
                      <div className="bg-slate-900 p-3 rounded-xl border border-amber-400 space-y-2 text-xs animate-fade-in mt-1">
                        <div>
                          <label className="block font-semibold text-amber-300 mb-1 text-[11px]">Set New Admin Password</label>
                          <input
                            type="text"
                            value={newPasswordValue}
                            onChange={(e) => setNewPasswordValue(e.target.value)}
                            className="w-full p-2 bg-white/10 border border-white/20 rounded-xl text-white font-mono text-xs font-bold"
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditingUserId(null)}
                            className="flex-1 py-1.5 bg-white/10 text-slate-300 font-bold rounded-lg text-[10px]"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => {
                              if (newPasswordValue.trim()) {
                                onUpdateUserPassword(acc.id, newPasswordValue.trim());
                                setEditingUserId(null);
                                alert(`Admin password updated to: ${newPasswordValue}`);
                              }
                            }}
                            className="flex-1 py-1.5 bg-amber-400 text-slate-950 font-extrabold rounded-lg text-[10px] shadow"
                          >
                            Save Admin Password
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>

          {/* Add New User Account Card */}
          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-white/15 shadow-xl space-y-3">
            <h4 className="text-xs font-bold text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-teal-400" />
              <span>Create New User Account</span>
            </h4>

            {userMsgSuccess && (
              <div className="p-2.5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs rounded-xl flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>{userMsgSuccess}</span>
              </div>
            )}

            <form onSubmit={handleCreateUserAccount} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNewUserRole('TEACHER')}
                  className={`py-2 font-bold rounded-xl border text-xs ${
                    newUserRole === 'TEACHER'
                      ? 'bg-amber-400 text-slate-950 font-bold border-amber-300'
                      : 'bg-white/5 text-slate-300 border-white/15'
                  }`}
                >
                  TEACHER
                </button>
                <button
                  type="button"
                  onClick={() => setNewUserRole('PARENT')}
                  className={`py-2 font-bold rounded-xl border text-xs ${
                    newUserRole === 'PARENT'
                      ? 'bg-amber-400 text-slate-950 font-bold border-amber-300'
                      : 'bg-white/5 text-slate-300 border-white/15'
                  }`}
                >
                  PARENT
                </button>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="e.g. Ramesh Sir"
                  className="w-full p-2.5 bg-white/10 border border-white/20 rounded-xl text-white text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Username</label>
                  <input
                    type="text"
                    required
                    value={newUserUsername}
                    onChange={(e) => setNewUserUsername(e.target.value)}
                    placeholder="e.g. teacher_ramesh"
                    className="w-full p-2.5 bg-white/10 border border-white/20 rounded-xl text-white text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Password</label>
                  <input
                    type="text"
                    required
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    placeholder="Set password"
                    className="w-full p-2.5 bg-white/10 border border-white/20 rounded-xl text-white text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Mobile (10 Digits)</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={newUserMobile}
                  onChange={(e) => setNewUserMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10-digit mobile"
                  className="w-full p-2.5 bg-white/10 border border-white/20 rounded-xl text-white text-xs font-mono"
                />
              </div>

              {newUserRole === 'TEACHER' && (
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Designated Class</label>
                  <select
                    value={newUserAssignedClass}
                    onChange={(e) => setNewUserAssignedClass(e.target.value)}
                    className="w-full p-2.5 bg-slate-900 border border-white/20 rounded-xl text-white text-xs font-bold"
                  >
                    {SCHOOL_CLASSES.map((cls) => (
                      <option key={cls} value={cls}>
                        Class {cls}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {newUserRole === 'PARENT' && (
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Link to Student</label>
                  <select
                    value={newUserLinkedStudentId}
                    onChange={(e) => setNewUserLinkedStudentId(e.target.value)}
                    className="w-full p-2.5 bg-slate-900 border border-white/20 rounded-xl text-white text-xs"
                  >
                    <option value="">-- Select Child --</option>
                    {students.map((std) => (
                      <option key={std.id} value={std.id}>
                        {std.name} (Class {std.className}) - Roll #{std.rollNo}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-teal-500 to-indigo-600 text-white font-bold text-xs rounded-xl shadow-lg border border-white/20"
              >
                Register & Grant Access
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 5: REMAINING FEES & NOTICES */}
      {activeTab === 'FEES' && (
        <div className="space-y-4">
          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-white/15 shadow-xl space-y-3">
            <h3 className="text-xs font-bold text-white flex items-center justify-between">
              <span>Student Fee Dispatch Panel</span>
              <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-slate-300 font-mono">
                {students.length} Students
              </span>
            </h3>

            <div className="space-y-2.5">
              {students.map((std) => (
                <div
                  key={std.id}
                  className="p-3 bg-white/5 backdrop-blur-md rounded-xl border border-white/10 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-xs text-white">{std.name}</span>
                      <span className="text-[10px] text-slate-400 ml-2">
                        Class {std.className} (Roll #{std.rollNo})
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        std.remainingFee > 0
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      }`}
                    >
                      {std.remainingFee > 0 ? `₹${std.remainingFee} Due` : 'Fully Paid'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-300 pt-1 border-t border-white/10">
                    <div>
                      <span>Parent: {std.parentName}</span>
                      <span className="font-mono text-slate-400 ml-2">({std.parentMobile})</span>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedStudentForMsg(std);
                        setCustomFeeAmount(std.remainingFee);
                        setMsgContent(
                          `Dear Parent, fee balance of ₹${std.remainingFee} for ${std.name} is pending at Gayatri Bal Vidhya Niketan Shahnagar. Kindly submit at school counter.`
                        );
                      }}
                      className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-[10px] font-extrabold flex items-center gap-1 shadow-md transition"
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>Dispatch Fee Notice</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Send Message Modal */}
          {selectedStudentForMsg && (
            <div className="bg-slate-900/90 backdrop-blur-2xl p-4 rounded-2xl border-2 border-amber-400 shadow-2xl space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-xs text-amber-300 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-amber-400" />
                  <span>Send Fee Notice to {selectedStudentForMsg.parentName}</span>
                </h4>
                <button
                  onClick={() => setSelectedStudentForMsg(null)}
                  className="text-slate-400 hover:text-white text-xs font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSendFeeMessage} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Parent Mobile (Strict 10 Digits)
                  </label>
                  <input
                    type="text"
                    disabled
                    value={selectedStudentForMsg.parentMobile}
                    className="w-full p-2 bg-white/5 border border-white/10 rounded-xl text-xs font-mono text-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Update Pending Fee Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={customFeeAmount}
                    onChange={(e) => setCustomFeeAmount(Number(e.target.value))}
                    className="w-full p-2 bg-white/10 border border-white/20 rounded-xl text-xs font-bold text-white focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Message Content
                  </label>
                  <textarea
                    rows={3}
                    value={msgContent}
                    onChange={(e) => setMsgContent(e.target.value)}
                    className="w-full p-2 bg-white/10 border border-white/20 rounded-xl text-xs text-white focus:border-amber-400"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedStudentForMsg(null)}
                    className="flex-1 py-2 bg-white/10 text-slate-200 font-bold rounded-xl text-xs hover:bg-white/20"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-amber-400 text-slate-950 font-bold rounded-xl text-xs shadow-lg border border-amber-300"
                  >
                    Dispatch Notice
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* TAB 6: TEACHER STAFF SALARY */}
      {activeTab === 'TEACHERS' && (
        <div className="space-y-4">
          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-white/15 shadow-xl">
            <h3 className="text-xs font-bold text-white mb-1">
              Teacher Attendance & Monthly Salary Management
            </h3>
            <p className="text-[11px] text-slate-300 mb-4">
              Admin decides monthly attendance days and sets salary status for each teacher.
            </p>

            <div className="space-y-3">
              {teachers.map((tch) => (
                <div
                  key={tch.id}
                  className="p-3 bg-white/5 backdrop-blur-md rounded-xl border border-white/10 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-xs text-white">{tch.name}</span>
                      <span className="text-[10px] bg-teal-500/20 text-teal-300 border border-teal-500/40 font-bold px-2 py-0.5 rounded ml-2">
                        Class {tch.assignedClass} Teacher
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-amber-300 font-mono">
                      ₹{tch.monthlySalary.toLocaleString('en-IN')}/mo
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <div>
                      <span>Attendance: </span>
                      <span className="font-bold text-white font-mono">
                        {tch.monthlyAttendanceDays} / {tch.totalWorkingDays} Days
                      </span>
                    </div>
                    <div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          tch.isSalaryPaid
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        }`}
                      >
                        {tch.isSalaryPaid ? 'Salary Paid' : 'Pending Salary'}
                      </span>
                    </div>
                  </div>

                  {editingTeacherId === tch.id ? (
                    <div className="bg-slate-900/90 p-3 rounded-xl border border-amber-400 space-y-2 text-xs mt-1">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-300">
                            Attendance Days
                          </label>
                          <input
                            type="number"
                            max={26}
                            value={tAttDays}
                            onChange={(e) => setTAttDays(Number(e.target.value))}
                            className="w-full p-1.5 bg-white/10 border border-white/20 rounded text-xs text-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-300">
                            Monthly Salary (₹)
                          </label>
                          <input
                            type="number"
                            value={tSalary}
                            onChange={(e) => setTSalary(Number(e.target.value))}
                            className="w-full p-1.5 bg-white/10 border border-white/20 rounded text-xs text-white font-mono"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`paid_${tch.id}`}
                          checked={tPaid}
                          onChange={(e) => setTPaid(e.target.checked)}
                          className="w-4 h-4 text-amber-400 rounded accent-amber-400"
                        />
                        <label htmlFor={`paid_${tch.id}`} className="text-xs font-semibold text-slate-200">
                          Mark Monthly Salary as Paid
                        </label>
                      </div>

                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={() => setEditingTeacherId(null)}
                          className="flex-1 py-1 bg-white/10 text-slate-300 font-bold rounded-lg text-[10px]"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            onUpdateTeacherSalaryAndAttendance(tch.id, tAttDays, tSalary, tPaid);
                            setEditingTeacherId(null);
                          }}
                          className="flex-1 py-1 bg-amber-400 text-slate-950 font-bold rounded-lg text-[10px]"
                        >
                          Save Changes
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingTeacherId(tch.id);
                        setTAttDays(tch.monthlyAttendanceDays);
                        setTSalary(tch.monthlySalary);
                        setTPaid(tch.isSalaryPaid);
                      }}
                      className="w-full py-1.5 bg-white/10 hover:bg-white/20 text-slate-200 text-[10px] font-bold rounded-lg transition border border-white/10 mt-1"
                    >
                      Update Attendance & Salary Status
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: ABOUT SCHOOL FACILITIES EDITOR */}
      {activeTab === 'FACILITY' && (
        <div className="space-y-4">
          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-white/15 shadow-xl space-y-3">
            <h3 className="text-xs font-bold text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-amber-300" />
              <span>Edit Parent Portal "About Us / School Facilities"</span>
            </h3>
            <p className="text-[10px] text-slate-300">
              Only Admin can edit this text. Parents view this text when they select "About Us".
            </p>

            {facilitySavedMsg && (
              <div className="p-2.5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs rounded-xl flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>{facilitySavedMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveFacilityText} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  School Facilities Description (Text Form)
                </label>
                <textarea
                  rows={8}
                  value={facilityTextState}
                  onChange={(e) => setFacilityTextState(e.target.value)}
                  className="w-full p-3 bg-white/10 border border-white/20 rounded-xl text-white text-xs leading-relaxed focus:border-amber-400"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-400 text-slate-950 font-extrabold rounded-xl shadow-lg border border-amber-300"
              >
                Save School Facilities Text
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 8: TIMETABLE MANAGER */}
      {activeTab === 'TIMETABLE' && (
        <div className="space-y-4">
          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-white/15 shadow-xl">
            <h3 className="text-xs font-bold text-white mb-1">
              Class Timetable Generator (Admin Provided)
            </h3>
            <p className="text-[11px] text-slate-300 mb-4">
              Timetable can only be set by Admin. Teachers & Parents can only view it.
            </p>

            <form onSubmit={handleCreateTimetableSlot} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Select Class</label>
                  <select
                    value={ttClass}
                    onChange={(e) => setTtClass(e.target.value)}
                    className="w-full p-2 bg-slate-900 border border-white/20 rounded-xl text-white focus:border-amber-400"
                  >
                    {SCHOOL_CLASSES.map((cls) => (
                      <option key={cls} value={cls}>
                        Class {cls}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Select Day</label>
                  <select
                    value={ttDay}
                    onChange={(e) => setTtDay(e.target.value as any)}
                    className="w-full p-2 bg-slate-900 border border-white/20 rounded-xl text-white focus:border-amber-400"
                  >
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Period #</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={ttPeriod}
                    onChange={(e) => setTtPeriod(Number(e.target.value))}
                    className="w-full p-2 bg-white/10 border border-white/20 rounded-xl text-white focus:border-amber-400 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Science"
                    value={ttSubject}
                    onChange={(e) => setTtSubject(e.target.value)}
                    className="w-full p-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Teacher Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sharma Sir"
                    value={ttTeacher}
                    onChange={(e) => setTtTeacher(e.target.value)}
                    className="w-full p-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Time Slot</label>
                  <input
                    type="text"
                    value={ttTimeSlot}
                    onChange={(e) => setTtTimeSlot(e.target.value)}
                    className="w-full p-2 bg-white/10 border border-white/20 rounded-xl text-white focus:border-amber-400 font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold rounded-xl text-xs shadow-lg border border-amber-300"
              >
                Add Timetable Slot
              </button>
            </form>
          </div>

          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-white/15 shadow-xl">
            <h4 className="text-xs font-bold text-white mb-3">Published Timetable Schedules</h4>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {timetable.map((slot) => (
                <div
                  key={slot.id}
                  className="p-2.5 bg-white/5 backdrop-blur-md rounded-xl border border-white/10 text-xs flex justify-between items-center text-slate-200"
                >
                  <div>
                    <span className="font-bold text-white">Class {slot.className}</span>
                    <span className="text-slate-400 ml-2">
                      ({slot.day} - Period {slot.period})
                    </span>
                    <div className="text-[11px] text-amber-300 font-semibold mt-0.5">
                      {slot.subject} — {slot.teacherName}
                    </div>
                  </div>
                  <span className="text-[10px] bg-white/10 text-slate-300 px-2 py-0.5 rounded font-mono border border-white/10">
                    {slot.timeSlot}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 9: POST NOTICE */}
      {activeTab === 'NOTICES' && (
        <div className="space-y-4">
          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-white/15 shadow-xl">
            <h3 className="text-xs font-bold text-white mb-1 flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-400" />
              <span>Publish School Notice</span>
            </h3>
            <p className="text-[11px] text-slate-300 mb-4">
              Notices can ONLY be posted by Admin. Teachers & Parents can only view them.
            </p>

            <form onSubmit={handlePostNotice} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Target Audience</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['ALL', 'TEACHERS', 'PARENTS'] as const).map((tgt) => (
                    <button
                      key={tgt}
                      type="button"
                      onClick={() => setNoticeTarget(tgt)}
                      className={`py-1.5 rounded-xl font-bold border text-[10px] transition ${
                        noticeTarget === tgt
                          ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold shadow'
                          : 'bg-white/5 text-slate-300 border-white/15 hover:bg-white/10'
                      }`}
                    >
                      {tgt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Notice Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Independence Day Celebration Practice"
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  className="w-full p-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Notice Content</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Type official notice details..."
                  value={noticeContent}
                  onChange={(e) => setNoticeContent(e.target.value)}
                  className="w-full p-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:border-amber-400"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold rounded-xl shadow-lg border border-amber-300"
              >
                Publish School Notice
              </button>
            </form>
          </div>

          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-white/15 shadow-xl">
            <h4 className="text-xs font-bold text-white mb-3">Published Circulars ({notices.length})</h4>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {notices.map((ntc) => (
                <div key={ntc.id} className="p-3 bg-white/5 backdrop-blur-md rounded-xl border border-white/10 text-xs">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-white">{ntc.title}</span>
                    <span className="text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold px-1.5 py-0.5 rounded">
                      {ntc.targetGroup}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-200">{ntc.content}</p>
                  <div className="text-[10px] text-slate-400 mt-2 flex justify-between font-mono">
                    <span>By: {ntc.postedBy}</span>
                    <span>Date: {ntc.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Fee Receipt Popup Modal */}
      {receiptStudent && (
        <FeeReceiptModal
          student={receiptStudent}
          onClose={() => setReceiptStudent(null)}
        />
      )}
    </div>
  );
};
