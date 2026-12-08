import React, { useState } from 'react';
import { Menu, X, ArrowUpRight, Phone } from 'lucide-react';
import { useRouter } from '../lib/router.tsx';
import { useAuth } from '../lib/auth.tsx';
import type { SiteSettings } from '../types.ts';

interface LayoutProps {
  children: React.ReactNode;
  settings: SiteSettings | null;
}

const NAV_LINKS = [
  { label: 'About', href: '/about' },
  { label: 'Courses', href: '/courses' },
  { label: 'Projects', href: '/projects' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
];

export function Layout({ children, settings }: LayoutProps) {
  const { path, navigate } = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (href: string) => {
    setMobileOpen(false);
    navigate(href);
  };

  const portalLabel = user
    ? user.role === 'admin'
      ? 'Admin Console'
      : 'My Dashboard'
    : 'Student Portal';

  const portalTarget = user ? (user.role === 'admin' ? '/admin' : '/student') : '/portal/login';

  const whatsappDigits = (settings?.whatsappNumber || '8089412111').replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/91${whatsappDigits}?text=${encodeURIComponent(
    'Hello SISCO MEDIA SCHOOL, I would like to enquire about upcoming admissions.'
  )}`;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#07152F]">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="font-display text-base sm:text-lg font-bold tracking-tight text-[#07152F] whitespace-nowrap shrink-0 hover:text-[#2563EB] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded px-1 py-1"
          >
            SISCO MEDIA SCHOOL
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            {NAV_LINKS.map((item) => {
              const active = path === item.href || path.startsWith(`${item.href}/`);
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleNav(item.href)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-t ${
                    active
                      ? 'border-[#2563EB] text-[#07152F] font-semibold'
                      : 'border-transparent hover:text-[#07152F] hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav(portalTarget)}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
            >
              {portalLabel}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center h-11 w-11 rounded-lg border border-slate-200 text-[#07152F] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            <button
              type="button"
              onClick={() => handleNav('/')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#07152F] hover:bg-slate-50"
            >
              Home
            </button>
            {NAV_LINKS.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => handleNav(item.href)}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[#07152F]"
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleNav(portalTarget)}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#2563EB] rounded-lg text-center"
              >
                {portalLabel}
              </button>
              {user && (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    handleNav('/');
                  }}
                  className="w-full py-2.5 px-4 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg"
                >
                  Sign Out
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Professional Footer */}
      <footer className="bg-[#07152F] text-slate-300 border-t border-slate-800">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
            <div className="md:col-span-5 space-y-4">
              <p className="font-display text-lg font-bold text-white tracking-tight">
                SISCO MEDIA SCHOOL
              </p>
              <p className="text-sm text-slate-300 leading-relaxed max-w-md">
                A creative media, digital marketing, multimedia, and AI technology academy under{' '}
                <span className="text-white font-medium">SISCO Institute</span>. Practical studio
                training across Calicut and Perinthalmanna.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp: {settings?.whatsappNumber || '8089412111'}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="md:col-span-2 space-y-3">
              <p className="text-sm font-semibold text-white">Academy</p>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('/about')}
                    className="hover:text-white transition-colors"
                  >
                    About Us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('/courses')}
                    className="hover:text-white transition-colors"
                  >
                    Courses
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('/projects')}
                    className="hover:text-white transition-colors"
                  >
                    Student Projects
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('/blog')}
                    className="hover:text-white transition-colors"
                  >
                    Blog & Insights
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('/contact')}
                    className="hover:text-white transition-colors"
                  >
                    Contact & Admissions
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <p className="text-sm font-semibold text-white">Portals</p>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('/portal/login')}
                    className="hover:text-white transition-colors"
                  >
                    Student Login
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('/portal/register')}
                    className="hover:text-white transition-colors"
                  >
                    Student Registration
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('/portal/login?role=admin')}
                    className="hover:text-white transition-colors"
                  >
                    Admin Dashboard
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <p className="text-sm font-semibold text-white">Campuses</p>
              <div className="space-y-3 text-sm text-slate-300">
                <div>
                  <p className="font-medium text-white">Calicut Campus</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {settings?.calicutAddress || 'Calicut, Kerala'}
                  </p>
                </div>
                <div>
                  <p className="font-medium text-white">Perinthalmanna Campus</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {settings?.perinthalmannaAddress || 'Perinthalmanna, Kerala'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} SISCO MEDIA SCHOOL · Under SISCO Institute</p>
            <div className="flex items-center gap-5">
              <a href="/sitemap.xml" className="hover:text-white transition-colors">
                Sitemap
              </a>
              <a href="/robots.txt" className="hover:text-white transition-colors">
                Robots.txt
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
