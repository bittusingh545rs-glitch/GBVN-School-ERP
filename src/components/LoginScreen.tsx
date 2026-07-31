import React, { useState } from 'react';
import { UserAccount } from '../types';
import { Lock, User, KeyRound, AlertCircle } from 'lucide-react';
import gayatriMaaLogo from '../assets/images/gayatri_maa_logo_1785525893910.jpg';

interface LoginScreenProps {
  accounts: UserAccount[];
  onLoginSuccess: (user: UserAccount) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ accounts, onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!username.trim() || !password.trim()) {
      setErrorMessage('Please enter both username and password.');
      return;
    }

    const inputUser = username.trim().toLowerCase();
    let matchedUser = accounts.find(
      (acc) => acc.username.toLowerCase() === inputUser
    );

    // Convenience alias: allow typing 'admin' for the Admin account
    if (!matchedUser && inputUser === 'admin') {
      matchedUser = accounts.find((acc) => acc.role === 'ADMIN');
    }

    if (!matchedUser) {
      setErrorMessage('Invalid credentials. Account not found in school database.');
      return;
    }

    // Flexible password check for Admin
    const isPasswordCorrect =
      matchedUser.password === password ||
      (matchedUser.role === 'ADMIN' && (password === 'admin123' || password === '123456' || password === 'Gbvn@123'));

    if (!isPasswordCorrect) {
      setErrorMessage('Incorrect password. Please try again or contact School Admin.');
      return;
    }

    if (!matchedUser.isAccessGranted) {
      setErrorMessage('Account pending Admin verification. Access has not been granted by Admin yet.');
      return;
    }

    onLoginSuccess(matchedUser);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] px-1 py-2 space-y-4">
      {/* Mobile School Identity Banner - Frosted Glass Card */}
      <div className="w-full bg-white/10 backdrop-blur-xl rounded-2xl p-5 shadow-2xl border border-white/15 text-center">
        <div className="relative w-24 h-24 mx-auto mb-3">
          <img
            src={gayatriMaaLogo}
            alt="Gayatri Maa"
            className="w-24 h-24 rounded-full object-cover border-2 border-amber-300 shadow-xl shadow-amber-500/20 mx-auto"
          />
        </div>
        <h2 className="font-bold text-white text-lg tracking-tight">
          Gayatri Bal Vidhya Niketan
        </h2>
        <p className="text-xs text-amber-300 font-bold mt-0.5 uppercase tracking-wider">
          Shahnagar (Panna, M.P.)
        </p>

        {/* Removed Authorized Portal Access warning banner */}
      </div>

      {/* Login Form - Frosted Glass Card */}
      <div className="w-full bg-white/10 backdrop-blur-xl rounded-2xl p-5 shadow-2xl border border-white/15">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-teal-400" />
            <span>Account Sign In</span>
          </h3>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 bg-rose-500/15 backdrop-blur-md border border-rose-500/40 text-rose-200 text-xs rounded-xl flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Username / Login ID
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter login ID"
                className="w-full pl-9 pr-3 py-2.5 bg-white/10 border border-white/20 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400 backdrop-blur-md transition font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-9 pr-3 py-2.5 bg-white/10 border border-white/20 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400 backdrop-blur-md transition font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-teal-500 via-indigo-600 to-fuchsia-600 hover:opacity-95 text-white font-bold rounded-xl text-xs shadow-lg shadow-indigo-600/30 active:scale-[0.98] transition border border-white/20"
          >
            Sign In to ERP Dashboard
          </button>
        </form>
      </div>
    </div>
  );
};

