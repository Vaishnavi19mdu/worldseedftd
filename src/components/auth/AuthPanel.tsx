import {
  CheckCircle2,
  Compass,
  Loader2,
  LogIn,
  LogOut,
  Sprout,
  UserPlus,
  X,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useWorld } from '../../hooks';
import type { AuthValidationErrors } from '../../services/demoAuth';
import { useAudio } from '../audio/AudioProvider';
import { Button } from '../ui/Button';

interface AuthPanelProps {
  open: boolean;
  onClose: () => void;
}

type AuthScreenMode = 'login' | 'signup';

export function AuthPanel({ open, onClose }: AuthPanelProps) {
  const { session, isAuthenticated, login, signup, logout } = useAuth();
  const { world } = useWorld();
  const { playCue } = useAudio();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthScreenMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<AuthValidationErrors>({});
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [justLoggedIn, setJustLoggedIn] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const switchMode = (nextMode: AuthScreenMode) => {
    setMode(nextMode);
    setErrors({});
    setStatusNotice(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrors({});
    setStatusNotice(null);
    setSubmitting(true);

    const res = await login({ email, password });
    setSubmitting(false);

    if (!res.ok) {
      setErrors(res.errors ?? { form: 'Unable to sign in.' });
      return;
    }

    setJustLoggedIn(true);
    setPassword('');
    playCue('login-success');
  };

  const handleSignupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrors({});
    setStatusNotice(null);
    setSubmitting(true);

    const res = await signup({ name, email, password, confirmPassword });
    setSubmitting(false);

    if (!res.ok) {
      setErrors(res.errors ?? { form: 'Unable to create local demo account.' });
      return;
    }

    setMode('login');
    setPassword('');
    setConfirmPassword('');
    setStatusNotice(
      `Account prepared for ${res.account?.name ?? 'Architect'}. Sign in below to enter your session.`
    );
  };

  const handleEnterWorld = () => {
    onClose();
    if (world) {
      playCue('enter-world');
      navigate('/home', { state: { justEnteredWorld: true } });
    } else {
      navigate('/create');
    }
  };

  const handleLogout = () => {
    logout();
    setJustLoggedIn(false);
    setMode('login');
    setStatusNotice(
      'Signed out of local demo session. Your saved island progress remains preserved in this browser.'
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030001]/48"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-panel-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[16px] border border-[rgba(112,66,20,0.28)] bg-[#FAF8F2] shadow-[0_18px_48px_rgba(3,0,1,0.22)] overflow-hidden ws-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Parchment Header Strip */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[rgba(112,66,20,0.16)] bg-[#F5F2E9]">
          <div className="flex items-center gap-2 min-w-0">
            <Sprout className="w-4 h-4 text-[#2E8B57] shrink-0" aria-hidden="true" />
            <span className="font-display text-sm font-bold tracking-tight text-[#01411C]">
              WORLDSEED
            </span>
            <span className="rounded-[6px] border border-[rgba(112,66,20,0.18)] bg-[#E2DFD2]/85 px-2 py-0.5 text-[10px] font-medium text-[#704214] whitespace-nowrap">
              Local Demo
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close login panel"
            className="w-8 h-8 inline-flex items-center justify-center rounded-[8px] text-[#5E574C] hover:bg-[#E2DFD2]/80 hover:text-[#030001] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {isAuthenticated && session ? (
            <div className="space-y-4">
              <div
                className={
                  justLoggedIn
                    ? 'rounded-[12px] border border-[#2E8B57]/40 bg-[#C8D5B9]/35 p-4 flex items-start gap-3 ws-aura-enter'
                    : 'rounded-[12px] border border-[rgba(112,66,20,0.18)] bg-[#F5F2E9] p-4 flex items-start gap-3'
                }
              >
                <CheckCircle2
                  className="w-5 h-5 text-[#01411C] shrink-0 mt-0.5 ws-checkmark-pop"
                  aria-hidden="true"
                />
                <div className="min-w-0 space-y-1">
                  <h2
                    id="auth-panel-title"
                    className="font-display text-xl font-semibold text-[#030001]"
                  >
                    Welcome, {session.name}
                  </h2>
                  <p className="text-xs text-[#3B352C] truncate">{session.email}</p>
                  <p className="text-[11px] text-[#5E574C] leading-relaxed">
                    Local demo session active. Your island civilization and stewardship progress are stored locally in this browser.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <Button onClick={handleEnterWorld} className="flex-1">
                  <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{world ? `Continue ${world.name}` : 'Create Your World'}</span>
                </Button>
                <Button variant="secondary" onClick={handleLogout} className="sm:w-auto">
                  <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Log Out</span>
                </Button>
              </div>
            </div>
          ) : mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
              <div className="space-y-1">
                <h2
                  id="auth-panel-title"
                  className="font-display text-2xl font-semibold text-[#030001]"
                >
                  Architect Sign In
                </h2>
                <p className="text-xs text-[#5E574C] leading-relaxed">
                  Local browser demo session — sign in to carry your Architect name into the living world.
                </p>
              </div>

              {statusNotice && (
                <div className="rounded-[10px] border border-[#2E8B57]/35 bg-[#C8D5B9]/35 px-3 py-2.5 text-xs text-[#01411C]">
                  {statusNotice}
                </div>
              )}

              {errors.form && (
                <div
                  role="alert"
                  className="rounded-[10px] border border-[#D9795B]/45 bg-[#D9795B]/12 px-3 py-2.5 text-xs text-[#704214] font-medium"
                >
                  {errors.form}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="ws-login-email"
                  className="block text-xs font-medium text-[#3B352C]"
                >
                  Email
                </label>
                <input
                  id="ws-login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="architect@island.demo"
                  className="w-full rounded-[10px] border border-[rgba(112,66,20,0.22)] bg-[#F5F2E9] px-3.5 py-2.5 text-sm text-[#030001] placeholder:text-[#7F7668] focus:outline-none focus:border-[#01411C]"
                />
                {errors.email && (
                  <p className="text-[11px] font-medium text-[#9A3B22]">{errors.email}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ws-login-password"
                  className="block text-xs font-medium text-[#3B352C]"
                >
                  Password
                </label>
                <input
                  id="ws-login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-[10px] border border-[rgba(112,66,20,0.22)] bg-[#F5F2E9] px-3.5 py-2.5 text-sm text-[#030001] placeholder:text-[#7F7668] focus:outline-none focus:border-[#01411C]"
                />
                {errors.password && (
                  <p className="text-[11px] font-medium text-[#9A3B22]">
                    {errors.password}
                  </p>
                )}
              </div>

              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                    <span>Signing in…</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Login</span>
                  </>
                )}
              </Button>

              <div className="pt-2 border-t border-[rgba(112,66,20,0.14)] flex items-center justify-between gap-2 text-xs">
                <span className="text-[#5E574C]">New here?</span>
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="font-semibold text-[#01411C] hover:text-[#2E8B57] underline underline-offset-2 cursor-pointer"
                >
                  Create an account
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit} noValidate className="space-y-3.5">
              <div className="space-y-1">
                <h2
                  id="auth-panel-title"
                  className="font-display text-2xl font-semibold text-[#030001]"
                >
                  Create Demo Account
                </h2>
                <p className="text-xs text-[#5E574C] leading-relaxed">
                  Local demo profile stored in this browser (no passwords saved in browser storage).
                </p>
              </div>

              {errors.form && (
                <div
                  role="alert"
                  className="rounded-[10px] border border-[#D9795B]/45 bg-[#D9795B]/12 px-3 py-2.5 text-xs text-[#704214] font-medium"
                >
                  {errors.form}
                </div>
              )}

              <div className="space-y-1">
                <label
                  htmlFor="ws-signup-name"
                  className="block text-xs font-medium text-[#3B352C]"
                >
                  Name
                </label>
                <input
                  id="ws-signup-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rowan Vale"
                  className="w-full rounded-[10px] border border-[rgba(112,66,20,0.22)] bg-[#F5F2E9] px-3.5 py-2 text-sm text-[#030001] placeholder:text-[#7F7668] focus:outline-none focus:border-[#01411C]"
                />
                {errors.name && (
                  <p className="text-[11px] font-medium text-[#9A3B22]">{errors.name}</p>
                )}
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="ws-signup-email"
                  className="block text-xs font-medium text-[#3B352C]"
                >
                  Email
                </label>
                <input
                  id="ws-signup-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="architect@island.demo"
                  className="w-full rounded-[10px] border border-[rgba(112,66,20,0.22)] bg-[#F5F2E9] px-3.5 py-2 text-sm text-[#030001] placeholder:text-[#7F7668] focus:outline-none focus:border-[#01411C]"
                />
                {errors.email && (
                  <p className="text-[11px] font-medium text-[#9A3B22]">{errors.email}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="ws-signup-password"
                    className="block text-xs font-medium text-[#3B352C]"
                  >
                    Password
                  </label>
                  <input
                    id="ws-signup-password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="6+ chars"
                    className="w-full rounded-[10px] border border-[rgba(112,66,20,0.22)] bg-[#F5F2E9] px-3 py-2 text-sm text-[#030001] placeholder:text-[#7F7668] focus:outline-none focus:border-[#01411C]"
                  />
                  {errors.password && (
                    <p className="text-[11px] font-medium text-[#9A3B22]">
                      {errors.password}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="ws-signup-confirm"
                    className="block text-xs font-medium text-[#3B352C]"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="ws-signup-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full rounded-[10px] border border-[rgba(112,66,20,0.22)] bg-[#F5F2E9] px-3 py-2 text-sm text-[#030001] placeholder:text-[#7F7668] focus:outline-none focus:border-[#01411C]"
                  />
                  {errors.confirmPassword && (
                    <p className="text-[11px] font-medium text-[#9A3B22]">
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>
              </div>

              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                    <span>Preparing Account…</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Create Account</span>
                  </>
                )}
              </Button>

              <div className="pt-2 border-t border-[rgba(112,66,20,0.14)] flex items-center justify-between gap-2 text-xs">
                <span className="text-[#5E574C]">Already have a demo account?</span>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-semibold text-[#01411C] hover:text-[#2E8B57] underline underline-offset-2 cursor-pointer"
                >
                  Back to Login
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
