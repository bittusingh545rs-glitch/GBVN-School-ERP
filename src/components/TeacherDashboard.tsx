import React, { useState } from 'react';
import { UserAccount, Student, AttendanceRecord, Notice, TimetableSlot, Teacher } from '../types';
import {
  GraduationCap,
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  IndianRupee,
  Calendar,
  Bell,
  UserCheck,
  UserPlus,
  Bus,
  Check,
} from 'lucide-react';
import { TRANSPORT_OPTIONS, createDefaultFeeStructure } from '../data/initialData';

interface TeacherDashboardProps {
  currentUser: UserAccount;
  teacherDetails?: Teacher;
  students: Student[];
  attendanceRecords: AttendanceRecord[];
  notices: Notice[];
  timetable: TimetableSlot[];
  onMarkAttendance: (record: AttendanceRecord) => void;
  onAddStudent?: (student: Student) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  currentUser,
  teacherDetails,
  students,
  attendanceRecords,
  notices,
  timetable,
  onMarkAttendance,
  onAddStudent,
}) => {
  const [activeTab, setActiveTab] = useState<'ATTENDANCE' | 'ADD_STUDENT' | 'MY_SALARY' | 'TIMETABLE' | 'NOTICES'>(
    'ATTENDANCE'
  );

  const assignedClass = currentUser.assignedClass || '5th';

  // Form states for teacher adding student
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentRoll, setNewStudentRoll] = useState('');
  const [newStudentParent, setNewStudentParent] = useState('');
  const [newStudentMobile, setNewStudentMobile] = useState('');
  const [newStudentTransport, setNewStudentTransport] = useState('0. No Transport');
  const [successMsg, setSuccessMsg] = useState('');

  // Filter students ONLY for this teacher's assigned class!
  const classStudents = students.filter((s) => s.className === assignedClass);

  // Filter timetable for this class
  const classTimetable = timetable.filter((t) => t.className === assignedClass);

  // Filter notices for TEACHERS or ALL
  const teacherNotices = notices.filter(
    (n) => n.targetGroup === 'ALL' || n.targetGroup === 'TEACHERS'
  );

  const todayDate = new Date().toISOString().split('T')[0];

  const getTodayStatus = (studentId: string) => {
    const found = attendanceRecords.find(
      (a) => a.date === todayDate && a.studentId === studentId && a.className === assignedClass
    );
    return found ? found.status : null;
  };

  const handleToggleAttendance = (student: Student, currentStatus: string | null) => {
    let nextStatus: 'PRESENT' | 'ABSENT' | 'LATE' = 'PRESENT';
    if (currentStatus === 'PRESENT') nextStatus = 'ABSENT';
    else if (currentStatus === 'ABSENT') nextStatus = 'LATE';

    const record: AttendanceRecord = {
      id: `att_${student.id}_${todayDate}`,
      date: todayDate,
      className: assignedClass,
      studentId: student.id,
      studentName: student.name,
      rollNo: student.rollNo,
      status: nextStatus,
    };

    onMarkAttendance(record);
  };

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName || !newStudentRoll || !newStudentParent || !newStudentMobile) {
      alert('Please fill all student details.');
      return;
    }

    if (newStudentMobile.length !== 10) {
      alert('Parent mobile number must be exactly 10 digits.');
      return;
    }

    const defaultFs = createDefaultFeeStructure(
      600,
      newStudentTransport.startsWith('0.') ? 0 : 3000
    );

    const newStd: Student = {
      id: `std_${Date.now()}`,
      name: newStudentName.trim(),
      rollNo: newStudentRoll.trim(),
      className: assignedClass,
      section: 'A',
      parentName: newStudentParent.trim(),
      parentMobile: newStudentMobile.trim(),
      transportOption: newStudentTransport,
      feeStructure: defaultFs,
      remainingFee: defaultFs.totalFee - defaultFs.paidFee,
      feeDueDate: '2026-08-31',
    };

    if (onAddStudent) {
      onAddStudent(newStd);
    }
    setSuccessMsg(`Student ${newStd.name} added successfully to ${assignedClass}!`);
    setNewStudentName('');
    setNewStudentRoll('');
    setNewStudentParent('');
    setNewStudentMobile('');
    setNewStudentTransport('0. No Transport');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div className="space-y-4">
      {/* Teacher Profile Banner - Frosted Glass Banner */}
      <div className="bg-gradient-to-r from-teal-900/70 via-emerald-900/60 to-slate-900/80 backdrop-blur-xl text-white p-4 rounded-2xl shadow-xl border border-white/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-400/40 flex items-center justify-center font-bold shadow-md backdrop-blur-md">
              <GraduationCap className="w-5 h-5 text-teal-300" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-white">{currentUser.name}</h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[11px] bg-teal-400 text-slate-950 px-2.5 py-0.5 rounded-full font-bold shadow">
                  Class Teacher: Class {assignedClass}
                </span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-teal-300 block font-medium">Class Roster</span>
            <span className="font-bold text-sm text-white">{classStudents.length} Students</span>
          </div>
        </div>
      </div>

      {/* Sub Navigation - Frosted Glass Tabs */}
      <div className="flex overflow-x-auto gap-1.5 pb-1 scrollbar-none">
        {[
          { key: 'ATTENDANCE', label: 'Attendance', icon: UserCheck },
          { key: 'ADD_STUDENT', label: 'Add Student', icon: UserPlus },
          { key: 'MY_SALARY', label: 'My Salary & Days', icon: IndianRupee },
          { key: 'TIMETABLE', label: 'Class Timetable', icon: Calendar },
          { key: 'NOTICES', label: 'Notices', icon: Bell },
        ].map((tab) => {
          const IconComp = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition border backdrop-blur-md ${
                isActive
                  ? 'bg-teal-400 text-slate-950 font-bold border-teal-300 shadow-lg shadow-teal-500/25'
                  : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
              }`}
            >
              <IconComp className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB: ADD STUDENT (TEACHER PRIVILEGE) */}
      {activeTab === 'ADD_STUDENT' && (
        <div className="space-y-3">
          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-white/15 shadow-xl space-y-3">
            <div className="flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-teal-400" />
              <h3 className="text-xs font-bold text-white">
                Add New Student to Class {assignedClass}
              </h3>
            </div>

            {successMsg && (
              <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs rounded-xl flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleCreateStudent} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Student Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Enter student name"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  className="w-full p-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:border-teal-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Roll Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 105"
                    value={newStudentRoll}
                    onChange={(e) => setNewStudentRoll(e.target.value)}
                    className="w-full p-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:border-teal-400 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Assigned Class</label>
                  <input
                    type="text"
                    disabled
                    value={`Class ${assignedClass}`}
                    className="w-full p-2.5 bg-white/5 border border-white/10 rounded-xl text-slate-400 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Father / Parent Name</label>
                <input
                  type="text"
                  required
                  placeholder="Enter parent name"
                  value={newStudentParent}
                  onChange={(e) => setNewStudentParent(e.target.value)}
                  className="w-full p-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:border-teal-400"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Parent Mobile Number (10 Digits)</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="10-digit mobile"
                  value={newStudentMobile}
                  onChange={(e) => setNewStudentMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="w-full p-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:border-teal-400 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Transport Facility</label>
                <select
                  value={newStudentTransport}
                  onChange={(e) => setNewStudentTransport(e.target.value)}
                  className="w-full p-2.5 bg-slate-900 border border-white/20 rounded-xl text-white focus:border-teal-400"
                >
                  {TRANSPORT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-teal-500 to-indigo-600 text-white font-bold rounded-xl shadow-lg border border-white/20 transition"
              >
                Enroll New Student
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 1: CLASS ATTENDANCE */}
      {activeTab === 'ATTENDANCE' && (
        <div className="space-y-3">
          <div className="bg-white/10 backdrop-blur-xl p-3.5 rounded-2xl border border-white/15 shadow-xl flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-white">
                Daily Attendance Register — {assignedClass}
              </h3>
              <p className="text-[10px] text-slate-300 mt-0.5">
                Date: {todayDate} • Tap student to mark Present / Absent / Late
              </p>
            </div>
            <span className="text-[10px] bg-white/10 text-teal-300 px-2 py-1 rounded-lg font-mono font-semibold border border-white/10">
              Restricted to {assignedClass}
            </span>
          </div>

          <div className="space-y-2">
            {classStudents.map((std) => {
              const status = getTodayStatus(std.id);
              return (
                <div
                  key={std.id}
                  onClick={() => handleToggleAttendance(std, status)}
                  className={`p-3 rounded-2xl border transition cursor-pointer flex items-center justify-between backdrop-blur-md ${
                    status === 'PRESENT'
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-200'
                      : status === 'ABSENT'
                      ? 'bg-rose-500/20 border-rose-500/40 text-rose-200'
                      : status === 'LATE'
                      ? 'bg-amber-500/20 border-amber-500/40 text-amber-200'
                      : 'bg-white/5 border-white/10 hover:bg-white/10 text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-white/10 font-bold text-teal-300 text-xs flex items-center justify-center border border-white/10 font-mono">
                      #{std.rollNo}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-white">{std.name}</h4>
                      <p className="text-[10px] text-slate-300">
                        Parent: {std.parentName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {status === 'PRESENT' && (
                      <span className="px-2.5 py-1 bg-emerald-500/30 text-emerald-200 border border-emerald-500/50 text-[10px] font-bold rounded-lg flex items-center gap-1 shadow-sm backdrop-blur-md">
                        <CheckCircle2 className="w-3 h-3 text-emerald-300" /> Present
                      </span>
                    )}
                    {status === 'ABSENT' && (
                      <span className="px-2.5 py-1 bg-rose-500/30 text-rose-200 border border-rose-500/50 text-[10px] font-bold rounded-lg flex items-center gap-1 shadow-sm backdrop-blur-md">
                        <XCircle className="w-3 h-3 text-rose-300" /> Absent
                      </span>
                    )}
                    {status === 'LATE' && (
                      <span className="px-2.5 py-1 bg-amber-500/30 text-amber-200 border border-amber-500/50 text-[10px] font-bold rounded-lg flex items-center gap-1 shadow-sm backdrop-blur-md">
                        <Clock className="w-3 h-3 text-amber-300" /> Late
                      </span>
                    )}
                    {!status && (
                      <span className="px-2.5 py-1 bg-white/10 text-slate-300 text-[10px] font-bold rounded-lg border border-white/15 hover:bg-white/20">
                        Tap to Mark
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: MY SALARY & ATTENDANCE */}
      {activeTab === 'MY_SALARY' && (
        <div className="space-y-4">
          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-white/15 shadow-xl space-y-3">
            <h3 className="text-xs font-bold text-white flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-teal-400" />
              <span>Personal Attendance & Salary Register (Admin Decided)</span>
            </h3>

            <div className="p-3 bg-teal-500/15 backdrop-blur-md border border-teal-500/30 rounded-xl text-xs text-teal-200">
              <span className="font-bold block text-xs mb-1 text-teal-300">Monthly Status Summary</span>
              Your monthly working days attendance and salary disbursements are updated at the end of every month directly by School Admin.
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-white/5 p-3 rounded-xl border border-white/10 backdrop-blur-md">
                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">
                  Monthly Attendance
                </span>
                <div className="text-lg font-black text-white mt-1 font-mono">
                  {teacherDetails?.monthlyAttendanceDays || 24} / {teacherDetails?.totalWorkingDays || 26} Days
                </div>
                <span className="text-[10px] text-teal-300 font-semibold mt-0.5 block">
                  Marked by Admin
                </span>
              </div>

              <div className="bg-white/5 p-3 rounded-xl border border-white/10 backdrop-blur-md">
                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">
                  Monthly Fixed Salary
                </span>
                <div className="text-lg font-black text-teal-300 mt-1 font-mono">
                  ₹{(teacherDetails?.monthlySalary || 22000).toLocaleString('en-IN')}
                </div>
                <span className="text-[10px] text-slate-300 font-semibold mt-0.5 block">
                  {teacherDetails?.isSalaryPaid ? 'Status: Paid' : 'Status: Processing'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CLASS TIMETABLE */}
      {activeTab === 'TIMETABLE' && (
        <div className="space-y-3">
          <div className="bg-white/10 backdrop-blur-xl p-3.5 rounded-2xl border border-white/15 shadow-xl">
            <h3 className="text-xs font-bold text-white">
              {assignedClass} Timetable (Provided by Admin)
            </h3>
            <p className="text-[10px] text-slate-300 mt-0.5">Read-only class timetable provided by School Admin.</p>
          </div>

          <div className="space-y-2">
            {classTimetable.length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-4">
                No timetable slots published for {assignedClass} yet.
              </p>
            ) : (
              classTimetable.map((slot) => (
                <div
                  key={slot.id}
                  className="p-3 bg-white/5 backdrop-blur-md rounded-xl border border-white/10 shadow-md flex justify-between items-center text-xs text-slate-200"
                >
                  <div>
                    <span className="font-bold text-white">Period #{slot.period}: {slot.subject}</span>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      Teacher: {slot.teacherName} ({slot.day})
                    </div>
                  </div>
                  <span className="text-[10px] bg-white/10 text-teal-300 px-2 py-0.5 rounded font-mono font-bold border border-white/10">
                    {slot.timeSlot}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: SCHOOL NOTICES */}
      {activeTab === 'NOTICES' && (
        <div className="space-y-3">
          <div className="bg-white/10 backdrop-blur-xl p-3.5 rounded-2xl border border-white/15 shadow-xl">
            <h3 className="text-xs font-bold text-white">School Circulars & Announcements</h3>
            <p className="text-[10px] text-slate-300 mt-0.5">Notices published by School Administration.</p>
          </div>

          <div className="space-y-2">
            {teacherNotices.map((ntc) => (
              <div key={ntc.id} className="p-3.5 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 shadow-md text-xs space-y-1 text-slate-200">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-white">{ntc.title}</h4>
                  <span className="text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-1.5 py-0.5 rounded font-bold">
                    {ntc.targetGroup}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">{ntc.content}</p>
                <div className="text-[10px] text-slate-400 pt-1 flex justify-between border-t border-white/10 font-mono">
                  <span>By: {ntc.postedBy}</span>
                  <span>Date: {ntc.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
