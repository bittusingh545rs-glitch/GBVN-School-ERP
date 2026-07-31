import React, { useState } from 'react';
import { UserAccount, Student, Notice, DirectMessage } from '../types';
import { Bell, MessageSquare, User, ShieldCheck, Mail, Phone, Info, Bus, Receipt, Building2, PhoneCall } from 'lucide-react';
import { FeeReceiptModal } from './FeeReceiptModal';
import { DEFAULT_SCHOOL_FACILITY } from '../data/initialData';

interface ParentDashboardProps {
  currentUser: UserAccount;
  students: Student[];
  notices: Notice[];
  directMessages: DirectMessage[];
  schoolFacilityText?: string;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  currentUser,
  students,
  notices,
  directMessages,
  schoolFacilityText = DEFAULT_SCHOOL_FACILITY,
}) => {
  const [activeTab, setActiveTab] = useState<'NOTICES' | 'ADMIN_MESSAGES' | 'ABOUT_US' | 'CONTACT'>('NOTICES');
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  // Find linked student
  const linkedStudent = students.find((s) => s.id === currentUser.linkedStudentId) || students[0];

  // Check if student has transport selected (option other than '0. No Transport')
  const hasTransportSelected =
    linkedStudent?.transportOption &&
    !linkedStudent.transportOption.toLowerCase().startsWith('0.');

  // Filter messages sent to this parent or parent's mobile
  const parentMessages = directMessages.filter(
    (m) =>
      m.parentId === currentUser.id ||
      m.parentMobile === currentUser.mobileNumber ||
      m.studentName === linkedStudent?.name
  );

  // Filter notices for PARENTS or ALL
  const parentNotices = notices.filter(
    (n) => n.targetGroup === 'ALL' || n.targetGroup === 'PARENTS'
  );

  return (
    <div className="space-y-4">
      {/* Student Profile Card for Parent - Frosted Glass */}
      <div className="bg-gradient-to-r from-blue-900/70 via-indigo-900/60 to-slate-900/80 backdrop-blur-xl text-white p-4 rounded-2xl shadow-xl border border-white/20">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {linkedStudent?.photoUrl ? (
              <img
                src={linkedStudent.photoUrl}
                alt={linkedStudent.name}
                className="w-12 h-12 rounded-2xl object-cover border-2 border-amber-300/60 shadow-md shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/40 flex items-center justify-center font-bold text-lg shadow-md backdrop-blur-md shrink-0">
                <User className="w-6 h-6 text-indigo-300" />
              </div>
            )}
            <div>
              <h2 className="font-bold text-sm text-white">
                Student: {linkedStudent?.name || 'Aarav Kumar'}
              </h2>
              <div className="text-[11px] text-indigo-200 mt-0.5 space-x-2 flex items-center flex-wrap gap-1">
                <span className="bg-amber-400 text-slate-950 px-2 py-0.5 rounded font-bold shadow-sm text-[10px]">
                  Class {linkedStudent?.className || '5th'}
                </span>
                <span className="font-mono text-indigo-200 text-[10px]">Roll #{linkedStudent?.rollNo || '101'}</span>
              </div>
              <div className="text-[10px] text-slate-300 mt-1">
                Parent: {currentUser.name} ({currentUser.mobileNumber})
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowReceiptModal(true)}
            className="px-3 py-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-[11px] rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-1.5 shrink-0 transition active:scale-95 border border-amber-300"
          >
            <Receipt className="w-4 h-4" />
            <span>View Fee Receipt</span>
          </button>
        </div>
      </div>

      {/* Parent Navigation Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        <button
          onClick={() => setActiveTab('NOTICES')}
          className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition border backdrop-blur-md ${
            activeTab === 'NOTICES'
              ? 'bg-amber-400 text-slate-950 font-bold border-amber-300 shadow-lg shadow-amber-500/25'
              : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
          }`}
        >
          <Bell className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Notices ({parentNotices.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ADMIN_MESSAGES')}
          className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition border backdrop-blur-md ${
            activeTab === 'ADMIN_MESSAGES'
              ? 'bg-amber-400 text-slate-950 font-bold border-amber-300 shadow-lg shadow-amber-500/25'
              : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Messages ({parentMessages.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ABOUT_US')}
          className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition border backdrop-blur-md ${
            activeTab === 'ABOUT_US'
              ? 'bg-amber-400 text-slate-950 font-bold border-amber-300 shadow-lg shadow-amber-500/25'
              : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
          }`}
        >
          <Building2 className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">About Us</span>
        </button>

        <button
          onClick={() => setActiveTab('CONTACT')}
          className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition border backdrop-blur-md ${
            activeTab === 'CONTACT'
              ? 'bg-amber-400 text-slate-950 font-bold border-amber-300 shadow-lg shadow-amber-500/25'
              : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
          }`}
        >
          <PhoneCall className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Contact</span>
        </button>
      </div>

      {/* TAB 1: SCHOOL NOTICES */}
      {activeTab === 'NOTICES' && (
        <div className="space-y-3">
          <div className="bg-white/10 backdrop-blur-xl p-3.5 rounded-2xl border border-white/15 shadow-xl">
            <h3 className="text-xs font-bold text-white">School Notices & Announcements</h3>
            <p className="text-[10px] text-slate-300 mt-0.5">
              Official updates published by Gayatri Bal Vidhya Niketan Shahnagar.
            </p>
          </div>

          <div className="space-y-2">
            {parentNotices.map((ntc) => (
              <div
                key={ntc.id}
                className="p-4 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 shadow-md space-y-1.5 text-slate-200"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs text-white">{ntc.title}</h4>
                  <span className="text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold px-2 py-0.5 rounded-full">
                    Official Notice
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">{ntc.content}</p>
                <div className="text-[10px] text-slate-400 pt-1.5 flex justify-between border-t border-white/10 font-mono">
                  <span>Issued By: {ntc.postedBy}</span>
                  <span>Date: {ntc.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: DIRECT ADMIN MESSAGES */}
      {activeTab === 'ADMIN_MESSAGES' && (
        <div className="space-y-3">
          <div className="bg-white/10 backdrop-blur-xl p-3.5 rounded-2xl border border-white/15 shadow-xl">
            <h3 className="text-xs font-bold text-white flex items-center gap-2">
              <Mail className="w-4 h-4 text-amber-300" />
              <span>Direct Messages from School Admin</span>
            </h3>
            <p className="text-[10px] text-slate-300 mt-0.5">
              Fee reminders and official communication sent specifically to your mobile number.
            </p>
          </div>

          <div className="space-y-2">
            {parentMessages.length === 0 ? (
              <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 text-center space-y-2">
                <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto" />
                <h4 className="text-xs font-bold text-white">No Pending Admin Notices</h4>
                <p className="text-[11px] text-slate-300">
                  You have no direct messages or fee reminders from School Administration at this time.
                </p>
              </div>
            ) : (
              parentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="p-4 bg-white/5 backdrop-blur-md rounded-2xl border border-amber-400/30 shadow-md space-y-2 text-slate-200"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-xs text-white flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5 text-amber-300" />
                      Notice for {msg.studentName}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">{msg.sentAt}</span>
                  </div>

                  <p className="text-xs text-slate-100 bg-amber-500/15 backdrop-blur-md p-3 rounded-xl border border-amber-400/20 leading-relaxed font-medium">
                    {msg.messageText}
                  </p>

                  <div className="text-[10px] text-slate-300 flex items-center justify-between">
                    <span>Sent to Registered Mobile: <strong className="font-mono text-amber-300">{msg.parentMobile}</strong></span>
                    <span className="text-emerald-300 font-bold">From: School Admin</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: ABOUT US (SCHOOL FACILITIES) */}
      {activeTab === 'ABOUT_US' && (
        <div className="space-y-3">
          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-white/15 shadow-xl space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/40 flex items-center justify-center font-bold">
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white">
                  About Gayatri Bal Vidhya Niketan Shahnagar
                </h3>
                <p className="text-[10px] text-slate-300">
                  School Facilities & Academic Philosophy (Admin Provided)
                </p>
              </div>
            </div>

            <div className="bg-white/5 p-4 rounded-xl border border-white/10 text-xs text-slate-200 whitespace-pre-line leading-relaxed">
              {schoolFacilityText}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CONTACT & TRANSPORT HEAD INFO */}
      {activeTab === 'CONTACT' && (
        <div className="space-y-3">
          <div className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl border border-white/15 shadow-xl space-y-3">
            <h3 className="text-xs font-bold text-white flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-amber-300" />
              <span>Official School Contact Numbers</span>
            </h3>

            {/* Main Contact Numbers */}
            <div className="p-3.5 bg-white/5 rounded-xl border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">School Office & Helpdesk:</span>
                <a
                  href="tel:9755404030"
                  className="font-mono font-bold text-amber-300 bg-amber-500/20 px-2.5 py-1 rounded-lg border border-amber-500/30 hover:bg-amber-500/30 transition"
                >
                  9755404030
                </a>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-white/10">
                <span className="text-slate-300 font-medium">Principal & Admin Contact:</span>
                <a
                  href="tel:9179444294"
                  className="font-mono font-bold text-amber-300 bg-amber-500/20 px-2.5 py-1 rounded-lg border border-amber-500/30 hover:bg-amber-500/30 transition"
                >
                  9179444294
                </a>
              </div>
            </div>

            {/* Conditional Transport Head Contact */}
            <div className="p-3.5 bg-gradient-to-r from-teal-950/60 to-slate-900/80 rounded-xl border border-teal-500/30 space-y-2">
              <div className="flex items-center gap-2">
                <Bus className="w-4 h-4 text-teal-400" />
                <span className="text-xs font-bold text-teal-300">Transport Facility Contact</span>
              </div>

              {hasTransportSelected ? (
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] text-slate-200">
                    Subscribed Route: <strong className="text-amber-300 font-bold">{linkedStudent?.transportOption}</strong>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1.5 border-t border-white/10">
                    <span className="text-slate-300 font-medium">Transport Head Number:</span>
                    <a
                      href="tel:9630958596"
                      className="font-mono font-bold text-teal-300 bg-teal-500/20 px-2.5 py-1 rounded-lg border border-teal-500/40 hover:bg-teal-500/30 transition"
                    >
                      9630958596
                    </a>
                  </div>
                </div>
              ) : (
                <div className="text-[11px] text-slate-400 bg-white/5 p-2.5 rounded-lg border border-white/10">
                  Transport Head contact number (9630958596) is displayed here for parents who have subscribed to school bus/van transport services. (Currently set to No Transport).
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fee Receipt Modal Popup */}
      {showReceiptModal && linkedStudent && (
        <FeeReceiptModal
          student={linkedStudent}
          onClose={() => setShowReceiptModal(false)}
        />
      )}
    </div>
  );
};

