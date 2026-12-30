// Hand-drawn Looseleaf Sign In / Register screen with password reset, visibility toggle, and Google Sign-In.
import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import beeLogo from '../assets/bee-logo.svg';
import { InkFrame } from '../components/InkFrame';
import type { ThemeMode } from '../hooks/useTheme';
import { auth } from '../services/firebase';
import type { AuthUser } from '../types/telemetry';

interface AuthPageProps {
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  onAuthenticated: (user: AuthUser) => void;
}

function mapFirebaseAuthError(code?: string): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled yet in Firebase Console → Authentication.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to Firebase. Please check your connection.';
    default:
      return 'Authentication failed. Please try again.';
  }
}

export const AuthPage: React.FC<AuthPageProps> = ({
  theme,
  onChangeTheme,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'login') {
        const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        onAuthenticated({
          id: cred.user.uid,
          name:
            cred.user.displayName ||
            trimmedEmail.split('@')[0]?.replace(/[._-]+/g, ' ') ||
            'Beekeeper',
          email: cred.user.email ?? trimmedEmail,
        });
      } else {
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        const displayName =
          name.trim() || trimmedEmail.split('@')[0]?.replace(/[._-]+/g, ' ') || 'Beekeeper';
        await updateProfile(cred.user, { displayName });
        onAuthenticated({
          id: cred.user.uid,
          name: displayName,
          email: cred.user.email ?? trimmedEmail,
        });
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setError(mapFirebaseAuthError(code));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setInfo(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Enter your email address above first, then click Forgot password.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setInfo(`Password reset email sent to ${trimmedEmail}.`);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setError(mapFirebaseAuthError(code));
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setInfo(null);
    setIsSubmitting(true);
    try {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      onAuthenticated({
        id: cred.user.uid,
        name:
          cred.user.displayName ||
          cred.user.email?.split('@')[0]?.replace(/[._-]+/g, ' ') ||
          'Beekeeper',
        email: cred.user.email ?? '',
      });
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setError(mapFirebaseAuthError(code));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen ll-desk text-[var(--ll-ink)] flex flex-col items-center justify-center p-4 transition-colors">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src={beeLogo}
              alt="ApisGuard Logo"
              className="w-9 h-9 rounded-[4px] border-[1.5px] border-[var(--ll-ink)]"
            />
            <div>
              <div className="font-script text-2xl font-bold leading-none">ApisGuard</div>
              <div className="text-[11px] text-[var(--ll-ink-muted)]">Smart Beehive Monitor</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChangeTheme(theme === 'dark' ? 'light' : 'dark')}
            className="relative isolate inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[var(--ll-slip)] text-xs font-semibold ll-btn"
          >
            <InkFrame seed={901} strokeWidth={1.3} className="text-[var(--ll-ink)]" />
            <Icon icon={theme === 'dark' ? 'lucide:sun' : 'lucide:moon'} className="w-3.5 h-3.5" />
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>

        <div className="relative isolate ll-paper p-5 sm:p-6 space-y-4">
          <InkFrame seed={902} strokeWidth={1.8} doublePass className="text-[var(--ll-ink)]" />

          {/* Sign In / Register Switch */}
          <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-[var(--ll-paper-shade)] p-1 border border-[var(--ll-pencil-mark)] text-xs">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setInfo(null);
              }}
              className={`py-2 rounded-md font-semibold transition-colors ${
                mode === 'login'
                  ? 'bg-[var(--ll-hi)] text-[var(--ll-ink)]'
                  : 'text-[var(--ll-ink-muted)] hover:text-[var(--ll-ink)]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
                setInfo(null);
              }}
              className={`py-2 rounded-md font-semibold transition-colors ${
                mode === 'register'
                  ? 'bg-[var(--ll-hi)] text-[var(--ll-ink)]'
                  : 'text-[var(--ll-ink-muted)] hover:text-[var(--ll-ink)]'
              }`}
            >
              Register
            </button>
          </div>

          <div className="space-y-0.5">
            <h1 className="font-hand text-xl font-bold">
              {mode === 'login' ? 'Welcome back, Beekeeper' : 'Create Beekeeper Account'}
            </h1>
            <p className="text-xs text-[var(--ll-ink-muted)]">
              {mode === 'login'
                ? 'Sign in to access live hive telemetry, controls, and thresholds.'
                : 'Register your account to monitor and configure ApisGuard.'}
            </p>
          </div>

          {error && (
            <div className="p-2.5 rounded-lg bg-[var(--ll-sticky-pink)] border border-[var(--ll-red)] text-[var(--ll-red)] text-xs font-medium">
              {error}
            </div>
          )}

          {info && (
            <div className="p-2.5 rounded-lg bg-[var(--ll-sticky-green)] border border-[var(--ll-green)] text-[var(--ll-green)] text-xs font-medium">
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--ll-ink-soft)]" htmlFor="auth-name">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Nimal Perera"
                  className="w-full px-3 py-2 rounded-lg bg-[var(--ll-slip)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--ll-marker)]"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--ll-ink-soft)]" htmlFor="auth-email">
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="beekeeper@example.com"
                className="w-full px-3 py-2 rounded-lg bg-[var(--ll-slip)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--ll-marker)]"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label
                  className="text-xs font-semibold text-[var(--ll-ink-soft)]"
                  htmlFor="auth-password"
                >
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-[11px] font-semibold text-[var(--ll-marker)] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-3 pr-9 py-2 rounded-lg bg-[var(--ll-slip)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--ll-marker)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ll-ink-muted)] hover:text-[var(--ll-ink)]"
                >
                  <Icon icon={showPassword ? 'lucide:eye-off' : 'lucide:eye'} className="w-4 h-4" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="relative isolate w-full py-2.5 bg-[var(--ll-marker)] text-white text-xs font-bold ll-btn disabled:opacity-60"
            >
              <InkFrame seed={905} strokeWidth={1.6} className="text-[var(--ll-ink)]" />
              {isSubmitting
                ? 'Connecting...'
                : mode === 'login'
                  ? 'Sign In to Dashboard'
                  : 'Create Account'}
            </button>
          </form>

          <div className="relative flex items-center py-0.5">
            <div className="flex-grow border-t border-dashed border-[var(--ll-pencil-mark)]" />
            <span className="px-2 text-[10px] uppercase tracking-wide text-[var(--ll-ink-muted)]">
              or
            </span>
            <div className="flex-grow border-t border-dashed border-[var(--ll-pencil-mark)]" />
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleGoogleSignIn}
            className="relative isolate w-full py-2 bg-[var(--ll-slip)] text-[var(--ll-ink)] text-xs font-semibold inline-flex items-center justify-center gap-2 ll-btn disabled:opacity-60"
          >
            <InkFrame seed={906} strokeWidth={1.4} className="text-[var(--ll-ink)]" />
            <Icon icon="lucide:chrome" className="w-4 h-4" />
            Continue with Google
          </button>
        </div>
      </div>
    </div>
  );
};
