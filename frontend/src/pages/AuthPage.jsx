import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, User, School, ArrowLeft, Sparkles, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ defaultMode = 'login', onNavigate }) {
  const { login, signup, loginWithGoogle, loginDemoUser } = useAuth();
  const [isLogin, setIsLogin] = useState(defaultMode === 'login');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Please fill in all credentials.');
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await signup(email, password, displayName, schoolName);
      }
      onNavigate('dashboard');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await loginWithGoogle();
      onNavigate('dashboard');
    } catch (err) {
      setError('Google Sign-In failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    loginDemoUser();
    onNavigate('dashboard');
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    if (!forgotEmail) return;
    setLoading(true);
    setTimeout(() => {
      setForgotSuccess(true);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center relative py-12 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background Neon Glows */}
      <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-brand-600/10 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-accent-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Back button */}
      <div className="absolute top-6 left-6">
        <button
          onClick={() => onNavigate('landing')}
          className="flex items-center space-x-2 text-slate-400 hover:text-white transition text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Landing</span>
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center items-center space-x-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-550 to-accent-500 flex items-center justify-center font-bold text-white shadow-lg shadow-brand-550/20">
            P
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">
            ParentConnect <span className="text-accent-400">AI</span>
          </span>
        </div>
        
        <h2 className="mt-6 text-center text-3xl font-extrabold text-white tracking-tight">
          {forgotPasswordMode 
            ? 'Reset your password' 
            : isLogin 
              ? 'Sign in to your account' 
              : 'Create your teacher account'}
        </h2>
        
        <p className="mt-2 text-center text-xs text-slate-400">
          {!forgotPasswordMode && (
            isLogin ? (
              <>
                New to ParentConnect?{' '}
                <button onClick={() => { setIsLogin(false); setError(''); }} className="font-semibold text-accent-400 hover:text-accent-300">
                  Register here
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button onClick={() => { setIsLogin(true); setError(''); }} className="font-semibold text-accent-400 hover:text-accent-300">
                  Log in
                </button>
              </>
            )
          )}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 shadow-2xl glass-panel-dark">
          {error && (
            <div className="mb-4 bg-rose-500/10 border border-rose-500/20 text-rose-300 p-3 rounded-xl flex items-start space-x-2 text-xs">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {forgotPasswordMode ? (
            /* Forgot Password Flow */
            forgotSuccess ? (
              <div className="text-center space-y-4 py-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 mx-auto flex items-center justify-center">
                  <Mail className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-semibold text-white">Verification Email Sent</h3>
                <p className="text-xs text-slate-400 leading-relaxed font-light">
                  We've sent password reset instructions to <strong>{forgotEmail}</strong>. Please check your inbox.
                </p>
                <button
                  onClick={() => { setForgotPasswordMode(false); setForgotSuccess(false); }}
                  className="mt-4 text-xs text-accent-400 hover:text-accent-300 font-semibold"
                >
                  Return to Login
                </button>
              </div>
            ) : (
              <form className="space-y-4" onSubmit={handleForgotPassword}>
                <div>
                  <label htmlFor="forgot-email" className="block text-xs font-medium text-slate-300">
                    Email Address
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-4 h-4 text-slate-500" />
                    </div>
                    <input
                      id="forgot-email"
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent placeholder-slate-600"
                      placeholder="teacher@school.edu"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold py-2.5 rounded-xl transition flex items-center justify-center space-x-2"
                >
                  <span>{loading ? 'Sending...' : 'Send Reset Link'}</span>
                </button>

                <div className="text-center mt-4">
                  <button
                    type="button"
                    onClick={() => setForgotPasswordMode(false)}
                    className="text-xs text-slate-400 hover:text-white transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )
          ) : (
            /* Login & Registration Flow */
            <form className="space-y-4" onSubmit={handleSubmit}>
              {!isLogin && (
                <>
                  {/* Name field for Registration */}
                  <div>
                    <label htmlFor="teacher-name" className="block text-xs font-medium text-slate-300">
                      Full Name
                    </label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-4 h-4 text-slate-500" />
                      </div>
                      <input
                        id="teacher-name"
                        type="text"
                        required
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent placeholder-slate-600"
                        placeholder="Anita Sharma"
                      />
                    </div>
                  </div>

                  {/* School name field for Registration */}
                  <div>
                    <label htmlFor="school-name" className="block text-xs font-medium text-slate-300">
                      School / Institute Name
                    </label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <School className="h-4 h-4 text-slate-500" />
                      </div>
                      <input
                        id="school-name"
                        type="text"
                        required
                        value={schoolName}
                        onChange={(e) => setSchoolName(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent placeholder-slate-600"
                        placeholder="St. Mary Academy"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-xs font-medium text-slate-300">
                  Email Address
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 h-4 text-slate-500" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent placeholder-slate-600"
                    placeholder="teacher@school.edu"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex justify-between items-center">
                  <label htmlFor="password" className="block text-xs font-medium text-slate-300">
                    Password
                  </label>
                  {isLogin && (
                    <button
                      type="button"
                      onClick={() => { setForgotPasswordMode(true); setError(''); }}
                      className="text-[10px] text-accent-400 hover:text-accent-300 font-semibold"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 h-4 text-slate-500" />
                  </div>
                  <input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent placeholder-slate-600"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold py-2.5 rounded-xl transition flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <span>{loading ? 'Processing...' : isLogin ? 'Log In' : 'Register Account'}</span>
              </button>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-800"></div>
                <span className="flex-shrink mx-4 text-slate-500 text-[10px] uppercase tracking-wider">Or continue with</span>
                <div className="flex-grow border-t border-slate-800"></div>
              </div>

              {/* Google Login button */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full bg-slate-950 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-semibold py-2.5 rounded-xl transition flex items-center justify-center space-x-2"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span>Sign in with Google</span>
              </button>

              {/* Quick Launch Demo Button */}
              <button
                type="button"
                onClick={handleDemoLogin}
                className="w-full bg-gradient-to-r from-violet-600/30 to-fuchsia-600/30 hover:from-violet-600/40 hover:to-fuchsia-600/40 border border-violet-500/20 text-white text-xs font-semibold py-2.5 rounded-xl transition flex items-center justify-center space-x-1"
              >
                <Sparkles className="w-3.5 h-3.5 text-accent-300" />
                <span>Quick Run Demo Account</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
