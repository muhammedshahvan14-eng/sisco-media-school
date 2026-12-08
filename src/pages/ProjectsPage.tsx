import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useRouter, useSeoMeta } from '../lib/router.tsx';
import { SmartImage } from '../components/SmartImage.tsx';
import type { Project, ProjectCategory } from '../types.ts';

interface ProjectsPageProps {
  projects: Project[];
  slug?: string;
}

const CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'Graphic Design',
  'Branding',
  'Posters',
  'Video Editing',
  'VFX',
  'UI/UX',
  'AI Creations',
  'Digital Marketing',
];

export function ProjectsPage({ projects, slug }: ProjectsPageProps) {
  const { navigate } = useRouter();
  const [activeCategory, setActiveCategory] = useState<'All' | ProjectCategory>('All');

  const activeProject = slug ? projects.find((p) => p.slug === slug) : undefined;

  useSeoMeta(
    activeProject
      ? `${activeProject.title} | Student Projects | SISCO MEDIA SCHOOL`
      : 'Student Projects & Creative Portfolio | SISCO MEDIA SCHOOL',
    activeProject
      ? activeProject.summary
      : 'Explore student works in Graphic Design, Branding, Posters, Video Editing, VFX, UI/UX, AI Creations, and Digital Marketing.'
  );

  if (slug && !activeProject) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#07152F]">Project Not Found</h1>
        <button
          type="button"
          onClick={() => navigate('/projects')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Portfolio Gallery</span>
        </button>
      </div>
    );
  }

  if (activeProject) {
    const related = projects
      .filter((p) => p.id !== activeProject.id)
      .slice(0, 3);

    return (
      <div className="bg-white py-12 lg:py-16">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6 space-y-10">
          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#07152F]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Student Projects</span>
          </button>

          <header className="space-y-4">
            <p className="text-xs font-mono text-[#2563EB] font-semibold">
              {activeProject.category} · {activeProject.campus} Campus
            </p>
            <h1
              className="font-display text-3xl sm:text-4xl font-bold text-[#07152F] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {activeProject.title}
            </h1>
            <p className="text-sm text-slate-500">
              Created by <span className="font-semibold text-[#07152F]">{activeProject.studentName}</span>{' '}
              <span aria-hidden="true">·</span> {activeProject.courseTitle}
            </p>
          </header>

          <div className="rounded-xl overflow-hidden border border-slate-200">
            <SmartImage
              src={activeProject.imageUrl}
              alt={activeProject.title}
              title={activeProject.title}
              subtitle={activeProject.category}
              aspectClass="aspect-[16/9]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-2">
            <div className="md:col-span-8 space-y-6">
              <div className="space-y-2">
                <h2 className="font-display text-xl font-bold text-[#07152F]">Project Overview</h2>
                <p className="text-base text-slate-600 leading-relaxed">{activeProject.summary}</p>
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-xl font-bold text-[#07152F]">
                  Creative & Technical Challenge
                </h2>
                <p className="text-base text-slate-600 leading-relaxed">
                  {activeProject.challenge}
                </p>
              </div>
            </div>

            <aside className="md:col-span-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-5 h-fit">
              <div>
                <p className="text-xs font-mono text-slate-500">STUDENT CREATOR</p>
                <p className="text-sm font-semibold text-[#07152F] mt-1">
                  {activeProject.studentName}
                </p>
              </div>
              <div>
                <p className="text-xs font-mono text-slate-500">COURSE TRACK</p>
                <p className="text-sm font-semibold text-[#07152F] mt-1">
                  {activeProject.courseTitle}
                </p>
              </div>
              <div>
                <p className="text-xs font-mono text-slate-500">TOOLS & WORKFLOWS</p>
                <p className="text-sm text-slate-700 mt-1">
                  {activeProject.toolsUsed.join(' · ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  navigate(`/contact?course=${encodeURIComponent(activeProject.courseTitle)}`)
                }
                className="w-full py-2.5 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
              >
                Enquire About This Track
              </button>
            </aside>
          </div>

          {related.length > 0 && (
            <div className="pt-10 border-t border-slate-200 space-y-6">
              <h2 className="font-display text-xl font-bold text-[#07152F]">
                More Student Works
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {related.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(`/projects/${item.slug}`)}
                    className="text-left rounded-xl border border-slate-200 p-4 hover:border-slate-300 transition-colors space-y-2"
                  >
                    <p className="text-xs text-slate-500">
                      {item.category} · {item.studentName}
                    </p>
                    <p className="font-display text-sm font-bold text-[#07152F]">{item.title}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const filtered =
    activeCategory === 'All'
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-12 lg:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-mono text-[#2563EB] font-semibold">PORTFOLIO SHOWCASE</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#07152F] tracking-tight">
            Student Projects & Studio Works
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Browse projects crafted across our Calicut and Perinthalmanna studios—spanning design,
            branding, video editing, VFX, UI/UX, AI filmmaking, and digital marketing.
          </p>
        </div>

        {/* Interactive Category Filter Buttons */}
        <div
          role="tablist"
          aria-label="Filter student projects by category"
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-200/70 rounded-xl w-fit"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              role="tab"
              aria-selected={activeCategory === cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeCategory === cat
                  ? 'bg-white text-[#07152F] shadow-xs'
                  : 'text-slate-600 hover:text-[#07152F]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center space-y-3">
            <p className="font-display text-lg font-bold text-[#07152F]">
              No projects in {activeCategory} yet
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory('All')}
              className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-semibold"
            >
              Show All Projects
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => navigate(`/projects/${project.slug}`)}
                className="text-left rounded-xl border border-slate-200 bg-white overflow-hidden hover:border-slate-300 transition-colors flex flex-col justify-between group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                <div>
                  <SmartImage
                    src={project.imageUrl}
                    alt={project.title}
                    title={project.title}
                    subtitle={`${project.category} · ${project.campus}`}
                    aspectClass="aspect-[4/3]"
                  />
                  <div className="p-6 space-y-2.5">
                    <p className="text-xs text-slate-500">
                      {project.category} <span aria-hidden="true">·</span> {project.studentName}{' '}
                      <span aria-hidden="true">·</span> {project.campus}
                    </p>
                    <h2 className="font-display text-lg font-bold text-[#07152F] group-hover:text-[#2563EB] transition-colors">
                      {project.title}
                    </h2>
                    <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {project.summary}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-5 flex items-center justify-between text-xs font-semibold text-[#2563EB]">
                  <span>View Case Study</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
