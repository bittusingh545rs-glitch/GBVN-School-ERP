import React from 'react';
import { Student } from '../types';
import { X, Printer, CheckCircle2, AlertTriangle, Bus, User, Phone, Calendar } from 'lucide-react';
import gayatriMaaLogo from '../assets/images/gayatri_maa_logo_1785525893910.jpg';

interface FeeReceiptModalProps {
  student: Student;
  onClose: () => void;
}

export const FeeReceiptModal: React.FC<FeeReceiptModalProps> = ({ student, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  const fs = student.feeStructure || {
    admissionFee: 1000,
    monthlyFees: {
      july: 600, august: 600, september: 600, october: 600, november: 600,
      december: 600, january: 600, february: 600, march: 600, april: 600
    },
    transportFee: 0,
    quarterlyExamFee: 300,
    halfYearlyExamFee: 500,
    yearlyExamFee: 500,
    otherFees: 200,
    totalFee: 8500,
    paidFee: 3000
  };

  const totalMonthlyTuition = Object.values(fs.monthlyFees || {}).reduce((a: number, b: number) => Number(a) + Number(b || 0), 0);
  const remainingDue = student.remainingFee !== undefined ? student.remainingFee : (fs.totalFee - fs.paidFee);
  const receiptNo = `GBVN-REC-${student.rollNo}-${student.id.slice(-4).toUpperCase()}`;
  const currentDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-lg bg-slate-900 border border-amber-400/30 rounded-3xl shadow-2xl overflow-hidden text-slate-100 my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Actions Bar */}
        <div className="bg-slate-950 px-4 py-2.5 flex items-center justify-between border-b border-white/10 text-xs">
          <div className="flex items-center gap-2 text-amber-300 font-bold">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>OFFICIAL FEE RECEIPT</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1 bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/40 rounded-xl text-xs font-bold transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Receipt Printable Container */}
        <div className="p-5 space-y-4 print:p-8 print:bg-white print:text-black">
          
          {/* Header Branding */}
          <div className="text-center border-b border-white/10 pb-4">
            <img
              src={gayatriMaaLogo}
              alt="Gayatri Maa Logo"
              className="w-16 h-16 rounded-full object-cover border-2 border-amber-300 mx-auto shadow-md mb-2"
            />
            <h1 className="font-extrabold text-base text-amber-300 tracking-tight">
              GAYATRI BAL VIDHYA NIKETAN
            </h1>
            <p className="text-xs font-bold text-white uppercase tracking-wider">
              SHAHNAGAR (PANNA, M.P.)
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Contact: 9755404030, 9179444294 • Transport Head: 9630958596
            </p>
          </div>

          {/* Receipt Info Bar */}
          <div className="flex justify-between items-center text-xs bg-white/5 p-2.5 rounded-xl border border-white/10">
            <div>
              <span className="text-[10px] text-slate-400 block uppercase">Receipt No.</span>
              <span className="font-mono font-bold text-amber-300">{receiptNo}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block uppercase">Date</span>
              <span className="font-mono font-bold text-white">{currentDate}</span>
            </div>
          </div>

          {/* Student Profile Overview */}
          <div className="bg-white/5 p-3 rounded-2xl border border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {student.photoUrl ? (
                <img
                  src={student.photoUrl}
                  alt={student.name}
                  className="w-12 h-12 rounded-xl object-cover border border-amber-300/50 shadow"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300 font-bold">
                  <User className="w-6 h-6" />
                </div>
              )}
              <div>
                <h3 className="font-bold text-sm text-white">{student.name}</h3>
                <div className="text-[11px] text-slate-300 space-x-2">
                  <span className="bg-amber-400/20 text-amber-300 font-bold px-2 py-0.5 rounded text-[10px] border border-amber-400/30">
                    Class {student.className} - {student.section}
                  </span>
                  <span>Roll #{student.rollNo}</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-slate-400" />
                  <span>Father: {student.parentName} ({student.parentMobile})</span>
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="text-[10px] text-slate-400 block">Transport Facility</span>
              <span className="text-[11px] font-bold text-teal-300 bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/30 flex items-center gap-1 mt-0.5">
                <Bus className="w-3 h-3" />
                {student.transportOption || '0. No Transport'}
              </span>
            </div>
          </div>

          {/* Fee Itemization Table */}
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
              Fee Breakdown Details
            </h4>
            
            <div className="bg-white/5 rounded-2xl border border-white/10 divide-y divide-white/5 text-xs">
              <div className="p-2.5 flex justify-between">
                <span className="text-slate-300">Admission Fees</span>
                <span className="font-mono font-semibold text-white">₹{fs.admissionFee}</span>
              </div>

              <div className="p-2.5 flex justify-between">
                <div>
                  <span className="text-slate-300">Monthly Tuition Fees (July - April)</span>
                  <div className="text-[9px] text-slate-400">10 Months Tuition Fee Total</div>
                </div>
                <span className="font-mono font-semibold text-white">₹{totalMonthlyTuition}</span>
              </div>

              <div className="p-2.5 flex justify-between">
                <span className="text-slate-300">Transport Facility Fees</span>
                <span className="font-mono font-semibold text-white">
                  {fs.transportFee > 0 ? `₹${fs.transportFee}` : '₹0 (No Transport)'}
                </span>
              </div>

              <div className="p-2.5 flex justify-between">
                <span className="text-slate-300">Quarterly Examination Fee</span>
                <span className="font-mono font-semibold text-white">₹{fs.quarterlyExamFee}</span>
              </div>

              <div className="p-2.5 flex justify-between">
                <span className="text-slate-300">Half Yearly Examination Fee</span>
                <span className="font-mono font-semibold text-white">₹{fs.halfYearlyExamFee}</span>
              </div>

              <div className="p-2.5 flex justify-between">
                <span className="text-slate-300">Yearly Examination Fee</span>
                <span className="font-mono font-semibold text-white">₹{fs.yearlyExamFee}</span>
              </div>

              <div className="p-2.5 flex justify-between">
                <span className="text-slate-300">Other Miscellaneous Fees</span>
                <span className="font-mono font-semibold text-white">₹{fs.otherFees}</span>
              </div>
            </div>
          </div>

          {/* Total & Summary Box (Locked Total) */}
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-4 rounded-2xl border border-amber-400/40 shadow-inner space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-300">Total Merged Annual Fee:</span>
              <span className="text-base font-black text-amber-300 font-mono">₹{fs.totalFee.toLocaleString('en-IN')}</span>
            </div>
            
            <div className="flex justify-between items-center text-xs pt-1 border-t border-white/10">
              <span className="text-slate-400">Total Amount Submitted:</span>
              <span className="font-bold text-emerald-400 font-mono">₹{fs.paidFee.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between items-center text-xs pt-1 border-t border-white/10">
              <span className="font-bold text-slate-200">Net Due Balance:</span>
              <span className={`font-black font-mono ${remainingDue > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                ₹{remainingDue.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Status Badge & Stamp */}
          <div className="flex justify-between items-center pt-2">
            <div>
              {remainingDue <= 0 ? (
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>FEES FULLY CLEARED</span>
                </span>
              ) : (
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span>DUE BALANCE: ₹{remainingDue.toLocaleString('en-IN')}</span>
                </span>
              )}
            </div>

            <div className="text-right text-[10px] text-slate-400">
              <div className="w-20 border-b border-white/30 ml-auto mb-1"></div>
              <span className="font-bold text-slate-300">Authorized Signatory</span>
              <div>Gayatri Bal Vidhya Niketan</div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
