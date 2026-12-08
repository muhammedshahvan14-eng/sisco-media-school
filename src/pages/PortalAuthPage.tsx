import React, { useEffect, useState } from 'react';
import { Lock, ShieldCheck, UserPlus, LogIn } from 'lucide-react';
import { useRouter, useSeoMeta } from '../lib/router.tsx';
import { useAuth } from '../lib/auth.tsx';
import { useToast } from '../components/ToastProvider.tsx';
import type { Campus, Course } from '../types.ts';

interface PortalAuthPageProps {
  mode: 'login' | 'register';
  courses: Course[];
}

export function PortalAuthPage({ mode, courses }: PortalAuthPageProps) {
  const { navigate, queryParams } = useRouter();
  const { user, setSession } = useAuth();
  const { pushToast } = useToast();

  const roleParam = queryParams.get('role') === 'admin' ? 'admin' : 'student';
  const [loginRole, setLoginRole] = useState<'student' | 'admin'>(roleParam);

  useEffect(() => {
    setLoginRole(roleParam);
    setError(null);
  }, [roleParam, mode]);

  useSeoMeta(
    mode === 'register'
      ? 'Student Registration | SISCO MEDIA SCHOOL'
      : 'Portal Login | SISCO MEDIA SCHOOL',
    'Sign in to your SISCO MEDIA SCHOOL Student Dashboard or Admin Console.'
  );

  // Admin setup status
  const [adminConfigured, setAdminConfigured] = useState<boolean | null>(null);
  const [adminEnvOverride, setAdminEnvOverride] = useState(false);

  useEffect(() => {
    if (mode === 'login' && loginRole === 'admin') {
      fetch('/api/auth/admin-status')
        .then((r) => r.json())
        .then((data) => {
          setAdminConfigured(Boolean(data.configured));
          setAdminEnvOverride(Boolean(data.envOverride));
        })
        .catch(() => {
          setAdminConfigured(true);
        });
    }
  }, [mode, loginRole]);

  // Student login state
  const [identifier, setIdentifier] = useState('');
  const [studentPassword, setStudentPassword] = useState('');

  // Student registration state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [studentId, setStudentId] = useState('');
  const [course, setCourse] = useState(
    courses[0]?.title || 'Full Stack AI Digital Marketing & Multimedia Diploma'
  );
  const [campus, setCampus] = useState<Campus>('Calicut');
  const [regPassword, setRegPassword] = useState('');

  // Admin login / claim state
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/student-login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ identifier: identifier.trim(), password: studentPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      setSession(data.token, data.user);
      pushToast(`Welcome back, ${data.user.fullName}`, 'success');
      navigate('/student');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      setError(msg);
      pushToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleStudentRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (regPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/student-register', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          studentId: studentId.trim(),
          course,
          campus,
          password: regPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      setSession(data.token, data.user);
      pushToast('Student account created. Redirecting to your dashboard.', 'success');
      navigate('/student');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to register.';
      setError(msg);
      pushToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (adminPassword.length < 8) {
      setError('Administrator password must be at least 8 characters.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/admin-claim', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          fullName: adminName.trim(),
          email: adminEmail.trim(),
          password: adminPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Setup failed');
      setSession(data.token, data.user);
      pushToast('Administrator account secured. Redirecting to Admin Console.', 'success');
      navigate('/admin');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete admin setup.';
      setError(msg);
      pushToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/admin-login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          email: adminEmail.trim(),
          password: adminPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid credentials');
      setSession(data.token, data.user);
      pushToast('Signed in to Admin Console.', 'success');
      navigate('/admin');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Admin login failed.';
      setError(msg);
      pushToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] py-12 lg:py-16">
      <div className="mx-auto max-w-[560px] px-4 sm:px-6 space-y-6">
        <div className="text-center space-y-2">
          <p className="text-xs font-mono text-[#2563EB] font-semibold">
            SISCO MEDIA SCHOOL PORTAL
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#07152F]">
            {mode === 'register'
              ? 'Student Registration'
              : loginRole === 'admin'
                ? 'Administrator Console Access'
                : 'Student Portal Sign In'}
          </h1>
          <p className="text-sm text-slate-600">
            {mode === 'register'
              ? 'Create your student account to access study materials, exam marks, viva status, and notifications.'
              : 'Protected academic portal for SISCO MEDIA SCHOOL students and administrators.'}
          </p>
        </div>

        {user && (
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-[#07152F]">
              Signed in as <strong>{user.fullName}</strong> ({user.role})
            </span>
            <button
              type="button"
              onClick={() => navigate(user.role === 'admin' ? '/admin' : '/student')}
              className="px-3 py-1.5 rounded-lg bg-[#2563EB] text-white font-semibold hover:bg-[#1D4ED8] transition-colors"
            >
              Open {user.role === 'admin' ? 'Admin Console' : 'My Dashboard'}
            </button>
          </div>
        )}

        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 p-1 bg-slate-200/80 rounded-xl w-full sm:w-fit mx-auto">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setLoginRole('student');
              navigate('/portal/login');
            }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'login' && loginRole === 'student'
                ? 'bg-white text-[#07152F] shadow-xs'
                : 'text-slate-600 hover:text-[#07152F]'
            }`}
          >
            Student Login
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              navigate('/portal/register');
            }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'register'
                ? 'bg-white text-[#07152F] shadow-xs'
                : 'text-slate-600 hover:text-[#07152F]'
            }`}
          >
            Student Registration
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setLoginRole('admin');
              navigate('/portal/login?role=admin');
            }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'login' && loginRole === 'admin'
                ? 'bg-white text-[#07152F] shadow-xs'
                : 'text-slate-600 hover:text-[#07152F]'
            }`}
          >
            Admin Login
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
          {mode === 'register' ? (
            <form onSubmit={handleStudentRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ayesha Rahman"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>
                <div>
                  <label htmlFor="reg-id" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Student ID
                  </label>
                  <input
                    id="reg-id"
                    type="text"
                    required
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="SISCO-2026-014"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>
                <div>
                  <label htmlFor="reg-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Phone
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-course" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Course
                  </label>
                  <select
                    id="reg-course"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.title}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="reg-campus" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Campus
                  </label>
                  <select
                    id="reg-campus"
                    value={campus}
                    onChange={(e) => setCampus(e.target.value as Campus)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  >
                    <option value="Calicut">Calicut</option>
                    <option value="Perinthalmanna">Perinthalmanna</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="reg-pass" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password (minimum 8 characters)
                </label>
                <input
                  id="reg-pass"
                  type="password"
                  required
                  minLength={8}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create a secure password"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-rose-600 font-medium">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>{loading ? 'Creating Account...' : 'Register & Enter Student Portal'}</span>
              </button>
            </form>
          ) : loginRole === 'student' ? (
            <form onSubmit={handleStudentLogin} className="space-y-4">
              <div>
                <label htmlFor="stu-id" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email or Student ID
                </label>
                <input
                  id="stu-id"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="student@example.com or SISCO-2026-014"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>
              <div>
                <label htmlFor="stu-pass" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <input
                  id="stu-pass"
                  type="password"
                  required
                  value={studentPassword}
                  onChange={(e) => setStudentPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-rose-600 font-medium">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{loading ? 'Signing In...' : 'Sign In to Student Dashboard'}</span>
              </button>
              <p className="text-xs text-center text-slate-500 pt-1">
                New student at SISCO MEDIA SCHOOL?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/portal/register')}
                  className="text-[#2563EB] font-semibold hover:underline"
                >
                  Register here
                </button>
              </p>
            </form>
          ) : adminConfigured === false ? (
            <form onSubmit={handleAdminClaim} className="space-y-4">
              <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-4 text-xs text-[#07152F] space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  First-Run Administrator Setup
                </p>
                <p className="text-slate-600 leading-relaxed">
                  No administrator password has been claimed yet. Set up your primary Admin
                  credentials below—they will be securely hashed on the server and locked against
                  re-claiming.
                </p>
              </div>
              <div>
                <label htmlFor="claim-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Administrator Name
                </label>
                <input
                  id="claim-name"
                  type="text"
                  required
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  placeholder="Academic Director"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>
              <div>
                <label htmlFor="claim-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Administrator Email
                </label>
                <input
                  id="claim-email"
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@siscomediaschool.com"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>
              <div>
                <label htmlFor="claim-pass" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Choose Admin Password (min 8 characters)
                </label>
                <input
                  id="claim-pass"
                  type="password"
                  required
                  minLength={8}
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-rose-600 font-medium">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#07152F] hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>{loading ? 'Securing Admin Account...' : 'Claim Admin Access'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleAdminLogin} className="space-y-4">
              {!adminEnvOverride && (
                <div>
                  <label htmlFor="adm-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Administrator Email
                  </label>
                  <input
                    id="adm-email"
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="admin@siscomediaschool.com"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>
              )}
              <div>
                <label htmlFor="adm-pass" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {adminEnvOverride ? 'Environment Admin Passcode' : 'Administrator Password'}
                </label>
                <input
                  id="adm-pass"
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-rose-600 font-medium">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#07152F] hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>{loading ? 'Verifying...' : 'Sign In to Admin Console'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
