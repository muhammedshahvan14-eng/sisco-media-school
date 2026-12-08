import { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  LogOut,
  User,
} from 'lucide-react';
import { useAuth } from '../lib/auth.tsx';
import { useRouter, useSeoMeta } from '../lib/router.tsx';
import { useToast } from '../components/ToastProvider.tsx';
import type { MaterialCategory, StudentDashboardPayload } from '../types.ts';

type StudentTab =
  | 'overview'
  | 'course'
  | 'materials'
  | 'textbooks'
  | 'exams'
  | 'viva'
  | 'notifications'
  | 'certificates';

const MATERIAL_FILTERS: Array<'All' | MaterialCategory> = [
  'All',
  'PDF Notes',
  'Textbooks',
  'Assignments',
  'Course Materials',
  'Video Lessons',
  'Project Resources',
];

export function StudentDashboardPage() {
  const { user, authReady, authFetch, logout } = useAuth();
  const { navigate } = useRouter();
  const { pushToast } = useToast();

  const [tab, setTab] = useState<StudentTab>('overview');
  const [data, setData] = useState<StudentDashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [materialFilter, setMaterialFilter] = useState<'All' | MaterialCategory>('All');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useSeoMeta(
    'Student Dashboard | SISCO MEDIA SCHOOL',
    'Protected student dashboard for course materials, textbooks, exam marks, viva marks, notifications, and certificates.'
  );

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/student/dashboard');
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          logout();
          navigate('/portal/login');
          return;
        }
        throw new Error('Could not load student dashboard.');
      }
      const json = (await res.json()) as StudentDashboardPayload;
      setData(json);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load dashboard.', 'error');
    } finally {
      setLoading(false);
    }
  }, [authFetch, logout, navigate, pushToast]);

  useEffect(() => {
    if (!authReady) return;
    if (!user || user.role !== 'student') {
      navigate('/portal/login');
      return;
    }
    loadDashboard();
  }, [authReady, user, navigate, loadDashboard]);

  const handleDownload = async (materialId: string, fileName: string) => {
    setDownloadingId(materialId);
    try {
      const res = await authFetch(`/api/materials/${materialId}/download`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Download failed');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      pushToast(`Downloaded ${fileName}`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Download failed', 'error');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleMarkRead = async (notificationId: string) => {
    try {
      const res = await authFetch(`/api/student/notifications/${notificationId}/read`, {
        method: 'POST',
      });
      if (!res.ok) throw new Error('Unable to update notification');
      setData((prev) =>
        prev
          ? {
              ...prev,
              notifications: prev.notifications.map((n) =>
                n.id === notificationId ? { ...n, isRead: true } : n
              ),
            }
          : prev
      );
    } catch {
      pushToast('Could not mark notification as read.', 'error');
    }
  };

  if (!authReady) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-12 space-y-6">
        <div className="h-8 w-64 bg-slate-200 rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-xl bg-slate-100 border border-slate-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'student') {
    return null;
  }

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-12 space-y-6">
        <div className="h-8 w-64 bg-slate-200 rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-xl bg-slate-100 border border-slate-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const unreadCount = data.notifications.filter((n) => !n.isRead).length;
  const textbooks = data.materials.filter((m) => m.category === 'Textbooks');
  const filteredMaterials =
    materialFilter === 'All'
      ? data.materials
      : data.materials.filter((m) => m.category === materialFilter);

  const navItems: Array<{ id: StudentTab; label: string; icon: typeof User }> = [
    { id: 'overview', label: 'Overview & Profile', icon: User },
    { id: 'course', label: 'My Course', icon: GraduationCap },
    { id: 'materials', label: 'Study Materials', icon: FileText },
    { id: 'textbooks', label: 'Text Books', icon: BookOpen },
    { id: 'exams', label: 'Exam Marks', icon: ClipboardList },
    { id: 'viva', label: 'Viva Marks', icon: CheckCircle2 },
    {
      id: 'notifications',
      label: unreadCount > 0 ? `Notifications (${unreadCount})` : 'Notifications',
      icon: Bell,
    },
    { id: 'certificates', label: 'Certificates', icon: Award },
  ];

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] py-8 lg:py-10">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="lg:w-64 shrink-0 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1">
              <p className="text-xs font-mono text-[#2563EB] font-semibold">
                {data.profile.studentId}
              </p>
              <p className="font-display text-base font-bold text-[#07152F] truncate">
                {data.profile.fullName}
              </p>
              <p className="text-xs text-slate-500">
                {data.profile.campus} Campus · {data.profile.status}
              </p>
            </div>

            <nav
              aria-label="Student portal navigation"
              className="rounded-xl border border-slate-200 bg-white p-2 space-y-1"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-[#07152F]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/');
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors mt-2"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </nav>
          </aside>

          {/* Main Content */}
          <div className="flex-1 min-w-0 space-y-6">
            {tab === 'overview' && (
              <div className="space-y-6">
                <div className="rounded-xl bg-[#07152F] text-white p-7 space-y-2">
                  <p className="text-xs font-mono text-blue-300">STUDENT PORTAL</p>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    Welcome back, {data.profile.fullName}
                  </h1>
                  <p className="text-sm text-slate-300">
                    Enrolled in <span className="text-white font-medium">{data.profile.course}</span>{' '}
                    at {data.profile.campus} Campus.
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs text-slate-500">Study Materials</p>
                    <p className="font-mono text-2xl font-bold text-[#07152F] mt-1 tabular-nums">
                      {data.materials.length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs text-slate-500">Exam Records</p>
                    <p className="font-mono text-2xl font-bold text-[#07152F] mt-1 tabular-nums">
                      {data.examMarks.length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs text-slate-500">Viva Evaluations</p>
                    <p className="font-mono text-2xl font-bold text-[#07152F] mt-1 tabular-nums">
                      {data.vivaMarks.length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs text-slate-500">Unread Alerts</p>
                    <p className="font-mono text-2xl font-bold text-[#2563EB] mt-1 tabular-nums">
                      {unreadCount}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                  <h2 className="font-display text-lg font-bold text-[#07152F]">
                    Student Profile
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-slate-500">Full Name</p>
                      <p className="font-medium text-[#07152F]">{data.profile.fullName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Student ID</p>
                      <p className="font-mono font-medium text-[#07152F]">{data.profile.studentId}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Email</p>
                      <p className="font-medium text-[#07152F]">{data.profile.email}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Phone</p>
                      <p className="font-medium text-[#07152F]">{data.profile.phone}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Enrolled Course</p>
                      <p className="font-medium text-[#07152F]">{data.profile.course}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Campus</p>
                      <p className="font-medium text-[#07152F]">{data.profile.campus}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'course' && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
                <div className="space-y-1">
                  <p className="text-xs font-mono text-[#2563EB] font-semibold">MY COURSE</p>
                  <h2 className="font-display text-2xl font-bold text-[#07152F]">
                    {data.course?.title || data.profile.course}
                  </h2>
                  {data.course && (
                    <p className="text-xs text-slate-500 font-mono">
                      Duration: {data.course.duration} · Campus: {data.profile.campus}
                    </p>
                  )}
                </div>
                {data.course ? (
                  <>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {data.course.description}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                      <div className="space-y-2">
                        <h3 className="text-sm font-bold text-[#07152F]">Curriculum Modules</h3>
                        <ul className="space-y-2 text-sm text-slate-600">
                          {data.course.syllabus.map((s, i) => (
                            <li key={s} className="flex items-start gap-2">
                              <span className="font-mono text-xs text-[#2563EB] mt-0.5">
                                0{i + 1}.
                              </span>
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-sm font-bold text-[#07152F]">Core Skills Covered</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {data.course.skills.join(' · ')}
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-slate-600">
                    You are registered for {data.profile.course} at the {data.profile.campus}{' '}
                    campus.
                  </p>
                )}
              </div>
            )}

            {(tab === 'materials' || tab === 'textbooks') && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#07152F]">
                      {tab === 'textbooks' ? 'Authorized Textbooks' : 'Protected Study Materials'}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      Authenticated downloads strictly for enrolled SISCO MEDIA SCHOOL students.
                    </p>
                  </div>
                </div>

                {tab === 'materials' && (
                  <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl w-full sm:w-fit">
                    {MATERIAL_FILTERS.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setMaterialFilter(cat)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                          materialFilter === cat
                            ? 'bg-white text-[#07152F] shadow-xs'
                            : 'text-slate-600 hover:text-[#07152F]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(tab === 'textbooks' ? textbooks : filteredMaterials).map((mat) => (
                    <div
                      key={mat.id}
                      className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2">
                        <p className="text-xs font-mono text-[#2563EB]">
                          {mat.category} · {mat.fileSize}
                        </p>
                        <h3 className="font-display text-base font-bold text-[#07152F]">
                          {mat.title}
                        </h3>
                        <p className="text-sm text-slate-600">{mat.description}</p>
                        <p className="text-xs text-slate-400">Scope: {mat.courseTitle}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          disabled={downloadingId === mat.id}
                          onClick={() => handleDownload(mat.id, mat.fileName)}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-xs font-semibold transition-colors"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {downloadingId === mat.id ? 'Downloading...' : 'Download Resource'}
                          </span>
                        </button>
                        {mat.videoUrl && (
                          <a
                            href={mat.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-[#07152F] hover:bg-slate-50"
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Video Link</span>
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                  {(tab === 'textbooks' ? textbooks : filteredMaterials).length === 0 && (
                    <div className="md:col-span-2 rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                      No study materials found in this category yet.
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'exams' && (
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="p-6 border-b border-slate-200">
                  <h2 className="font-display text-xl font-bold text-[#07152F]">Exam Marks</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Read-only academic evaluation records maintained by SISCO faculty.
                  </p>
                </div>
                {data.examMarks.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-500">
                    No exam marks have been published for your Student ID yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-5 font-semibold">Subject</th>
                          <th className="py-3 px-5 font-semibold">Exam</th>
                          <th className="py-3 px-5 font-semibold text-right">Marks Obtained</th>
                          <th className="py-3 px-5 font-semibold text-right">Maximum Marks</th>
                          <th className="py-3 px-5 font-semibold text-right">Percentage</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.examMarks.map((m) => {
                          const pct = m.maxMarks > 0 ? ((m.marksObtained / m.maxMarks) * 100).toFixed(1) : '0.0';
                          return (
                            <tr key={m.id} className="hover:bg-slate-50/70">
                              <td className="py-3.5 px-5 font-medium text-[#07152F]">{m.subject}</td>
                              <td className="py-3.5 px-5 text-slate-600">{m.exam}</td>
                              <td className="py-3.5 px-5 text-right font-mono tabular-nums text-[#07152F]">
                                {m.marksObtained}
                              </td>
                              <td className="py-3.5 px-5 text-right font-mono tabular-nums text-slate-600">
                                {m.maxMarks}
                              </td>
                              <td className="py-3.5 px-5 text-right font-mono tabular-nums font-semibold text-[#2563EB]">
                                {pct}%
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {tab === 'viva' && (
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="p-6 border-b border-slate-200">
                  <h2 className="font-display text-xl font-bold text-[#07152F]">Viva Marks</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Practical studio viva scores and result status updated exclusively by
                    administrators.
                  </p>
                </div>
                {data.vivaMarks.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-500">
                    No viva evaluations recorded yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-5 font-semibold">Module</th>
                          <th className="py-3 px-5 font-semibold text-right">Viva Marks</th>
                          <th className="py-3 px-5 font-semibold text-right">Maximum Marks</th>
                          <th className="py-3 px-5 font-semibold text-right">Result Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.vivaMarks.map((v) => (
                          <tr key={v.id} className="hover:bg-slate-50/70">
                            <td className="py-3.5 px-5 font-medium text-[#07152F]">{v.module}</td>
                            <td className="py-3.5 px-5 text-right font-mono tabular-nums text-[#07152F]">
                              {v.vivaMarks}
                            </td>
                            <td className="py-3.5 px-5 text-right font-mono tabular-nums text-slate-600">
                              {v.maxMarks}
                            </td>
                            <td className="py-3.5 px-5 text-right font-semibold">
                              <span
                                className={
                                  v.resultStatus === 'Distinction' || v.resultStatus === 'Pass'
                                    ? 'text-emerald-700'
                                    : v.resultStatus === 'Needs Improvement'
                                      ? 'text-rose-700'
                                      : 'text-amber-700'
                                }
                              >
                                {v.resultStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {tab === 'notifications' && (
              <div className="space-y-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#07152F]">Notifications</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Announcements regarding exams, new materials, assignments, and results.
                  </p>
                </div>

                {data.notifications.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                    No notifications at this time.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {data.notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          n.isRead
                            ? 'border-slate-200 bg-white'
                            : 'border-blue-200 bg-blue-50/40'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <p className="text-xs font-mono text-slate-500">
                            {n.category} · {n.createdAt.slice(0, 10)} ·{' '}
                            <span className={n.isRead ? 'text-slate-500' : 'text-[#2563EB] font-semibold'}>
                              {n.isRead ? 'Read' : 'Unread'}
                            </span>
                          </p>
                          <h3 className="font-display text-base font-bold text-[#07152F]">
                            {n.title}
                          </h3>
                          <p className="text-sm text-slate-600 leading-relaxed">{n.message}</p>
                        </div>
                        {!n.isRead && (
                          <button
                            type="button"
                            onClick={() => handleMarkRead(n.id)}
                            className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#07152F] shrink-0 whitespace-nowrap"
                          >
                            Mark as Read
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'certificates' && (
              <div className="space-y-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#07152F]">Certificates</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Verified academy completion records issued by SISCO MEDIA SCHOOL.
                  </p>
                </div>

                {data.certificates.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                    No certificates have been issued yet. Certificates appear here upon course
                    completion and final viva clearance.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {data.certificates.map((cert) => (
                      <div
                        key={cert.id}
                        className="rounded-xl border border-slate-200 bg-white p-6 space-y-3"
                      >
                        <div className="flex items-center justify-between text-xs font-mono text-[#2563EB]">
                          <span>{cert.certificateCode}</span>
                          <span>Issued {cert.issuedDate}</span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-[#07152F]">
                          {cert.title}
                        </h3>
                        <p className="text-sm text-slate-600">{cert.courseTitle}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
