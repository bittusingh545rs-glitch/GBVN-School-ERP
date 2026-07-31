import React from 'react';
import { UserAccount } from '../types';
import { LogOut, Shield, GraduationCap, Users } from 'lucide-react';
import gayatriMaaLogo from '../assets/images/gayatri_maa_logo_1785525893910.jpg';

interface MobileContainerProps {
  currentUser: UserAccount | null;
  onLogout: () => void;
  children: React.ReactNode;
}

export const MobileContainer: React.FC<MobileContainerProps> = ({
  currentUser,
  onLogout,
  children,
}) => {
  return (
    <div className="h-[100dvh] min-h-[100dvh] bg-[#030712] flex items-center justify-center p-0 sm:p-4 font-sans relative overflow-hidden text-white">
      {/* Background Mesh Gradient Glow Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-indigo-600/25 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-5%] right-[-5%] w-[50%] h-[50%] bg-teal-500/20 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute top-[25%] right-[10%] w-[35%] h-[40%] bg-fuchsia-600/15 rounded-full blur-[110px] pointer-events-none"></div>

      {/* Frame Container - Auto adapt to mobile device height (100dvh) without awkward overflow */}
      <div className="w-full max-w-md sm:max-w-lg h-[100dvh] sm:h-[88vh] sm:max-h-[920px] bg-slate-950/80 backdrop-blur-2xl sm:rounded-[36px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden border-0 sm:border border-white/15 relative z-10 text-slate-100">
        
        {/* Mobile Top Status Bar Simulator */}
        <div className="bg-slate-950/90 backdrop-blur-md px-4 pt-2 pb-1.5 text-xs flex justify-between items-center select-none font-medium border-b border-white/10 text-slate-300 shrink-0">
          <div className="flex items-center space-x-2">
            <span className="font-extrabold tracking-wider text-teal-400 text-[11px]">GBVN SHAHNAGAR</span>
          </div>
          <div className="flex items-center space-x-2 text-[10px]">
            <div className="flex items-center space-x-1 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-[10px] text-emerald-400 font-bold tracking-tight">ONLINE</span>
            </div>
          </div>
        </div>

        {/* School Branding Header */}
        <header className="bg-white/5 backdrop-blur-xl px-4 py-2.5 shadow-lg flex items-center justify-between border-b border-white/10 shrink-0">
          <div className="flex items-center space-x-2.5">
            <img
              src={gayatriMaaLogo}
              alt="Gayatri Maa"
              className="w-9 h-9 rounded-full object-cover border-2 border-amber-400/80 shadow-md"
            />
            <div>
              <h1 className="font-bold text-xs sm:text-sm tracking-tight text-white leading-none">
                Gayatri Bal Vidhya Niketan
              </h1>
              <p className="text-[10px] sm:text-[11px] text-amber-300 font-medium mt-0.5 flex items-center gap-1">
                <span>Shahnagar (Panna, M.P.)</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {currentUser && (
              <button
                onClick={onLogout}
                className="flex items-center space-x-1 bg-white/10 hover:bg-rose-500/20 text-rose-300 hover:text-rose-200 px-2.5 py-1.5 rounded-xl text-xs transition border border-white/15 backdrop-blur-md"
                title="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="font-semibold text-[11px]">Logout</span>
              </button>
            )}
          </div>
        </header>

        {/* User Context Strip (when logged in) */}
        {currentUser && (
          <div className="bg-white/5 backdrop-blur-md border-b border-white/10 px-4 py-1.5 flex items-center justify-between text-xs shrink-0">
            <div className="flex items-center space-x-2">
              {currentUser.role === 'ADMIN' && (
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1.5 text-[10px] backdrop-blur-md">
                  <Shield className="w-3 h-3 text-amber-400" /> ADMIN PORTAL
                </span>
              )}
              {currentUser.role === 'TEACHER' && (
                <span className="bg-teal-500/20 text-teal-300 border border-teal-500/40 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1.5 text-[10px] backdrop-blur-md">
                  <GraduationCap className="w-3 h-3 text-teal-400" /> TEACHER ({currentUser.assignedClass || 'Class Teacher'})
                </span>
              )}
              {currentUser.role === 'PARENT' && (
                <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1.5 text-[10px] backdrop-blur-md">
                  <Users className="w-3 h-3 text-indigo-400" /> PARENT PORTAL
                </span>
              )}
            </div>
            <div className="text-[11px] font-medium text-slate-300 truncate max-w-[140px]">
              {currentUser.name}
            </div>
          </div>
        )}

        {/* Scrollable Main Content with smooth touch scrolling */}
        <main className="flex-1 overflow-y-auto bg-slate-950/40 p-3.5 sm:p-4 relative touch-pan-y scrollbar-thin scrollbar-thumb-white/20">
          {children}
        </main>

        {/* Footer info */}
        <footer className="bg-slate-950/90 backdrop-blur-md text-slate-400 text-[10px] text-center py-2 px-4 border-t border-white/10 shrink-0">
          <span className="font-mono text-slate-400">Gayatri Bal Vidhya Niketan Shahnagar • ERP Portal</span>
        </footer>
      </div>
    </div>
  );
};


