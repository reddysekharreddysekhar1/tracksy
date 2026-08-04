import React, { useState } from 'react';
import { UserProfile } from '../types';
import { AVATAR_OPTIONS } from '../data/mockData';
import { X, User, Mail, Lock, Camera, Check, Shield, Sparkles, ArrowRight } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onUpdateUser: (updatedUser: Partial<UserProfile>) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  onUpdateUser,
}) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState(user.name || 'Alex Rivera');
  const [email, setEmail] = useState(user.email || 'alex.rivera@tracksy.app');
  const [password, setPassword] = useState('••••••••');
  const [selectedAvatar, setSelectedAvatar] = useState(user.avatarUrl || AVATAR_OPTIONS[0]);
  const [currencySymbol, setCurrencySymbol] = useState(user.currencySymbol || '$');
  const [customAvatarInput, setCustomAvatarInput] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      name,
      email,
      avatarUrl: customAvatarInput.trim() || selectedAvatar,
      currencySymbol,
      isLoggedIn: true,
    });
    onClose();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result) {
          setSelectedAvatar(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGuestSignIn = () => {
    onUpdateUser({
      name: 'Guest Explorer',
      email: 'guest@tracksy.app',
      avatarUrl: AVATAR_OPTIONS[2],
      isLoggedIn: true,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md p-6 sm:p-8 rounded-3xl neu-flat border border-slate-200/50 dark:border-slate-800/50 shadow-2xl overflow-hidden">
        
        {/* Background glowing Liquid Blobs */}
        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none animate-blob" />
        <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-blue-600/20 blur-3xl pointer-events-none animate-blob" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl neu-button text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Branding */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 p-[2px] neu-flat mb-3 shadow-lg shadow-cyan-500/25">
            <div className="w-full h-full rounded-[14px] bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-cyan-500" />
            </div>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            {isSignUp ? 'Create Tracksy Account' : 'Welcome Back'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {isSignUp
              ? 'Start tracking expenses with liquid neumorphic intelligence'
              : 'Sign in to access your financial growth & dashboard'}
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex p-1 rounded-2xl neu-pressed bg-slate-200/50 dark:bg-slate-950/40 mb-6">
          <button
            type="button"
            onClick={() => setIsSignUp(false)}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              !isSignUp
                ? 'neu-pill-active text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setIsSignUp(true)}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              isSignUp
                ? 'neu-pill-active text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Avatar Selector if Sign Up or Editing */}
          {isSignUp && (
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Choose Profile Picture
              </label>
              <div className="flex items-center justify-center gap-2 py-2">
                {AVATAR_OPTIONS.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedAvatar(imgUrl)}
                    className={`relative w-10 h-10 rounded-xl overflow-hidden border-2 transition-all ${
                      selectedAvatar === imgUrl
                        ? 'border-cyan-500 scale-110 shadow-md shadow-cyan-500/30'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt="avatar option" className="w-full h-full object-cover" />
                    {selectedAvatar === imgUrl && (
                      <div className="absolute inset-0 bg-cyan-500/30 flex items-center justify-center">
                        <Check className="w-4 h-4 text-white drop-shadow" />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {/* Upload Custom Picture */}
              <div className="flex items-center gap-2">
                <label className="flex-1 cursor-pointer neu-button px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center justify-center gap-2">
                  <Camera className="w-4 h-4 text-cyan-500" />
                  <span>Upload Image File</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Name Field */}
          {isSignUp && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                />
              </div>
            </div>
          )}

          {/* Email Field */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              />
            </div>
          </div>

          {/* Currency Symbol selection if Sign Up */}
          {isSignUp && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Preferred Currency Symbol
              </label>
              <div className="grid grid-cols-6 gap-2">
                {['$', '€', '£', '₹', '¥', 'C$'].map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => setCurrencySymbol(sym)}
                    className={`py-2 rounded-xl text-xs font-extrabold transition-all ${
                      currencySymbol === sym
                        ? 'neu-pill-active text-white'
                        : 'neu-button text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {sym}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full mt-2 py-3 rounded-2xl neu-pill-active font-extrabold text-xs text-white flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 active:scale-98 transition-transform"
          >
            <span>{isSignUp ? 'Create Free Account' : 'Sign In Now'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200 dark:border-slate-800" />
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-bold">
            <span className="px-2 bg-slate-100 dark:bg-slate-900 text-slate-400">
              Or Instant Demo
            </span>
          </div>
        </div>

        {/* Guest 1-Click Access */}
        <button
          onClick={handleGuestSignIn}
          className="w-full py-2.5 rounded-2xl neu-button text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-2 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors"
        >
          <Shield className="w-4 h-4 text-emerald-500" />
          <span>Continue as Demo Guest</span>
        </button>
      </div>
    </div>
  );
};
