import { motion } from 'motion/react';
import {
  ArrowRight,
  Cpu,
  Film,
  Layers,
  MapPin,
  PenTool,
  Phone,
  TrendingUp,
} from 'lucide-react';
import { useRouter, useSeoMeta } from '../lib/router.tsx';
import { SmartImage } from '../components/SmartImage.tsx';
import { EnquiryForm } from '../components/EnquiryForm.tsx';
import type { Course, Project, SiteSettings } from '../types.ts';

interface HomePageProps {
  settings: SiteSettings;
  courses: Course[];
  projects: Project[];
}

const WHY_CHOOSE_ITEMS = [
  {
    num: '01.',
    title: 'Studio-First Practical Training',
    description:
      'Every module is taught inside active creative labs with cameras, calibrated editing suites, and design critiques rather than passive slide lectures.',
  },
  {
    num: '02.',
    title: 'Applied AI Across Every Craft',
    description:
      'Students learn how generative visual, video, copy, and automation tools accelerate real commercial design and marketing pipelines.',
  },
  {
    num: '03.',
    title: 'Portfolio & Viva Assessments',
    description:
      'Graduate with structured brand books, product UI case studies, film cuts, and campaign audits evaluated through practical faculty viva.',
  },
  {
    num: '04.',
    title: 'Calicut & Perinthalmanna Campuses',
    description:
      'Consistent curriculum and faculty mentorship across both Kerala campuses under SISCO Institute.',
  },
];

const AI_WORKFLOW_MODULES = [
  {
    icon: Cpu,
    title: 'Generative Visual & Concepting',
    detail:
      'Art-directing consistent moodboards, product staging, and storyboards while preserving brand typography and layout discipline.',
    tools: 'Midjourney · Adobe Firefly · Comfy Workflows',
  },
  {
    icon: Film,
    title: 'AI Filmmaking & Post-Production',
    detail:
      'Combining image-to-video motion passes, voice synthesis, smart rotoscoping, and DaVinci color grading into cohesive edits.',
    tools: 'Runway · Premiere Pro · After Effects · DaVinci Resolve',
  },
  {
    icon: TrendingUp,
    title: 'AI Performance Marketing & SEO',
    detail:
      'Accelerating keyword clustering, ad creative variations, technical schema audits, and conversion funnel optimization.',
    tools: 'GA4 · Search Console · Meta & Google Ads',
  },
  {
    icon: PenTool,
    title: 'UI/UX & Rapid Prototyping',
    detail:
      'Translating user research into scalable Figma design systems, interactive prototypes, and developer-ready components.',
    tools: 'Figma · Design Systems · Interactive Prototyping',
  },
];

const CAREER_TRACKS = [
  { role: 'Full Stack Digital Marketer', focus: 'SEO, Performance Ads & Analytics' },
  { role: 'Brand & Graphic Designer', focus: 'Identity Systems, Print & Packaging' },
  { role: 'UI/UX Product Designer', focus: 'Web Apps, Mobile Interfaces & Systems' },
  { role: 'Video Editor & Colorist', focus: 'Commercial Films, Reels & DaVinci Grading' },
  { role: 'Motion & VFX Artist', focus: 'Compositing, Titles & 3D Camera Tracking' },
  { role: 'AI Filmmaker & Creative Technologist', focus: 'Generative Production & Hybrid Direction' },
  { role: 'Independent Creative Freelancer', focus: 'Global Client Pitching & Retainers' },
];

export function HomePage({ settings, courses, projects }: HomePageProps) {
  const { navigate } = useRouter();
  useSeoMeta(
    'SISCO MEDIA SCHOOL – Where Creativity Meets AI',
    'Build your future in AI, Digital Marketing, Multimedia and Creative Technology at SISCO MEDIA SCHOOL under SISCO Institute in Calicut and Perinthalmanna.'
  );

  const featuredCourse = courses.find((c) => c.featured) || courses[0];
  const secondaryCourses = courses.filter((c) => c.id !== featuredCourse?.id).slice(0, 6);
  const showcaseProjects = projects.slice(0, 3);

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative bg-white border-b border-slate-200 overflow-hidden">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:col-span-6 flex flex-col justify-center space-y-6"
            >
              <p className="text-xs font-mono tracking-wider text-[#2563EB] font-semibold">
                SISCO INSTITUTE · CALICUT & PERINTHALMANNA
              </p>
              <h1
                className="font-display font-extrabold tracking-tight text-[#07152F] leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)', textWrap: 'balance' }}
              >
                {settings.heroHeading}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                {settings.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/courses')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                >
                  <span>Explore Courses</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/portal/register')}
                  className="inline-flex items-center justify-center px-5 py-3 rounded-lg bg-[#07152F] hover:bg-slate-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Apply Now
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="inline-flex items-center justify-center px-5 py-3 rounded-lg border border-slate-300 text-[#07152F] hover:bg-slate-50 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Contact Us
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.05 }}
              className="lg:col-span-6 flex"
            >
              <div className="w-full rounded-xl overflow-hidden border border-slate-200 bg-[#07152F]">
                <SmartImage
                  src="/src/assets/images/hero_creative_ai_studio_1796723169412.jpg"
                  alt="SISCO MEDIA SCHOOL creative media and AI production studio"
                  title="SISCO Creative & AI Studio"
                  aspectClass="aspect-[16/10] lg:h-full"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Modern Academy Introduction */}
      <section className="bg-[#F8FAFC] border-b border-slate-200 py-16 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
                <SmartImage
                  src="/src/assets/images/about_campus_academy_1796723168776.jpg"
                  alt="Students collaborating on creative media projects at SISCO MEDIA SCHOOL"
                  title="Calicut & Perinthalmanna Studios"
                  aspectClass="aspect-[4/3]"
                />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-mono text-[#2563EB] font-semibold">
                ABOUT THE ACADEMY
              </p>
              <h2
                className="font-display text-2xl sm:text-3xl font-bold text-[#07152F] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Creative Craftsmanship Paired with Next-Generation AI Workflows
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Operating under <span className="font-semibold text-[#07152F]">SISCO Institute</span>,
                SISCO MEDIA SCHOOL prepares creators, designers, marketers, and filmmakers through
                hands-on studio production. Across our Calicut and Perinthalmanna campuses, students
                build portfolio-grade work combining industry-standard creative software with modern
                AI workflows.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                <div className="flex items-start gap-3 pt-2">
                  <MapPin className="h-4 w-4 text-[#2563EB] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-[#07152F]">Calicut Campus</p>
                    <p className="text-xs text-slate-500 mt-0.5">{settings.calicutAddress}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 pt-2">
                  <MapPin className="h-4 w-4 text-[#2563EB] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-[#07152F]">Perinthalmanna Campus</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {settings.perinthalmannaAddress}
                    </p>
                  </div>
                </div>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                >
                  <span>Explore Our Academy & Campuses</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Courses */}
      <section className="bg-white py-16 lg:py-20 border-b border-slate-200">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-mono text-[#2563EB] font-semibold">ACADEMIC PROGRAMS</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#07152F] tracking-tight">
                Industry-Focused Courses & Diploma Tracks
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/courses')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              <span>View All {courses.length} Courses</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {featuredCourse && (
            <div className="rounded-xl bg-[#07152F] text-white p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-blue-300">
                  <span>Featured Flagship Program</span>
                  <span aria-hidden="true">·</span>
                  <span>{featuredCourse.duration}</span>
                  <span aria-hidden="true">·</span>
                  <span>{featuredCourse.campuses.join(' & ')}</span>
                </div>
                <h3
                  className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {featuredCourse.title}
                </h3>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                  {featuredCourse.description}
                </p>
                <p className="text-xs text-slate-300 pt-1">
                  Core Skills: {featuredCourse.skills.join(' · ')}
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/contact?course=${encodeURIComponent(featuredCourse.title)}`)
                  }
                  className="w-full py-3 px-5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Enquire Now
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/courses')}
                  className="w-full py-3 px-5 rounded-lg border border-slate-600 hover:bg-white/10 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  View Full Curriculum
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {secondaryCourses.map((course) => (
              <article
                key={course.id}
                className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-5 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
                    <span>{course.duration}</span>
                    <span>{course.campuses.join(' · ')}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#07152F] leading-snug">
                    {course.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{course.description}</p>
                  <p className="text-xs text-slate-500 pt-1">
                    {course.skills.slice(0, 4).join(' · ')}
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => navigate('/courses')}
                    className="flex-1 py-2 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-[#07152F] hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    Learn More
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/contact?course=${encodeURIComponent(course.title)}`)}
                    className="flex-1 py-2 px-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Enquire Now
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Why Choose Us */}
      <section className="bg-[#F8FAFC] py-16 lg:py-20 border-b border-slate-200">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-mono text-[#2563EB] font-semibold">WHY SISCO MEDIA SCHOOL</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#07152F] tracking-tight">
              Structured Studio Education Built for Real Creative Output
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CHOOSE_ITEMS.map((item) => (
              <div
                key={item.num}
                className="rounded-xl border border-slate-200 bg-white p-6 space-y-3"
              >
                <p className="font-mono text-sm font-semibold text-[#2563EB]">{item.num}</p>
                <h3 className="font-display text-base font-bold text-[#07152F]">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Student Projects Gallery Preview */}
      <section className="bg-white py-16 lg:py-20 border-b border-slate-200">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-mono text-[#2563EB] font-semibold">STUDENT PORTFOLIO</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#07152F] tracking-tight">
                Recent Studio Works & Creative Capstones
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/projects')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              <span>Browse All Projects</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {showcaseProjects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => navigate(`/projects/${project.slug}`)}
                className="text-left rounded-xl border border-slate-200 overflow-hidden bg-white hover:border-slate-300 transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                <SmartImage
                  src={project.imageUrl}
                  alt={project.title}
                  title={project.title}
                  subtitle={`${project.category} · ${project.campus}`}
                  aspectClass="aspect-[4/3]"
                />
                <div className="p-5 space-y-2">
                  <p className="text-xs text-slate-500">
                    {project.category} <span aria-hidden="true">·</span> {project.studentName}{' '}
                    <span aria-hidden="true">·</span> {project.campus}
                  </p>
                  <h3 className="font-display text-base font-bold text-[#07152F] group-hover:text-[#2563EB] transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-sm text-slate-600 line-clamp-2">{project.summary}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6. AI Tools & Career Opportunities */}
      <section className="bg-[#07152F] text-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-mono text-blue-300 font-semibold">AI PRODUCTION STACK</p>
              <h2
                className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Practical AI Workflows Integrated Into Creative Production
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Rather than teaching isolated prompts, our studio labs integrate AI into end-to-end
                design, video editing, filmmaking, and marketing systems.
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {AI_WORKFLOW_MODULES.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.title}
                    className="rounded-xl border border-slate-800 bg-white/[0.03] p-5 space-y-2.5"
                  >
                    <Icon className="h-5 w-5 text-blue-400" aria-hidden="true" />
                    <h3 className="font-display text-base font-bold text-white">{mod.title}</h3>
                    <p className="text-sm text-slate-300 leading-relaxed">{mod.detail}</p>
                    <p className="text-xs font-mono text-blue-300 pt-1">{mod.tools}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-10 border-t border-slate-800 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-blue-300 font-semibold">CAREER PATHWAYS</p>
                <h2 className="font-display text-2xl font-bold text-white mt-1">
                  Creative & Digital Career Opportunities
                </h2>
              </div>
              <p className="text-xs text-slate-400 max-w-md">
                Skills trained for agency positions, in-house media teams, production houses, and
                independent client work.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {CAREER_TRACKS.map((item) => (
                <div
                  key={item.role}
                  className="rounded-lg border border-slate-800 bg-white/[0.02] px-4 py-3.5"
                >
                  <p className="text-sm font-semibold text-white">{item.role}</p>
                  <p className="text-xs text-slate-400 mt-1">{item.focus}</p>
                </div>
              ))}
              <button
                type="button"
                onClick={() => navigate('/courses')}
                className="rounded-lg border border-blue-500/40 bg-[#2563EB]/20 hover:bg-[#2563EB]/30 px-4 py-3.5 text-left transition-colors flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-white">Explore Curricula</p>
                  <p className="text-xs text-blue-200 mt-0.5">All 9 academy tracks</p>
                </div>
                <ArrowRight className="h-4 w-4 text-blue-200" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Testimonials (Editable Placeholders) */}
      <section className="bg-[#F8FAFC] py-16 lg:py-20 border-b border-slate-200">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-mono text-[#2563EB] font-semibold">
                STUDENT VOICES · EDITABLE IN ADMIN SETTINGS
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#07152F] tracking-tight">
                Student Reflections & Feedback
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {settings.testimonials.map((t) => (
              <figure
                key={t.id}
                className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-5"
              >
                <blockquote className="text-sm text-slate-700 leading-relaxed">
                  “{t.quote}”
                </blockquote>
                <figcaption className="pt-4 border-t border-slate-100 space-y-1">
                  <p className="text-sm font-bold text-[#07152F]">{t.name}</p>
                  <p className="text-xs text-slate-500">
                    {t.role} <span aria-hidden="true">·</span> {t.course}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Admission CTA */}
      <section className="bg-[#2563EB] text-white py-14">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {settings.admissionBannerTitle}
            </h2>
            <p className="text-sm sm:text-base text-blue-100 leading-relaxed">
              {settings.admissionBannerText}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/portal/register')}
              className="px-6 py-3 rounded-lg bg-white text-[#07152F] hover:bg-blue-50 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Student Registration
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="px-6 py-3 rounded-lg border border-white/40 text-white hover:bg-white/10 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Book Campus Counseling
            </button>
          </div>
        </div>
      </section>

      {/* 9. Contact Section */}
      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-mono text-[#2563EB] font-semibold">ADMISSIONS DESK</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#07152F] tracking-tight">
                  Start a Conversation With SISCO MEDIA SCHOOL
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Speak with our academic counselors in Calicut or Perinthalmanna about batch
                  schedules, syllabus outlines, or studio visits.
                </p>
              </div>

              <div className="space-y-4 pt-2 border-t border-slate-200 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-[#2563EB] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#07152F]">WhatsApp Enquiry</p>
                    <p className="text-slate-600 font-mono">{settings.whatsappNumber}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Layers className="h-4 w-4 text-[#2563EB] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#07152F]">Campuses</p>
                    <p className="text-slate-600">Calicut & Perinthalmanna, Kerala</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <EnquiryForm courses={courses} whatsappNumber={settings.whatsappNumber} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
