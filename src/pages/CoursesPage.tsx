import { useState } from 'react';
import { ArrowRight, Check, Clock, MapPin, X } from 'lucide-react';
import { useRouter, useSeoMeta } from '../lib/router.tsx';
import type { Course } from '../types.ts';

interface CoursesPageProps {
  courses: Course[];
}

export function CoursesPage({ courses }: CoursesPageProps) {
  const { navigate } = useRouter();
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  useSeoMeta(
    'Courses & Diploma Programs | SISCO MEDIA SCHOOL',
    'Explore our 8-Month Full Stack AI Digital Marketing & Multimedia Diploma, Graphic Design, UI/UX, Video Production, Editing, VFX, AI Filmmaking, and Freelancing.'
  );

  const featured = courses.find((c) => c.featured);
  const others = courses.filter((c) => c.id !== featured?.id);

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-12 lg:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-mono text-[#2563EB] font-semibold">
            CURRICULUM · CALICUT & PERINTHALMANNA
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#07152F] tracking-tight">
            Courses Built for Modern Media & AI Careers
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Choose between our flagship 8-month comprehensive diploma or focused studio tracks across
            design, post-production, AI filmmaking, digital marketing, and freelancing.
          </p>
        </div>

        {/* Featured Diploma */}
        {featured && (
          <section className="rounded-xl bg-[#07152F] text-white p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-blue-300">
                <span>Featured Diploma Program</span>
                <span aria-hidden="true">·</span>
                <span>{featured.duration}</span>
                <span aria-hidden="true">·</span>
                <span>{featured.campuses.join(' & ')}</span>
              </div>
              <h2
                className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                {featured.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {featured.description}
              </p>

              <div className="pt-2 space-y-2">
                <p className="text-xs font-mono text-blue-300">SKILLS COVERED</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {featured.skills.map((skill) => (
                    <div key={skill} className="flex items-center gap-2 text-sm text-slate-200">
                      <Check className="h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />
                      <span>{skill}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 rounded-xl border border-slate-700 bg-white/[0.04] p-6 space-y-4">
              <p className="text-sm font-semibold text-white">Program Modules</p>
              <ul className="space-y-2 text-xs text-slate-300">
                {featured.syllabus.map((mod, idx) => (
                  <li key={mod} className="flex items-start gap-2">
                    <span className="font-mono text-blue-300">0{idx + 1}.</span>
                    <span>{mod}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-3 space-y-2.5">
                <button
                  type="button"
                  onClick={() => navigate(`/contact?course=${encodeURIComponent(featured.title)}`)}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Enquire Now
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCourse(featured)}
                  className="w-full py-2.5 px-4 rounded-lg border border-slate-600 hover:bg-white/10 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Learn More
                </button>
              </div>
            </div>
          </section>
        )}

        {/* All Course Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {others.map((course) => (
            <article
              key={course.id}
              className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-6 hover:border-slate-300 transition-colors"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                    {course.duration}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    {course.campuses.join(' · ')}
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold text-[#07152F] leading-snug">
                  {course.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{course.description}</p>

                <div className="pt-2 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-700 mb-1.5">Skills Covered</p>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {course.skills.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedCourse(course)}
                  className="flex-1 py-2.5 px-3 rounded-lg border border-slate-300 text-[#07152F] hover:bg-slate-50 text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Learn More
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/contact?course=${encodeURIComponent(course.title)}`)}
                  className="flex-1 py-2.5 px-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Enquire Now
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Course Detail Modal */}
      {selectedCourse && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-modal-title"
          className="fixed inset-0 z-50 bg-[#07152F]/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-mono text-[#2563EB] font-semibold">
                  {selectedCourse.duration} · {selectedCourse.campuses.join(' & ')}
                </p>
                <h3
                  id="course-modal-title"
                  className="font-display text-2xl font-bold text-[#07152F]"
                >
                  {selectedCourse.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                aria-label="Close course details"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#07152F]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{selectedCourse.description}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-slate-200">
              <div className="space-y-2.5">
                <p className="text-xs font-mono font-semibold text-[#07152F]">CORE SYLLABUS</p>
                <ul className="space-y-2 text-sm text-slate-600">
                  {selectedCourse.syllabus.map((item, idx) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="font-mono text-xs text-[#2563EB] mt-0.5">
                        0{idx + 1}.
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2.5">
                <p className="text-xs font-mono font-semibold text-[#07152F]">SKILLS & OUTCOMES</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {selectedCourse.skills.join(' · ')}
                </p>
                <ul className="space-y-2 text-sm text-slate-600 pt-2">
                  {selectedCourse.outcomes.map((out) => (
                    <li key={out} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
                      <span>{out}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = selectedCourse.title;
                  setSelectedCourse(null);
                  navigate(`/contact?course=${encodeURIComponent(title)}`);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
              >
                <span>Enquire for This Course</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
