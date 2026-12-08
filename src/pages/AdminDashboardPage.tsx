import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  ClipboardList,
  Download,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Newspaper,
  Pencil,
  Plus,
  Settings,
  Trash2,
  Users,
} from 'lucide-react';
import { useAuth } from '../lib/auth.tsx';
import { useRouter, useSeoMeta } from '../lib/router.tsx';
import { useToast } from '../components/ToastProvider.tsx';
import type {
  BlogCategory,
  BlogPost,
  Campus,
  Certificate,
  Course,
  Enquiry,
  ExamMark,
  MaterialCategory,
  NotificationCategory,
  NotificationItem,
  Project,
  ProjectCategory,
  SiteSettings,
  StudentRecord,
  StudyMaterial,
  VivaMark,
} from '../types.ts';

type AdminTab =
  | 'overview'
  | 'students'
  | 'courses'
  | 'materials'
  | 'exams'
  | 'viva'
  | 'notifications'
  | 'blogs'
  | 'projects'
  | 'enquiries'
  | 'settings';

interface AdminOverviewData {
  students: StudentRecord[];
  courses: Course[];
  materials: StudyMaterial[];
  examMarks: ExamMark[];
  vivaMarks: VivaMark[];
  certificates: Certificate[];
  notifications: NotificationItem[];
  projects: Project[];
  blogs: BlogPost[];
  enquiries: Enquiry[];
  settings: SiteSettings;
}

interface AdminDashboardPageProps {
  onPublicDataChanged: () => void;
}

export function AdminDashboardPage({ onPublicDataChanged }: AdminDashboardPageProps) {
  const { user, authReady, authFetch, logout } = useAuth();
  const { navigate } = useRouter();
  const { pushToast } = useToast();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useSeoMeta('Admin Console | SISCO MEDIA SCHOOL', 'Administrative control panel.');

  const loadAdmin = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/overview');
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          await logout();
          navigate('/portal/login?role=admin');
          return;
        }
        throw new Error('Failed to load admin console');
      }
      const json = (await res.json()) as AdminOverviewData;
      setData(json);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Unable to load admin data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [authFetch, logout, navigate, pushToast]);

  useEffect(() => {
    if (!authReady) return;
    if (!user || user.role !== 'admin') {
      navigate('/portal/login?role=admin');
      return;
    }
    loadAdmin();
  }, [authReady, user, navigate, loadAdmin]);

  // Student form state
  const [stuName, setStuName] = useState('');
  const [stuEmail, setStuEmail] = useState('');
  const [stuPhone, setStuPhone] = useState('');
  const [stuCode, setStuCode] = useState('');
  const [stuCourse, setStuCourse] = useState('');
  const [stuCampus, setStuCampus] = useState<Campus>('Calicut');
  const [stuPass, setStuPass] = useState('');

  // Course form state
  const [crsTitle, setCrsTitle] = useState('');
  const [crsDuration, setCrsDuration] = useState('3 Months');
  const [crsDesc, setCrsDesc] = useState('');
  const [crsSkills, setCrsSkills] = useState('');
  const [crsFeatured, setCrsFeatured] = useState(false);

  // Material form state
  const [matTitle, setMatTitle] = useState('');
  const [matCat, setMatCat] = useState<MaterialCategory>('PDF Notes');
  const [matCourse, setMatCourse] = useState('All Courses');
  const [matDesc, setMatDesc] = useState('');
  const [matVideoUrl, setMatVideoUrl] = useState('');
  const [matFileName, setMatFileName] = useState('');
  const [matBase64, setMatBase64] = useState('');

  // Exam marks form state
  const [exmStudentId, setExmStudentId] = useState('');
  const [exmSubject, setExmSubject] = useState('');
  const [exmName, setExmName] = useState('');
  const [exmObtained, setExmObtained] = useState('85');
  const [exmMax, setExmMax] = useState('100');

  // Viva & Certificate form state
  const [vivaStudentId, setVivaStudentId] = useState('');
  const [vivaModule, setVivaModule] = useState('');
  const [vivaScore, setVivaScore] = useState('45');
  const [vivaMax, setVivaMax] = useState('50');
  const [vivaStatus, setVivaStatus] = useState<'Pass' | 'Distinction' | 'Needs Improvement' | 'Pending'>('Pass');

  const [certStudentId, setCertStudentId] = useState('');
  const [certTitle, setCertTitle] = useState('');
  const [certCourse, setCertCourse] = useState('');

  // Notification form state
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMsg, setNotifMsg] = useState('');
  const [notifCat, setNotifCat] = useState<NotificationCategory>('Announcement');
  const [notifTarget, setNotifTarget] = useState('all');

  // Blog form state
  const [blogTitle, setBlogTitle] = useState('');
  const [blogCat, setBlogCat] = useState<BlogCategory>('AI Tools');
  const [blogExcerpt, setBlogExcerpt] = useState('');
  const [blogContent, setBlogContent] = useState('');
  const [blogAuthor, setBlogAuthor] = useState('SISCO Editorial Desk');
  const [blogSeoTitle, setBlogSeoTitle] = useState('');
  const [blogSeoDesc, setBlogSeoDesc] = useState('');

  // Project form state
  const [projTitle, setProjTitle] = useState('');
  const [projCat, setProjCat] = useState<ProjectCategory>('Graphic Design');
  const [projStudent, setProjStudent] = useState('');
  const [projCourse, setProjCourse] = useState('Graphic Designing');
  const [projCampus, setProjCampus] = useState<Campus>('Calicut');
  const [projSummary, setProjSummary] = useState('');
  const [projTools, setProjTools] = useState('');

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings | null>(null);

  // Inline editing states
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editStuCourse, setEditStuCourse] = useState('');
  const [editStuCampus, setEditStuCampus] = useState<Campus>('Calicut');

  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [editCrsTitle, setEditCrsTitle] = useState('');
  const [editCrsDuration, setEditCrsDuration] = useState('');
  const [editCrsDesc, setEditCrsDesc] = useState('');
  const [editCrsSkills, setEditCrsSkills] = useState('');

  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [editExmSubject, setEditExmSubject] = useState('');
  const [editExmName, setEditExmName] = useState('');
  const [editExmObtained, setEditExmObtained] = useState('');
  const [editExmMax, setEditExmMax] = useState('');

  const [editingVivaId, setEditingVivaId] = useState<string | null>(null);
  const [editVivaModule, setEditVivaModule] = useState('');
  const [editVivaScore, setEditVivaScore] = useState('');
  const [editVivaMax, setEditVivaMax] = useState('');
  const [editVivaStatus, setEditVivaStatus] = useState<
    'Pass' | 'Distinction' | 'Needs Improvement' | 'Pending'
  >('Pass');

  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [editBlogTitle, setEditBlogTitle] = useState('');
  const [editBlogCat, setEditBlogCat] = useState<BlogCategory>('AI Tools');
  const [editBlogExcerpt, setEditBlogExcerpt] = useState('');
  const [editBlogContent, setEditBlogContent] = useState('');
  const [editBlogSeoTitle, setEditBlogSeoTitle] = useState('');
  const [editBlogSeoDesc, setEditBlogSeoDesc] = useState('');

  useEffect(() => {
    if (data) {
      setSettingsDraft(data.settings);
      if (!stuCourse && data.courses[0]) setStuCourse(data.courses[0].title);
      if (!exmStudentId && data.students[0]) setExmStudentId(data.students[0].id);
      if (!vivaStudentId && data.students[0]) setVivaStudentId(data.students[0].id);
      if (!certStudentId && data.students[0]) setCertStudentId(data.students[0].id);
    }
  }, [data, stuCourse, exmStudentId, vivaStudentId, certStudentId]);

  if (!authReady) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-12 space-y-6">
        <div className="h-8 w-64 bg-slate-200 rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-xl bg-slate-100 border border-slate-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') return null;

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-12 space-y-6">
        <div className="h-8 w-64 bg-slate-200 rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-xl bg-slate-100 border border-slate-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const refreshAll = async (refreshPublic = false) => {
    await loadAdmin();
    if (refreshPublic) onPublicDataChanged();
  };

  const handleMaterialFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      pushToast('File size must be under 4 MB.', 'error');
      return;
    }
    setMatFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMatBase64(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const downloadMaterialAsAdmin = async (id: string, fileName: string) => {
    const res = await authFetch(`/api/materials/${id}/download`);
    if (!res.ok) {
      pushToast('Download failed', 'error');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'students', label: 'Student Management', icon: Users },
    { id: 'courses', label: 'Course Management', icon: GraduationCap },
    { id: 'materials', label: 'Materials & Textbooks', icon: BookOpen },
    { id: 'exams', label: 'Exam Marks', icon: ClipboardList },
    { id: 'viva', label: 'Viva & Certificates', icon: Award },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'blogs', label: 'Blog Management', icon: Newspaper },
    { id: 'projects', label: 'Project Gallery', icon: FolderKanban },
    { id: 'enquiries', label: `Enquiries (${data.enquiries.length})`, icon: Mail },
    { id: 'settings', label: 'Website Settings', icon: Settings },
  ];

  const studentNameById = (id: string) =>
    data.students.find((s) => s.id === id)?.fullName || 'Unknown Student';

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] py-8">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Admin Sidebar */}
          <aside className="lg:w-64 shrink-0 space-y-4">
            <div className="rounded-xl bg-[#07152F] text-white p-5 space-y-1">
              <p className="text-xs font-mono text-blue-300">ADMIN CONSOLE</p>
              <p className="font-display text-base font-bold truncate">{user.fullName}</p>
              <p className="text-xs text-slate-300 truncate">{user.email}</p>
            </div>

            <nav
              aria-label="Admin dashboard navigation"
              className="rounded-xl border border-slate-200 bg-white p-2 space-y-1"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      tab === item.id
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

          {/* Main Admin Viewport */}
          <div className="flex-1 min-w-0 space-y-6">
            {tab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#07152F]">
                    Academy Administration Overview
                  </h1>
                  <p className="text-sm text-slate-600 mt-1">
                    Manage students, curriculum, protected materials, marks, publications, and
                    site configuration.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs text-slate-500">Registered Students</p>
                    <p className="font-mono text-2xl font-bold text-[#07152F] mt-1 tabular-nums">
                      {data.students.length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs text-slate-500">Active Courses</p>
                    <p className="font-mono text-2xl font-bold text-[#07152F] mt-1 tabular-nums">
                      {data.courses.length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs text-slate-500">Study Resources</p>
                    <p className="font-mono text-2xl font-bold text-[#07152F] mt-1 tabular-nums">
                      {data.materials.length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs text-slate-500">Pending Enquiries</p>
                    <p className="font-mono text-2xl font-bold text-[#2563EB] mt-1 tabular-nums">
                      {data.enquiries.filter((e) => e.status === 'New').length}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
                    <h2 className="font-display text-base font-bold text-[#07152F]">
                      Recent Enquiries
                    </h2>
                    {data.enquiries.length === 0 ? (
                      <p className="text-sm text-slate-500">No enquiries submitted yet.</p>
                    ) : (
                      <ul className="divide-y divide-slate-100 text-sm">
                        {data.enquiries.slice(0, 5).map((e) => (
                          <li key={e.id} className="py-2.5 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-semibold text-[#07152F] truncate">{e.name}</p>
                              <p className="text-xs text-slate-500 truncate">
                                {e.course} · {e.campus}
                              </p>
                            </div>
                            <span className="text-xs font-mono text-[#2563EB] shrink-0">
                              {e.status}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
                    <h2 className="font-display text-base font-bold text-[#07152F]">
                      Content Library Summary
                    </h2>
                    <div className="space-y-2 text-sm text-slate-600">
                      <p className="flex justify-between">
                        <span>Published Projects</span>
                        <span className="font-mono font-semibold text-[#07152F] tabular-nums">
                          {data.projects.filter((p) => p.published).length}
                        </span>
                      </p>
                      <p className="flex justify-between">
                        <span>Published Blog Articles</span>
                        <span className="font-mono font-semibold text-[#07152F] tabular-nums">
                          {data.blogs.filter((b) => b.published).length}
                        </span>
                      </p>
                      <p className="flex justify-between">
                        <span>Exam Mark Records</span>
                        <span className="font-mono font-semibold text-[#07152F] tabular-nums">
                          {data.examMarks.length}
                        </span>
                      </p>
                      <p className="flex justify-between">
                        <span>Viva Evaluations</span>
                        <span className="font-mono font-semibold text-[#07152F] tabular-nums">
                          {data.vivaMarks.length}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STUDENT MANAGEMENT */}
            {tab === 'students' && (
              <div className="space-y-6">
                <h1 className="font-display text-2xl font-bold text-[#07152F]">
                  Student Management
                </h1>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await authFetch('/api/admin/students', {
                      method: 'POST',
                      body: JSON.stringify({
                        fullName: stuName,
                        email: stuEmail,
                        phone: stuPhone,
                        studentId: stuCode,
                        course: stuCourse,
                        campus: stuCampus,
                        password: stuPass,
                      }),
                    });
                    const json = await res.json();
                    if (!res.ok) {
                      pushToast(json.error || 'Failed to add student', 'error');
                      return;
                    }
                    setStuName('');
                    setStuEmail('');
                    setStuPhone('');
                    setStuCode('');
                    setStuPass('');
                    pushToast('Student added successfully.', 'success');
                    await refreshAll();
                  }}
                  className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                >
                  <h2 className="font-display text-base font-bold text-[#07152F]">
                    Add Student Account
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      required
                      value={stuName}
                      onChange={(e) => setStuName(e.target.value)}
                      placeholder="Full Name"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      required
                      type="email"
                      value={stuEmail}
                      onChange={(e) => setStuEmail(e.target.value)}
                      placeholder="Email"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      required
                      value={stuPhone}
                      onChange={(e) => setStuPhone(e.target.value)}
                      placeholder="Phone"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      required
                      value={stuCode}
                      onChange={(e) => setStuCode(e.target.value)}
                      placeholder="Student ID (e.g. SISCO-2026-01)"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                    />
                    <select
                      value={stuCourse}
                      onChange={(e) => setStuCourse(e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      {data.courses.map((c) => (
                        <option key={c.id} value={c.title}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                    <select
                      value={stuCampus}
                      onChange={(e) => setStuCampus(e.target.value as Campus)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="Calicut">Calicut</option>
                      <option value="Perinthalmanna">Perinthalmanna</option>
                    </select>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
                    <input
                      required
                      type="password"
                      minLength={8}
                      value={stuPass}
                      onChange={(e) => setStuPass(e.target.value)}
                      placeholder="Initial Password (min 8 chars)"
                      className="sm:w-64 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Add Student</span>
                    </button>
                  </div>
                </form>

                <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Student ID</th>
                        <th className="py-3 px-4 font-semibold">Name & Email</th>
                        <th className="py-3 px-4 font-semibold">Course</th>
                        <th className="py-3 px-4 font-semibold">Campus</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.students.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-500">
                            No students registered yet.
                          </td>
                        </tr>
                      ) : (
                        data.students.map((stu) => {
                          const isEditing = editingStudentId === stu.id;
                          return (
                            <tr key={stu.id} className="hover:bg-slate-50/70">
                              <td className="py-3 px-4 font-mono text-xs font-semibold text-[#2563EB]">
                                {stu.studentId}
                              </td>
                              <td className="py-3 px-4">
                                <p className="font-semibold text-[#07152F]">{stu.fullName}</p>
                                <p className="text-xs text-slate-500">{stu.email}</p>
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-600">
                                {isEditing ? (
                                  <select
                                    aria-label={`Course for ${stu.fullName}`}
                                    value={editStuCourse}
                                    onChange={(e) => setEditStuCourse(e.target.value)}
                                    className="rounded border border-slate-300 bg-white px-2 py-1 text-xs max-w-[200px]"
                                  >
                                    {data.courses.map((c) => (
                                      <option key={c.id} value={c.title}>
                                        {c.title}
                                      </option>
                                    ))}
                                  </select>
                                ) : (
                                  stu.course
                                )}
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-600">
                                {isEditing ? (
                                  <select
                                    aria-label={`Campus for ${stu.fullName}`}
                                    value={editStuCampus}
                                    onChange={(e) => setEditStuCampus(e.target.value as Campus)}
                                    className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                                  >
                                    <option value="Calicut">Calicut</option>
                                    <option value="Perinthalmanna">Perinthalmanna</option>
                                  </select>
                                ) : (
                                  stu.campus
                                )}
                              </td>
                              <td className="py-3 px-4">
                                <select
                                  aria-label={`Status for ${stu.fullName}`}
                                  value={stu.status}
                                  onChange={async (e) => {
                                    const res = await authFetch(`/api/admin/students/${stu.id}`, {
                                      method: 'PUT',
                                      body: JSON.stringify({ status: e.target.value }),
                                    });
                                    if (!res.ok) {
                                      pushToast('Could not update status.', 'error');
                                      return;
                                    }
                                    pushToast('Student status updated.', 'success');
                                    await refreshAll();
                                  }}
                                  className="rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                                >
                                  <option value="Active">Active</option>
                                  <option value="Pending">Pending</option>
                                  <option value="Completed">Completed</option>
                                </select>
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                                {isEditing ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        const res = await authFetch(`/api/admin/students/${stu.id}`, {
                                          method: 'PUT',
                                          body: JSON.stringify({
                                            course: editStuCourse,
                                            campus: editStuCampus,
                                          }),
                                        });
                                        if (!res.ok) {
                                          pushToast('Could not update student.', 'error');
                                          return;
                                        }
                                        setEditingStudentId(null);
                                        pushToast('Student details updated.', 'success');
                                        await refreshAll();
                                      }}
                                      className="text-xs font-semibold text-[#2563EB] hover:underline"
                                    >
                                      Save
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingStudentId(null)}
                                      className="text-xs font-semibold text-slate-500 hover:underline"
                                    >
                                      Cancel
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      aria-label={`Edit ${stu.fullName}`}
                                      onClick={() => {
                                        setEditingStudentId(stu.id);
                                        setEditStuCourse(stu.course);
                                        setEditStuCampus(stu.campus);
                                      }}
                                      className="p-1.5 text-slate-600 hover:bg-slate-100 rounded inline-flex items-center"
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`Delete ${stu.fullName}`}
                                      onClick={async () => {
                                        await authFetch(`/api/admin/students/${stu.id}`, {
                                          method: 'DELETE',
                                        });
                                        pushToast('Student removed.', 'info');
                                        await refreshAll();
                                      }}
                                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded inline-flex items-center"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* COURSE MANAGEMENT */}
            {tab === 'courses' && (
              <div className="space-y-6">
                <h1 className="font-display text-2xl font-bold text-[#07152F]">
                  Course Management
                </h1>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await authFetch('/api/admin/courses', {
                      method: 'POST',
                      body: JSON.stringify({
                        title: crsTitle,
                        duration: crsDuration,
                        description: crsDesc,
                        skills: crsSkills
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                        featured: crsFeatured,
                        campuses: ['Calicut', 'Perinthalmanna'],
                        syllabus: ['Core Studio Module', 'Applied AI Production', 'Portfolio Capstone'],
                        outcomes: ['Portfolio Project', 'Practical Viva Review'],
                      }),
                    });
                    const json = await res.json();
                    if (!res.ok) {
                      pushToast(json.error || 'Could not add course', 'error');
                      return;
                    }
                    setCrsTitle('');
                    setCrsDesc('');
                    setCrsSkills('');
                    setCrsFeatured(false);
                    pushToast('Course added.', 'success');
                    await refreshAll(true);
                  }}
                  className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                >
                  <h2 className="font-display text-base font-bold text-[#07152F]">Add New Course</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      required
                      value={crsTitle}
                      onChange={(e) => setCrsTitle(e.target.value)}
                      placeholder="Course Title"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      required
                      value={crsDuration}
                      onChange={(e) => setCrsDuration(e.target.value)}
                      placeholder="Duration (e.g. 4 Months)"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <textarea
                    required
                    rows={2}
                    value={crsDesc}
                    onChange={(e) => setCrsDesc(e.target.value)}
                    placeholder="Course Description"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
                    <input
                      value={crsSkills}
                      onChange={(e) => setCrsSkills(e.target.value)}
                      placeholder="Skills (comma-separated)"
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={crsFeatured}
                        onChange={(e) => setCrsFeatured(e.target.checked)}
                      />
                      Featured Program
                    </label>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
                    >
                      Save Course
                    </button>
                  </div>
                </form>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.courses.map((c) => {
                    const isEditing = editingCourseId === c.id;
                    return (
                      <div
                        key={c.id}
                        className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-3"
                      >
                        {isEditing ? (
                          <div className="space-y-2.5">
                            <input
                              value={editCrsTitle}
                              onChange={(e) => setEditCrsTitle(e.target.value)}
                              placeholder="Course Title"
                              className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm"
                            />
                            <input
                              value={editCrsDuration}
                              onChange={(e) => setEditCrsDuration(e.target.value)}
                              placeholder="Duration"
                              className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs font-mono"
                            />
                            <textarea
                              rows={2}
                              value={editCrsDesc}
                              onChange={(e) => setEditCrsDesc(e.target.value)}
                              placeholder="Description"
                              className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                            />
                            <input
                              value={editCrsSkills}
                              onChange={(e) => setEditCrsSkills(e.target.value)}
                              placeholder="Skills (comma-separated)"
                              className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                            />
                            <div className="flex items-center gap-3 pt-1">
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await authFetch(`/api/admin/courses/${c.id}`, {
                                    method: 'PUT',
                                    body: JSON.stringify({
                                      title: editCrsTitle,
                                      duration: editCrsDuration,
                                      description: editCrsDesc,
                                      skills: editCrsSkills
                                        .split(',')
                                        .map((s) => s.trim())
                                        .filter(Boolean),
                                    }),
                                  });
                                  if (!res.ok) {
                                    pushToast('Could not update course.', 'error');
                                    return;
                                  }
                                  setEditingCourseId(null);
                                  pushToast('Course updated.', 'success');
                                  await refreshAll(true);
                                }}
                                className="px-3 py-1 rounded bg-[#2563EB] text-white text-xs font-semibold"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingCourseId(null)}
                                className="text-xs font-semibold text-slate-500 hover:underline"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div>
                              <p className="text-xs font-mono text-[#2563EB]">
                                {c.duration} {c.featured ? '· Featured' : ''}
                              </p>
                              <h3 className="font-display text-base font-bold text-[#07152F] mt-1">
                                {c.title}
                              </h3>
                              <p className="text-xs text-slate-600 mt-1">{c.description}</p>
                            </div>
                            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await authFetch(`/api/admin/courses/${c.id}`, {
                                      method: 'PUT',
                                      body: JSON.stringify({ featured: !c.featured }),
                                    });
                                    await refreshAll(true);
                                  }}
                                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                                >
                                  {c.featured ? 'Unfeature' : 'Mark Featured'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingCourseId(c.id);
                                    setEditCrsTitle(c.title);
                                    setEditCrsDuration(c.duration);
                                    setEditCrsDesc(c.description);
                                    setEditCrsSkills(c.skills.join(', '));
                                  }}
                                  className="text-xs font-semibold text-slate-700 hover:underline"
                                >
                                  Edit
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={async () => {
                                  await authFetch(`/api/admin/courses/${c.id}`, { method: 'DELETE' });
                                  pushToast('Course deleted.', 'info');
                                  await refreshAll(true);
                                }}
                                className="text-xs font-semibold text-rose-600 hover:underline"
                              >
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* MATERIALS & TEXTBOOKS */}
            {tab === 'materials' && (
              <div className="space-y-6">
                <h1 className="font-display text-2xl font-bold text-[#07152F]">
                  Study Materials & Textbook Management
                </h1>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await authFetch('/api/admin/materials', {
                      method: 'POST',
                      body: JSON.stringify({
                        title: matTitle,
                        category: matCat,
                        courseTitle: matCourse,
                        description: matDesc,
                        fileName: matFileName,
                        fileContentBase64: matBase64,
                        videoUrl: matVideoUrl,
                      }),
                    });
                    const json = await res.json();
                    if (!res.ok) {
                      pushToast(json.error || 'Upload failed', 'error');
                      return;
                    }
                    setMatTitle('');
                    setMatDesc('');
                    setMatVideoUrl('');
                    setMatFileName('');
                    setMatBase64('');
                    pushToast('Protected study resource published.', 'success');
                    await refreshAll();
                  }}
                  className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                >
                  <h2 className="font-display text-base font-bold text-[#07152F]">
                    Upload Study Material or Textbook
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      required
                      value={matTitle}
                      onChange={(e) => setMatTitle(e.target.value)}
                      placeholder="Resource Title"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <select
                      value={matCat}
                      onChange={(e) => setMatCat(e.target.value as MaterialCategory)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="PDF Notes">PDF Notes</option>
                      <option value="Textbooks">Textbooks</option>
                      <option value="Assignments">Assignments</option>
                      <option value="Course Materials">Course Materials</option>
                      <option value="Video Lessons">Video Lessons</option>
                      <option value="Project Resources">Project Resources</option>
                    </select>
                    <select
                      value={matCourse}
                      onChange={(e) => setMatCourse(e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="All Courses">All Courses</option>
                      {data.courses.map((c) => (
                        <option key={c.id} value={c.title}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    required
                    rows={2}
                    value={matDesc}
                    onChange={(e) => setMatDesc(e.target.value)}
                    placeholder="Brief description of what is covered in this resource"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">
                        Attach File (optional — auto-generates PDF if omitted)
                      </label>
                      <input
                        type="file"
                        onChange={handleMaterialFileChange}
                        className="text-xs text-slate-600"
                      />
                    </div>
                    <input
                      type="url"
                      value={matVideoUrl}
                      onChange={(e) => setMatVideoUrl(e.target.value)}
                      placeholder="Optional Video Lesson URL (https://...)"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
                  >
                    Publish Protected Material
                  </button>
                </form>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.materials.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-slate-200 bg-white p-5 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="text-xs font-mono text-[#2563EB]">
                          {m.category} · {m.fileSize}
                        </p>
                        <h3 className="font-display text-sm font-bold text-[#07152F]">{m.title}</h3>
                        <p className="text-xs text-slate-500">{m.courseTitle}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          aria-label={`Download ${m.title}`}
                          onClick={() => downloadMaterialAsAdmin(m.id, m.fileName)}
                          className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-[#07152F]"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${m.title}`}
                          onClick={async () => {
                            await authFetch(`/api/admin/materials/${m.id}`, { method: 'DELETE' });
                            pushToast('Material deleted.', 'info');
                            await refreshAll();
                          }}
                          className="p-2 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* EXAM MARKS */}
            {tab === 'exams' && (
              <div className="space-y-6">
                <h1 className="font-display text-2xl font-bold text-[#07152F]">
                  Exam Marks Management
                </h1>
                {data.students.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
                    Add or register a student first to assign exam marks.
                  </div>
                ) : (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const res = await authFetch('/api/admin/exam-marks', {
                        method: 'POST',
                        body: JSON.stringify({
                          studentId: exmStudentId,
                          subject: exmSubject,
                          exam: exmName,
                          marksObtained: Number(exmObtained),
                          maxMarks: Number(exmMax),
                        }),
                      });
                      const json = await res.json();
                      if (!res.ok) {
                        pushToast(json.error || 'Could not save marks', 'error');
                        return;
                      }
                      setExmSubject('');
                      setExmName('');
                      pushToast('Exam mark saved.', 'success');
                      await refreshAll();
                    }}
                    className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                  >
                    <h2 className="font-display text-base font-bold text-[#07152F]">
                      Record Exam Marks
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                      <select
                        value={exmStudentId}
                        onChange={(e) => setExmStudentId(e.target.value)}
                        className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      >
                        {data.students.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.fullName} ({s.studentId})
                          </option>
                        ))}
                      </select>
                      <input
                        required
                        value={exmSubject}
                        onChange={(e) => setExmSubject(e.target.value)}
                        placeholder="Subject"
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                      <input
                        required
                        value={exmName}
                        onChange={(e) => setExmName(e.target.value)}
                        placeholder="Exam Name"
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                      <div className="flex gap-2">
                        <input
                          required
                          type="number"
                          min={0}
                          value={exmObtained}
                          onChange={(e) => setExmObtained(e.target.value)}
                          placeholder="Marks"
                          className="w-1/2 rounded-lg border border-slate-300 px-2.5 py-2 text-sm font-mono"
                        />
                        <input
                          required
                          type="number"
                          min={1}
                          value={exmMax}
                          onChange={(e) => setExmMax(e.target.value)}
                          placeholder="Max"
                          className="w-1/2 rounded-lg border border-slate-300 px-2.5 py-2 text-sm font-mono"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
                    >
                      Save Exam Mark
                    </button>
                  </form>
                )}

                <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Student</th>
                        <th className="py-3 px-4 font-semibold">Subject</th>
                        <th className="py-3 px-4 font-semibold">Exam</th>
                        <th className="py-3 px-4 font-semibold text-right">Score</th>
                        <th className="py-3 px-4 font-semibold text-right">%</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.examMarks.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-500">
                            No exam marks recorded yet.
                          </td>
                        </tr>
                      ) : (
                        data.examMarks.map((m) => {
                          const isEditing = editingExamId === m.id;
                          return (
                            <tr key={m.id}>
                              <td className="py-3 px-4 font-medium text-[#07152F]">
                                {studentNameById(m.studentId)}
                              </td>
                              <td className="py-3 px-4 text-slate-700">
                                {isEditing ? (
                                  <input
                                    aria-label="Edit subject"
                                    value={editExmSubject}
                                    onChange={(e) => setEditExmSubject(e.target.value)}
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                  />
                                ) : (
                                  m.subject
                                )}
                              </td>
                              <td className="py-3 px-4 text-slate-600">
                                {isEditing ? (
                                  <input
                                    aria-label="Edit exam name"
                                    value={editExmName}
                                    onChange={(e) => setEditExmName(e.target.value)}
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                  />
                                ) : (
                                  m.exam
                                )}
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums">
                                {isEditing ? (
                                  <div className="inline-flex items-center gap-1 justify-end">
                                    <input
                                      aria-label="Edit marks obtained"
                                      type="number"
                                      min={0}
                                      value={editExmObtained}
                                      onChange={(e) => setEditExmObtained(e.target.value)}
                                      className="w-16 rounded border border-slate-300 px-1.5 py-1 text-xs font-mono text-right"
                                    />
                                    <span>/</span>
                                    <input
                                      aria-label="Edit maximum marks"
                                      type="number"
                                      min={1}
                                      value={editExmMax}
                                      onChange={(e) => setEditExmMax(e.target.value)}
                                      className="w-16 rounded border border-slate-300 px-1.5 py-1 text-xs font-mono text-right"
                                    />
                                  </div>
                                ) : (
                                  `${m.marksObtained} / ${m.maxMarks}`
                                )}
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums text-[#2563EB] font-semibold">
                                {((m.marksObtained / m.maxMarks) * 100).toFixed(1)}%
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap space-x-3">
                                {isEditing ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        const res = await authFetch(`/api/admin/exam-marks/${m.id}`, {
                                          method: 'PUT',
                                          body: JSON.stringify({
                                            subject: editExmSubject,
                                            exam: editExmName,
                                            marksObtained: Number(editExmObtained),
                                            maxMarks: Number(editExmMax),
                                          }),
                                        });
                                        const json = await res.json();
                                        if (!res.ok) {
                                          pushToast(json.error || 'Could not update mark.', 'error');
                                          return;
                                        }
                                        setEditingExamId(null);
                                        pushToast('Exam mark updated.', 'success');
                                        await refreshAll();
                                      }}
                                      className="text-xs font-semibold text-[#2563EB] hover:underline"
                                    >
                                      Save
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingExamId(null)}
                                      className="text-xs font-semibold text-slate-500 hover:underline"
                                    >
                                      Cancel
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingExamId(m.id);
                                        setEditExmSubject(m.subject);
                                        setEditExmName(m.exam);
                                        setEditExmObtained(String(m.marksObtained));
                                        setEditExmMax(String(m.maxMarks));
                                      }}
                                      className="text-xs font-semibold text-[#2563EB] hover:underline"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await authFetch(`/api/admin/exam-marks/${m.id}`, {
                                          method: 'DELETE',
                                        });
                                        await refreshAll();
                                      }}
                                      className="text-xs font-semibold text-rose-600 hover:underline"
                                    >
                                      Delete
                                    </button>
                                  </>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* VIVA & CERTIFICATES */}
            {tab === 'viva' && (
              <div className="space-y-6">
                <h1 className="font-display text-2xl font-bold text-[#07152F]">
                  Viva Marks & Certificates
                </h1>
                {data.students.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
                    Add or register a student first to record viva marks or issue certificates.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const res = await authFetch('/api/admin/viva-marks', {
                          method: 'POST',
                          body: JSON.stringify({
                            studentId: vivaStudentId,
                            module: vivaModule,
                            vivaMarks: Number(vivaScore),
                            maxMarks: Number(vivaMax),
                            resultStatus: vivaStatus,
                          }),
                        });
                        const json = await res.json();
                        if (!res.ok) {
                          pushToast(json.error || 'Failed to save viva mark', 'error');
                          return;
                        }
                        setVivaModule('');
                        pushToast('Viva evaluation recorded.', 'success');
                        await refreshAll();
                      }}
                      className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                    >
                      <h2 className="font-display text-base font-bold text-[#07152F]">
                        Add Viva Evaluation
                      </h2>
                      <select
                        value={vivaStudentId}
                        onChange={(e) => setVivaStudentId(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      >
                        {data.students.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.fullName} ({s.studentId})
                          </option>
                        ))}
                      </select>
                      <input
                        required
                        value={vivaModule}
                        onChange={(e) => setVivaModule(e.target.value)}
                        placeholder="Module Name"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                      <div className="grid grid-cols-3 gap-3">
                        <input
                          required
                          type="number"
                          min={0}
                          value={vivaScore}
                          onChange={(e) => setVivaScore(e.target.value)}
                          placeholder="Viva Marks"
                          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                        />
                        <input
                          required
                          type="number"
                          min={1}
                          value={vivaMax}
                          onChange={(e) => setVivaMax(e.target.value)}
                          placeholder="Max Marks"
                          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                        />
                        <select
                          value={vivaStatus}
                          onChange={(e) =>
                            setVivaStatus(
                              e.target.value as
                                | 'Pass'
                                | 'Distinction'
                                | 'Needs Improvement'
                                | 'Pending'
                            )
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
                        >
                          <option value="Pass">Pass</option>
                          <option value="Distinction">Distinction</option>
                          <option value="Needs Improvement">Needs Improvement</option>
                          <option value="Pending">Pending</option>
                        </select>
                      </div>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
                      >
                        Save Viva Marks
                      </button>
                    </form>

                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const res = await authFetch('/api/admin/certificates', {
                          method: 'POST',
                          body: JSON.stringify({
                            studentId: certStudentId,
                            title: certTitle,
                            courseTitle: certCourse || data.courses[0]?.title,
                          }),
                        });
                        const json = await res.json();
                        if (!res.ok) {
                          pushToast(json.error || 'Failed to issue certificate', 'error');
                          return;
                        }
                        setCertTitle('');
                        pushToast('Certificate issued.', 'success');
                        await refreshAll();
                      }}
                      className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                    >
                      <h2 className="font-display text-base font-bold text-[#07152F]">
                        Issue Certificate
                      </h2>
                      <select
                        value={certStudentId}
                        onChange={(e) => setCertStudentId(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      >
                        {data.students.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.fullName} ({s.studentId})
                          </option>
                        ))}
                      </select>
                      <input
                        required
                        value={certTitle}
                        onChange={(e) => setCertTitle(e.target.value)}
                        placeholder="Certificate Title (e.g. Diploma Completion)"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                      <select
                        value={certCourse || data.courses[0]?.title}
                        onChange={(e) => setCertCourse(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      >
                        {data.courses.map((c) => (
                          <option key={c.id} value={c.title}>
                            {c.title}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-lg bg-[#07152F] hover:bg-slate-800 text-white text-sm font-semibold"
                      >
                        Issue Certificate
                      </button>
                    </form>
                  </div>
                )}

                <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Student</th>
                        <th className="py-3 px-4 font-semibold">Module</th>
                        <th className="py-3 px-4 font-semibold text-right">Viva Marks</th>
                        <th className="py-3 px-4 font-semibold text-right">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.vivaMarks.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-500">
                            No viva marks recorded yet.
                          </td>
                        </tr>
                      ) : (
                        data.vivaMarks.map((v) => {
                          const isEditing = editingVivaId === v.id;
                          return (
                            <tr key={v.id}>
                              <td className="py-3 px-4 font-medium text-[#07152F]">
                                {studentNameById(v.studentId)}
                              </td>
                              <td className="py-3 px-4 text-slate-700">
                                {isEditing ? (
                                  <input
                                    aria-label="Edit viva module"
                                    value={editVivaModule}
                                    onChange={(e) => setEditVivaModule(e.target.value)}
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                  />
                                ) : (
                                  v.module
                                )}
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums">
                                {isEditing ? (
                                  <div className="inline-flex items-center gap-1 justify-end">
                                    <input
                                      aria-label="Edit viva marks"
                                      type="number"
                                      min={0}
                                      value={editVivaScore}
                                      onChange={(e) => setEditVivaScore(e.target.value)}
                                      className="w-14 rounded border border-slate-300 px-1.5 py-1 text-xs font-mono text-right"
                                    />
                                    <span>/</span>
                                    <input
                                      aria-label="Edit viva max marks"
                                      type="number"
                                      min={1}
                                      value={editVivaMax}
                                      onChange={(e) => setEditVivaMax(e.target.value)}
                                      className="w-14 rounded border border-slate-300 px-1.5 py-1 text-xs font-mono text-right"
                                    />
                                  </div>
                                ) : (
                                  `${v.vivaMarks} / ${v.maxMarks}`
                                )}
                              </td>
                              <td className="py-3 px-4 text-right font-semibold">
                                {isEditing ? (
                                  <select
                                    aria-label="Edit viva status"
                                    value={editVivaStatus}
                                    onChange={(e) =>
                                      setEditVivaStatus(
                                        e.target.value as
                                          | 'Pass'
                                          | 'Distinction'
                                          | 'Needs Improvement'
                                          | 'Pending'
                                      )
                                    }
                                    className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                                  >
                                    <option value="Pass">Pass</option>
                                    <option value="Distinction">Distinction</option>
                                    <option value="Needs Improvement">Needs Improvement</option>
                                    <option value="Pending">Pending</option>
                                  </select>
                                ) : (
                                  v.resultStatus
                                )}
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap space-x-3">
                                {isEditing ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        const res = await authFetch(`/api/admin/viva-marks/${v.id}`, {
                                          method: 'PUT',
                                          body: JSON.stringify({
                                            module: editVivaModule,
                                            vivaMarks: Number(editVivaScore),
                                            maxMarks: Number(editVivaMax),
                                            resultStatus: editVivaStatus,
                                          }),
                                        });
                                        const json = await res.json();
                                        if (!res.ok) {
                                          pushToast(json.error || 'Could not update viva mark.', 'error');
                                          return;
                                        }
                                        setEditingVivaId(null);
                                        pushToast('Viva evaluation updated.', 'success');
                                        await refreshAll();
                                      }}
                                      className="text-xs font-semibold text-[#2563EB] hover:underline"
                                    >
                                      Save
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingVivaId(null)}
                                      className="text-xs font-semibold text-slate-500 hover:underline"
                                    >
                                      Cancel
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingVivaId(v.id);
                                        setEditVivaModule(v.module);
                                        setEditVivaScore(String(v.vivaMarks));
                                        setEditVivaMax(String(v.maxMarks));
                                        setEditVivaStatus(v.resultStatus);
                                      }}
                                      className="text-xs font-semibold text-[#2563EB] hover:underline"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await authFetch(`/api/admin/viva-marks/${v.id}`, {
                                          method: 'DELETE',
                                        });
                                        await refreshAll();
                                      }}
                                      className="text-xs font-semibold text-rose-600 hover:underline"
                                    >
                                      Delete
                                    </button>
                                  </>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* NOTIFICATIONS */}
            {tab === 'notifications' && (
              <div className="space-y-6">
                <h1 className="font-display text-2xl font-bold text-[#07152F]">
                  Notification Management
                </h1>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await authFetch('/api/admin/notifications', {
                      method: 'POST',
                      body: JSON.stringify({
                        title: notifTitle,
                        message: notifMsg,
                        category: notifCat,
                        targetStudentId: notifTarget,
                      }),
                    });
                    const json = await res.json();
                    if (!res.ok) {
                      pushToast(json.error || 'Failed to publish notification', 'error');
                      return;
                    }
                    setNotifTitle('');
                    setNotifMsg('');
                    pushToast('Notification published.', 'success');
                    await refreshAll();
                  }}
                  className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                >
                  <h2 className="font-display text-base font-bold text-[#07152F]">
                    Send Announcement
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      required
                      value={notifTitle}
                      onChange={(e) => setNotifTitle(e.target.value)}
                      placeholder="Announcement Title"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <select
                      value={notifCat}
                      onChange={(e) => setNotifCat(e.target.value as NotificationCategory)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="Exam">Exam</option>
                      <option value="Material">Material</option>
                      <option value="Assignment">Assignment</option>
                      <option value="Course Update">Course Update</option>
                      <option value="Result">Result</option>
                      <option value="Announcement">Announcement</option>
                    </select>
                    <select
                      value={notifTarget}
                      onChange={(e) => setNotifTarget(e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="all">All Students</option>
                      {data.students.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.fullName} ({s.studentId})
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    required
                    rows={2}
                    value={notifMsg}
                    onChange={(e) => setNotifMsg(e.target.value)}
                    placeholder="Notification message..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
                  >
                    Publish Notification
                  </button>
                </form>

                <div className="space-y-3">
                  {data.notifications.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-slate-200 bg-white p-5 flex items-start justify-between gap-4"
                    >
                      <div>
                        <p className="text-xs font-mono text-[#2563EB]">
                          {n.category} · Target:{' '}
                          {n.targetStudentId === 'all'
                            ? 'All Students'
                            : studentNameById(n.targetStudentId)}
                        </p>
                        <h3 className="font-display text-sm font-bold text-[#07152F] mt-1">
                          {n.title}
                        </h3>
                        <p className="text-sm text-slate-600 mt-1">{n.message}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/notifications/${n.id}`, {
                            method: 'DELETE',
                          });
                          await refreshAll();
                        }}
                        className="text-xs font-semibold text-rose-600 hover:underline shrink-0"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* BLOG MANAGEMENT */}
            {tab === 'blogs' && (
              <div className="space-y-6">
                <h1 className="font-display text-2xl font-bold text-[#07152F]">Blog Management</h1>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await authFetch('/api/admin/blogs', {
                      method: 'POST',
                      body: JSON.stringify({
                        title: blogTitle,
                        category: blogCat,
                        excerpt: blogExcerpt,
                        content: blogContent,
                        author: blogAuthor,
                        seoTitle: blogSeoTitle,
                        seoDescription: blogSeoDesc,
                        published: true,
                      }),
                    });
                    const json = await res.json();
                    if (!res.ok) {
                      pushToast(json.error || 'Could not publish article', 'error');
                      return;
                    }
                    setBlogTitle('');
                    setBlogExcerpt('');
                    setBlogContent('');
                    setBlogSeoTitle('');
                    setBlogSeoDesc('');
                    pushToast('Blog article published.', 'success');
                    await refreshAll(true);
                  }}
                  className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                >
                  <h2 className="font-display text-base font-bold text-[#07152F]">
                    Publish New Article
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      required
                      value={blogTitle}
                      onChange={(e) => setBlogTitle(e.target.value)}
                      placeholder="Article Title"
                      className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <select
                      value={blogCat}
                      onChange={(e) => setBlogCat(e.target.value as BlogCategory)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="AI Tools">AI Tools</option>
                      <option value="Digital Marketing">Digital Marketing</option>
                      <option value="Graphic Design">Graphic Design</option>
                      <option value="Video Editing">Video Editing</option>
                      <option value="SEO">SEO</option>
                      <option value="Freelancing">Freelancing</option>
                      <option value="Career Guidance">Career Guidance</option>
                    </select>
                  </div>
                  <input
                    required
                    value={blogExcerpt}
                    onChange={(e) => setBlogExcerpt(e.target.value)}
                    placeholder="Article Excerpt (1-2 sentences)"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <textarea
                    required
                    rows={4}
                    value={blogContent}
                    onChange={(e) => setBlogContent(e.target.value)}
                    placeholder="Full article paragraphs (separate paragraphs with a blank line)"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      value={blogAuthor}
                      onChange={(e) => setBlogAuthor(e.target.value)}
                      placeholder="Author Name"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      value={blogSeoTitle}
                      onChange={(e) => setBlogSeoTitle(e.target.value)}
                      placeholder="SEO Meta Title (optional)"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      value={blogSeoDesc}
                      onChange={(e) => setBlogSeoDesc(e.target.value)}
                      placeholder="SEO Meta Description (optional)"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
                  >
                    Publish Article
                  </button>
                </form>

                <div className="space-y-3">
                  {data.blogs.map((b) => {
                    const isEditing = editingBlogId === b.id;
                    return (
                      <div
                        key={b.id}
                        className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
                      >
                        {isEditing ? (
                          <div className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <input
                                value={editBlogTitle}
                                onChange={(e) => setEditBlogTitle(e.target.value)}
                                placeholder="Article Title"
                                className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                              />
                              <select
                                value={editBlogCat}
                                onChange={(e) => setEditBlogCat(e.target.value as BlogCategory)}
                                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                              >
                                <option value="AI Tools">AI Tools</option>
                                <option value="Digital Marketing">Digital Marketing</option>
                                <option value="Graphic Design">Graphic Design</option>
                                <option value="Video Editing">Video Editing</option>
                                <option value="SEO">SEO</option>
                                <option value="Freelancing">Freelancing</option>
                                <option value="Career Guidance">Career Guidance</option>
                              </select>
                            </div>
                            <input
                              value={editBlogExcerpt}
                              onChange={(e) => setEditBlogExcerpt(e.target.value)}
                              placeholder="Article Excerpt"
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                            <textarea
                              rows={4}
                              value={editBlogContent}
                              onChange={(e) => setEditBlogContent(e.target.value)}
                              placeholder="Full article paragraphs (blank line separated)"
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <input
                                value={editBlogSeoTitle}
                                onChange={(e) => setEditBlogSeoTitle(e.target.value)}
                                placeholder="SEO Title"
                                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                              />
                              <input
                                value={editBlogSeoDesc}
                                onChange={(e) => setEditBlogSeoDesc(e.target.value)}
                                placeholder="SEO Description"
                                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                              />
                            </div>
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await authFetch(`/api/admin/blogs/${b.id}`, {
                                    method: 'PUT',
                                    body: JSON.stringify({
                                      title: editBlogTitle,
                                      category: editBlogCat,
                                      excerpt: editBlogExcerpt,
                                      content: editBlogContent,
                                      seoTitle: editBlogSeoTitle,
                                      seoDescription: editBlogSeoDesc,
                                    }),
                                  });
                                  const json = await res.json();
                                  if (!res.ok) {
                                    pushToast(json.error || 'Could not update article.', 'error');
                                    return;
                                  }
                                  setEditingBlogId(null);
                                  pushToast('Blog article updated.', 'success');
                                  await refreshAll(true);
                                }}
                                className="px-4 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold"
                              >
                                Save Changes
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingBlogId(null)}
                                className="text-xs font-semibold text-slate-500 hover:underline"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <p className="text-xs font-mono text-slate-500">
                                {b.category} · {b.publishedAt} · {b.published ? 'Published' : 'Draft'}
                              </p>
                              <h3 className="font-display text-sm font-bold text-[#07152F] mt-1">
                                {b.title}
                              </h3>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingBlogId(b.id);
                                  setEditBlogTitle(b.title);
                                  setEditBlogCat(b.category);
                                  setEditBlogExcerpt(b.excerpt);
                                  setEditBlogContent(b.content.join('\n\n'));
                                  setEditBlogSeoTitle(b.seoTitle);
                                  setEditBlogSeoDesc(b.seoDescription);
                                }}
                                className="text-xs font-semibold text-slate-700 hover:underline"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await authFetch(`/api/admin/blogs/${b.id}`, {
                                    method: 'PUT',
                                    body: JSON.stringify({ published: !b.published }),
                                  });
                                  await refreshAll(true);
                                }}
                                className="text-xs font-semibold text-[#2563EB] hover:underline"
                              >
                                {b.published ? 'Unpublish' : 'Publish'}
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await authFetch(`/api/admin/blogs/${b.id}`, { method: 'DELETE' });
                                  await refreshAll(true);
                                }}
                                className="text-xs font-semibold text-rose-600 hover:underline"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* PROJECT GALLERY MANAGEMENT */}
            {tab === 'projects' && (
              <div className="space-y-6">
                <h1 className="font-display text-2xl font-bold text-[#07152F]">
                  Project Gallery Management
                </h1>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await authFetch('/api/admin/projects', {
                      method: 'POST',
                      body: JSON.stringify({
                        title: projTitle,
                        category: projCat,
                        studentName: projStudent,
                        courseTitle: projCourse,
                        campus: projCampus,
                        summary: projSummary,
                        toolsUsed: projTools
                          .split(',')
                          .map((t) => t.trim())
                          .filter(Boolean),
                        published: true,
                      }),
                    });
                    const json = await res.json();
                    if (!res.ok) {
                      pushToast(json.error || 'Could not add project', 'error');
                      return;
                    }
                    setProjTitle('');
                    setProjStudent('');
                    setProjSummary('');
                    setProjTools('');
                    pushToast('Student project published.', 'success');
                    await refreshAll(true);
                  }}
                  className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                >
                  <h2 className="font-display text-base font-bold text-[#07152F]">
                    Add Student Project
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      required
                      value={projTitle}
                      onChange={(e) => setProjTitle(e.target.value)}
                      placeholder="Project Title"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <select
                      value={projCat}
                      onChange={(e) => setProjCat(e.target.value as ProjectCategory)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="Graphic Design">Graphic Design</option>
                      <option value="Branding">Branding</option>
                      <option value="Posters">Posters</option>
                      <option value="Video Editing">Video Editing</option>
                      <option value="VFX">VFX</option>
                      <option value="UI/UX">UI/UX</option>
                      <option value="AI Creations">AI Creations</option>
                      <option value="Digital Marketing">Digital Marketing</option>
                    </select>
                    <input
                      required
                      value={projStudent}
                      onChange={(e) => setProjStudent(e.target.value)}
                      placeholder="Student Creator Name"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      value={projCourse}
                      onChange={(e) => setProjCourse(e.target.value)}
                      placeholder="Course Track"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <select
                      value={projCampus}
                      onChange={(e) => setProjCampus(e.target.value as Campus)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="Calicut">Calicut</option>
                      <option value="Perinthalmanna">Perinthalmanna</option>
                    </select>
                    <input
                      value={projTools}
                      onChange={(e) => setProjTools(e.target.value)}
                      placeholder="Tools Used (comma-separated)"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <textarea
                    required
                    rows={2}
                    value={projSummary}
                    onChange={(e) => setProjSummary(e.target.value)}
                    placeholder="Project summary & creative brief..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
                  >
                    Publish Project
                  </button>
                </form>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.projects.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-slate-200 bg-white p-5 flex items-start justify-between gap-4"
                    >
                      <div>
                        <p className="text-xs font-mono text-[#2563EB]">
                          {p.category} · {p.campus} · {p.published ? 'Published' : 'Hidden'}
                        </p>
                        <h3 className="font-display text-sm font-bold text-[#07152F] mt-1">
                          {p.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">By {p.studentName}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/admin/projects/${p.id}`, {
                              method: 'PUT',
                              body: JSON.stringify({ published: !p.published }),
                            });
                            await refreshAll(true);
                          }}
                          className="text-xs font-semibold text-[#2563EB] hover:underline"
                        >
                          {p.published ? 'Hide' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/admin/projects/${p.id}`, { method: 'DELETE' });
                            await refreshAll(true);
                          }}
                          className="text-xs font-semibold text-rose-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ENQUIRIES */}
            {tab === 'enquiries' && (
              <div className="space-y-6">
                <h1 className="font-display text-2xl font-bold text-[#07152F]">
                  Admission Enquiries
                </h1>
                <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Applicant</th>
                        <th className="py-3 px-4 font-semibold">Course & Campus</th>
                        <th className="py-3 px-4 font-semibold">Message</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.enquiries.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-slate-500">
                            No enquiries received yet.
                          </td>
                        </tr>
                      ) : (
                        data.enquiries.map((enq) => (
                          <tr key={enq.id}>
                            <td className="py-3 px-4">
                              <p className="font-semibold text-[#07152F]">{enq.name}</p>
                              <p className="text-xs text-slate-500">
                                {enq.phone} · {enq.email}
                              </p>
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-600">
                              <p className="font-medium text-[#07152F]">{enq.course}</p>
                              <p>{enq.campus}</p>
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-600 max-w-xs">
                              {enq.message}
                            </td>
                            <td className="py-3 px-4">
                              <select
                                aria-label={`Enquiry status for ${enq.name}`}
                                value={enq.status}
                                onChange={async (e) => {
                                  await authFetch(`/api/admin/enquiries/${enq.id}`, {
                                    method: 'PUT',
                                    body: JSON.stringify({ status: e.target.value }),
                                  });
                                  pushToast('Enquiry status updated.', 'success');
                                  await refreshAll();
                                }}
                                className="rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                              >
                                <option value="New">New</option>
                                <option value="Contacted">Contacted</option>
                                <option value="Enrolled">Enrolled</option>
                              </select>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* WEBSITE SETTINGS */}
            {tab === 'settings' && settingsDraft && (
              <div className="space-y-6">
                <h1 className="font-display text-2xl font-bold text-[#07152F]">
                  Website Settings & Testimonials
                </h1>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await authFetch('/api/admin/settings', {
                      method: 'PUT',
                      body: JSON.stringify(settingsDraft),
                    });
                    if (!res.ok) {
                      pushToast('Could not save settings', 'error');
                      return;
                    }
                    pushToast('Website settings updated.', 'success');
                    await refreshAll(true);
                  }}
                  className="rounded-xl border border-slate-200 bg-white p-6 space-y-5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Hero Heading
                      </label>
                      <input
                        value={settingsDraft.heroHeading}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, heroHeading: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        WhatsApp Number
                      </label>
                      <input
                        value={settingsDraft.whatsappNumber}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Hero Subtitle
                    </label>
                    <input
                      value={settingsDraft.heroSubtitle}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, heroSubtitle: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Calicut Campus Address
                      </label>
                      <input
                        value={settingsDraft.calicutAddress}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, calicutAddress: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Perinthalmanna Campus Address
                      </label>
                      <input
                        value={settingsDraft.perinthalmannaAddress}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            perinthalmannaAddress: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200 space-y-4">
                    <h2 className="font-display text-base font-bold text-[#07152F]">
                      Editable Student Testimonials
                    </h2>
                    {settingsDraft.testimonials.map((t, idx) => (
                      <div
                        key={t.id}
                        className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <input
                            value={t.name}
                            onChange={(e) => {
                              const next = [...settingsDraft.testimonials];
                              next[idx] = { ...t, name: e.target.value, isPlaceholder: false };
                              setSettingsDraft({ ...settingsDraft, testimonials: next });
                            }}
                            placeholder="Student Name"
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                          />
                          <input
                            value={t.role}
                            onChange={(e) => {
                              const next = [...settingsDraft.testimonials];
                              next[idx] = { ...t, role: e.target.value };
                              setSettingsDraft({ ...settingsDraft, testimonials: next });
                            }}
                            placeholder="Role / Title"
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                          />
                          <input
                            value={t.course}
                            onChange={(e) => {
                              const next = [...settingsDraft.testimonials];
                              next[idx] = { ...t, course: e.target.value };
                              setSettingsDraft({ ...settingsDraft, testimonials: next });
                            }}
                            placeholder="Course"
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={t.quote}
                          onChange={(e) => {
                            const next = [...settingsDraft.testimonials];
                            next[idx] = { ...t, quote: e.target.value, isPlaceholder: false };
                            setSettingsDraft({ ...settingsDraft, testimonials: next });
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
                  >
                    Save Website Settings
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
