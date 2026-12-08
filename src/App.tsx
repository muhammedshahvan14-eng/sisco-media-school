import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { RouterProvider, useRouter } from './lib/router.tsx';
import { AuthProvider } from './lib/auth.tsx';
import { ToastProvider } from './components/ToastProvider.tsx';
import { Layout } from './components/Layout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import type { BlogPost, Course, Project, SiteSettings } from './types.ts';

const AboutPage = lazy(() => import('./pages/AboutPage.tsx').then((m) => ({ default: m.AboutPage })));
const CoursesPage = lazy(() =>
  import('./pages/CoursesPage.tsx').then((m) => ({ default: m.CoursesPage }))
);
const ProjectsPage = lazy(() =>
  import('./pages/ProjectsPage.tsx').then((m) => ({ default: m.ProjectsPage }))
);
const BlogPage = lazy(() => import('./pages/BlogPage.tsx').then((m) => ({ default: m.BlogPage })));
const ContactPage = lazy(() =>
  import('./pages/ContactPage.tsx').then((m) => ({ default: m.ContactPage }))
);
const PortalAuthPage = lazy(() =>
  import('./pages/PortalAuthPage.tsx').then((m) => ({ default: m.PortalAuthPage }))
);
const StudentDashboardPage = lazy(() =>
  import('./pages/StudentDashboardPage.tsx').then((m) => ({ default: m.StudentDashboardPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage.tsx').then((m) => ({ default: m.AdminDashboardPage }))
);

interface PublicHomeData {
  settings: SiteSettings;
  courses: Course[];
  projects: Project[];
  blogs: BlogPost[];
}

function RouteFallback() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-16 space-y-6">
      <div className="h-8 w-64 bg-slate-200 rounded animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-44 rounded-xl bg-slate-100 border border-slate-200 animate-pulse" />
        ))}
      </div>
    </div>
  );
}

function AppContent() {
  const { path, navigate } = useRouter();
  const [publicData, setPublicData] = useState<PublicHomeData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadPublicData = useCallback(async () => {
    try {
      const res = await fetch('/api/public/home');
      if (!res.ok) throw new Error('Unable to load academy content.');
      const json = (await res.json()) as PublicHomeData;
      setPublicData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to server.');
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-6">
        <div className="rounded-xl border border-slate-200 bg-white p-8 max-w-md w-full text-center space-y-4">
          <h1 className="font-display text-xl font-bold text-[#07152F]">
            SISCO MEDIA SCHOOL
          </h1>
          <p className="text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={loadPublicData}
            className="px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (!publicData) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <div className="h-16 border-b border-slate-200 px-6 flex items-center justify-between max-w-[1200px] w-full mx-auto">
          <div className="h-5 w-44 bg-slate-200 rounded animate-pulse" />
          <div className="h-9 w-32 bg-slate-200 rounded-lg animate-pulse" />
        </div>
        <div className="max-w-[1200px] w-full mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="space-y-4">
            <div className="h-12 w-3/4 bg-slate-200 rounded animate-pulse" />
            <div className="h-6 w-full bg-slate-100 rounded animate-pulse" />
            <div className="h-10 w-48 bg-slate-200 rounded-lg animate-pulse" />
          </div>
          <div className="aspect-[16/10] bg-slate-100 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  const normalizedPath = path.length > 1 ? path.replace(/\/+$/, '') : path;

  const renderPage = () => {
    if (normalizedPath === '/' || normalizedPath === '') {
      return (
        <HomePage
          settings={publicData.settings}
          courses={publicData.courses}
          projects={publicData.projects}
        />
      );
    }
    if (normalizedPath === '/about') {
      return <AboutPage settings={publicData.settings} />;
    }
    if (normalizedPath === '/courses') {
      return <CoursesPage courses={publicData.courses} />;
    }
    if (normalizedPath === '/projects') {
      return <ProjectsPage projects={publicData.projects} />;
    }
    if (normalizedPath.startsWith('/projects/')) {
      const slug = normalizedPath.slice('/projects/'.length);
      return <ProjectsPage projects={publicData.projects} slug={slug} />;
    }
    if (normalizedPath === '/blog') {
      return <BlogPage blogs={publicData.blogs} />;
    }
    if (normalizedPath.startsWith('/blog/')) {
      const slug = normalizedPath.slice('/blog/'.length);
      return <BlogPage blogs={publicData.blogs} slug={slug} />;
    }
    if (normalizedPath === '/contact') {
      return <ContactPage settings={publicData.settings} courses={publicData.courses} />;
    }
    if (normalizedPath === '/portal/login') {
      return <PortalAuthPage mode="login" courses={publicData.courses} />;
    }
    if (normalizedPath === '/portal/register') {
      return <PortalAuthPage mode="register" courses={publicData.courses} />;
    }
    if (normalizedPath === '/student') {
      return <StudentDashboardPage />;
    }
    if (normalizedPath === '/admin') {
      return <AdminDashboardPage onPublicDataChanged={loadPublicData} />;
    }

    return (
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#07152F]">Page Not Found</h1>
        <p className="text-sm text-slate-600">
          The page you requested could not be found on SISCO MEDIA SCHOOL.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold"
        >
          Return Home
        </button>
      </div>
    );
  };

  return (
    <Layout settings={publicData.settings}>
      <Suspense fallback={<RouteFallback />}>{renderPage()}</Suspense>
    </Layout>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <RouterProvider>
          <AppContent />
        </RouterProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
