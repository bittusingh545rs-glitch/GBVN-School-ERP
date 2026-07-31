import React, { useState, useEffect } from 'react';
import {
  UserAccount,
  Student,
  Teacher,
  AttendanceRecord,
  Notice,
  TimetableSlot,
  DirectMessage,
} from './types';
import {
  INITIAL_USER_ACCOUNTS,
  INITIAL_STUDENTS,
  INITIAL_TEACHERS,
  INITIAL_ATTENDANCE,
  INITIAL_NOTICES,
  INITIAL_TIMETABLE,
  INITIAL_DIRECT_MESSAGES,
  DEFAULT_SCHOOL_FACILITY,
} from './data/initialData';
import { MobileContainer } from './components/MobileContainer';
import { LoginScreen } from './components/LoginScreen';
import { AdminDashboard } from './components/AdminDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { ParentDashboard } from './components/ParentDashboard';

export default function App() {
  // Local storage helper
  const getStored = <T,>(key: string, fallback: T): T => {
    try {
      const item = localStorage.getItem(`gbvn_${key}`);
      return item ? JSON.parse(item) : fallback;
    } catch {
      return fallback;
    }
  };

  const setStored = <T,>(key: string, value: T) => {
    try {
      localStorage.setItem(`gbvn_${key}`, JSON.stringify(value));
    } catch (e) {
      console.error(e);
    }
  };

  // State initialization
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() =>
    getStored<UserAccount | null>('currentUser', null)
  );

  const [userAccounts, setUserAccounts] = useState<UserAccount[]>(() =>
    getStored<UserAccount[]>('userAccounts', INITIAL_USER_ACCOUNTS)
  );

  const [students, setStudents] = useState<Student[]>(() =>
    getStored<Student[]>('students', INITIAL_STUDENTS)
  );

  const [teachers, setTeachers] = useState<Teacher[]>(() =>
    getStored<Teacher[]>('teachers', INITIAL_TEACHERS)
  );

  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(() =>
    getStored<AttendanceRecord[]>('attendanceRecords', INITIAL_ATTENDANCE)
  );

  const [notices, setNotices] = useState<Notice[]>(() =>
    getStored<Notice[]>('notices', INITIAL_NOTICES)
  );

  const [timetable, setTimetable] = useState<TimetableSlot[]>(() =>
    getStored<TimetableSlot[]>('timetable', INITIAL_TIMETABLE)
  );

  const [directMessages, setDirectMessages] = useState<DirectMessage[]>(() =>
    getStored<DirectMessage[]>('directMessages', INITIAL_DIRECT_MESSAGES)
  );

  const [schoolFacilityText, setSchoolFacilityText] = useState<string>(() =>
    getStored<string>('schoolFacilityText', DEFAULT_SCHOOL_FACILITY)
  );

  // Sync state to local storage
  useEffect(() => setStored('currentUser', currentUser), [currentUser]);
  useEffect(() => setStored('userAccounts', userAccounts), [userAccounts]);
  useEffect(() => setStored('students', students), [students]);
  useEffect(() => setStored('teachers', teachers), [teachers]);
  useEffect(() => setStored('attendanceRecords', attendanceRecords), [attendanceRecords]);
  useEffect(() => setStored('notices', notices), [notices]);
  useEffect(() => setStored('timetable', timetable), [timetable]);
  useEffect(() => setStored('directMessages', directMessages), [directMessages]);
  useEffect(() => setStored('schoolFacilityText', schoolFacilityText), [schoolFacilityText]);

  // Handlers
  const handleLoginSuccess = (user: UserAccount) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const handleAddUserAccount = (account: UserAccount) => {
    setUserAccounts((prev) => [...prev, account]);
    if (account.role === 'TEACHER') {
      const newTeacher: Teacher = {
        id: `tch_${Date.now()}`,
        name: account.name,
        username: account.username,
        assignedClass: account.assignedClass || 'Class 5th',
        mobileNumber: account.mobileNumber,
        monthlyAttendanceDays: 24,
        totalWorkingDays: 26,
        monthlySalary: 20000,
        isSalaryPaid: false,
        subject: 'General Subjects',
      };
      setTeachers((prev) => [...prev, newTeacher]);
    }
  };

  const handleUpdateUserPassword = (userId: string, newPass: string) => {
    setUserAccounts((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, password: newPass } : u))
    );
  };

  const handleToggleUserAccess = (userId: string) => {
    setUserAccounts((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isAccessGranted: !u.isAccessGranted } : u))
    );
  };

  const handleAddStudent = (newStudent: Student) => {
    setStudents((prev) => [newStudent, ...prev]);

    // Also auto-create or update Parent Account if parentMobile exists
    if (newStudent.parentMobile && newStudent.parentName) {
      const parentUsername = `parent_${newStudent.name.toLowerCase().replace(/\s+/g, '')}`;
      const existingParent = userAccounts.find(
        (u) => u.mobileNumber === newStudent.parentMobile || u.username === parentUsername
      );

      if (!existingParent) {
        const newParentAccount: UserAccount = {
          id: `usr_prn_${Date.now()}`,
          username: parentUsername,
          password: 'pass123',
          role: 'PARENT',
          name: `${newStudent.parentName} (Parent)`,
          linkedStudentId: newStudent.id,
          isAccessGranted: true,
          mobileNumber: newStudent.parentMobile,
        };
        setUserAccounts((prev) => [...prev, newParentAccount]);
      }
    }
  };

  const handlePromoteStudent = (studentId: string, targetClass: string) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, className: targetClass } : s))
    );
  };

  const handleDeleteStudent = (studentId: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
  };

  const handleUpdateStudent = (updatedStudent: Student) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s))
    );
  };

  const handleUpdateTeacherDetails = (updatedTeacher: Teacher) => {
    setTeachers((prev) =>
      prev.map((t) => (t.id === updatedTeacher.id ? updatedTeacher : t))
    );
  };

  const handleUpdateStudentFee = (studentId: string, remainingFee: number) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, remainingFee } : s))
    );
  };

  const handleSendDirectMessage = (msg: DirectMessage) => {
    setDirectMessages((prev) => [msg, ...prev]);
  };

  const handleUpdateTeacherSalaryAndAttendance = (
    teacherId: string,
    monthlyAttendanceDays: number,
    monthlySalary: number,
    isSalaryPaid: boolean
  ) => {
    setTeachers((prev) =>
      prev.map((t) =>
        t.id === teacherId
          ? { ...t, monthlyAttendanceDays, monthlySalary, isSalaryPaid }
          : t
      )
    );
  };

  const handleAddNotice = (notice: Notice) => {
    setNotices((prev) => [notice, ...prev]);
  };

  const handleAddTimetableSlot = (slot: TimetableSlot) => {
    setTimetable((prev) => [...prev, slot]);
  };

  const handleMarkAttendance = (record: AttendanceRecord) => {
    setAttendanceRecords((prev) => {
      const filtered = prev.filter(
        (a) =>
          !(
            a.date === record.date &&
            a.studentId === record.studentId &&
            a.className === record.className
          )
      );
      return [record, ...filtered];
    });
  };

  // Find detailed teacher data if logged in as teacher
  const currentTeacherDetails = teachers.find(
    (t) => t.username.toLowerCase() === currentUser?.username.toLowerCase()
  );

  return (
    <MobileContainer currentUser={currentUser} onLogout={handleLogout}>
      {!currentUser ? (
        <LoginScreen accounts={userAccounts} onLoginSuccess={handleLoginSuccess} />
      ) : currentUser.role === 'ADMIN' ? (
        <AdminDashboard
          userAccounts={userAccounts}
          students={students}
          teachers={teachers}
          attendanceRecords={attendanceRecords}
          notices={notices}
          timetable={timetable}
          directMessages={directMessages}
          schoolFacilityText={schoolFacilityText}
          onAddUserAccount={handleAddUserAccount}
          onUpdateUserPassword={handleUpdateUserPassword}
          onToggleUserAccess={handleToggleUserAccess}
          onAddStudent={handleAddStudent}
          onPromoteStudent={handlePromoteStudent}
          onDeleteStudent={handleDeleteStudent}
          onUpdateStudent={handleUpdateStudent}
          onUpdateTeacherDetails={handleUpdateTeacherDetails}
          onUpdateStudentFee={handleUpdateStudentFee}
          onSendDirectMessage={handleSendDirectMessage}
          onUpdateTeacherSalaryAndAttendance={handleUpdateTeacherSalaryAndAttendance}
          onAddNotice={handleAddNotice}
          onAddTimetableSlot={handleAddTimetableSlot}
          onUpdateSchoolFacilityText={setSchoolFacilityText}
        />
      ) : currentUser.role === 'TEACHER' ? (
        <TeacherDashboard
          currentUser={currentUser}
          teacherDetails={currentTeacherDetails}
          students={students}
          attendanceRecords={attendanceRecords}
          notices={notices}
          timetable={timetable}
          onMarkAttendance={handleMarkAttendance}
          onAddStudent={handleAddStudent}
        />
      ) : (
        <ParentDashboard
          currentUser={currentUser}
          students={students}
          notices={notices}
          directMessages={directMessages}
          schoolFacilityText={schoolFacilityText}
        />
      )}
    </MobileContainer>
  );
}
