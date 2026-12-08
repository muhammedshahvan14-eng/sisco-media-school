import { useCallback, useEffect, useState } from 'react';
import { RouterProvider, useRouter } from './lib/router.tsx';
import { AuthProvider } from './lib/auth.tsx';
import { ToastProvider } from './components/ToastProvider.tsx';
import { Layout } from './components/Layout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { CoursesPage } from './pages/CoursesPage.tsx';
import { ProjectsPage } from './pages/ProjectsPage.tsx';
import { BlogPage } from './pages/BlogPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { PortalAuthPage } from './pages/PortalAuthPage.tsx';
import { StudentDashboardPage } from './pages/StudentDashboardPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import type { BlogPost, Course, Project, SiteSettings } from './types.ts';

interface PublicHomeData {
  settings: SiteSettings;
  courses: Course[];
  projects: Project[];
  blogs: BlogPost[];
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

  const renderPage = () => {
    if (path === '/' || path === '') {
      return (
        <HomePage
          settings={publicData.settings}
          courses={publicData.courses}
          projects={publicData.projects}
        />
      );
    }
    if (path === '/about') {
      return <AboutPage settings={publicData.settings} />;
    }
    if (path === '/courses') {
      return <CoursesPage courses={publicData.courses} />;
    }
    if (path === '/projects') {
      return <ProjectsPage projects={publicData.projects} />;
    }
    if (path.startsWith('/projects/')) {
      const slug = path.slice('/projects/'.length);
      return <ProjectsPage projects={publicData.projects} slug={slug} />;
    }
    if (path === '/blog') {
      return <BlogPage blogs={publicData.blogs} />;
    }
    if (path.startsWith('/blog/')) {
      const slug = path.slice('/blog/'.length);
      return <BlogPage blogs={publicData.blogs} slug={slug} />;
    }
    if (path === '/contact') {
      return <ContactPage settings={publicData.settings} courses={publicData.courses} />;
    }
    if (path === '/portal/login') {
      return <PortalAuthPage mode="login" courses={publicData.courses} />;
    }
    if (path === '/portal/register') {
      return <PortalAuthPage mode="register" courses={publicData.courses} />;
    }
    if (path === '/student') {
      return <StudentDashboardPage />;
    }
    if (path === '/admin') {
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

  return <Layout settings={publicData.settings}>{renderPage()}</Layout>;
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
