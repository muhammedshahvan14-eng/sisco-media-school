import { MapPin, Cpu, Compass, Layers, ArrowRight } from 'lucide-react';
import { useRouter, useSeoMeta } from '../lib/router.tsx';
import { SmartImage } from '../components/SmartImage.tsx';
import type { SiteSettings } from '../types.ts';

interface AboutPageProps {
  settings: SiteSettings;
}

export function AboutPage({ settings }: AboutPageProps) {
  const { navigate } = useRouter();
  useSeoMeta(
    'About Us | SISCO MEDIA SCHOOL',
    'Learn about SISCO MEDIA SCHOOL under SISCO Institute—practical creative media, digital marketing, and AI technology education in Calicut and Perinthalmanna.'
  );

  return (
    <div>
      <section className="bg-[#07152F] text-white py-16 lg:py-20 border-b border-slate-800">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-mono text-blue-300 font-semibold">
              UNDER SISCO INSTITUTE · KERALA
            </p>
            <h1
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Bridging Creative Craftsmanship and Applied Artificial Intelligence
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
              SISCO MEDIA SCHOOL is the specialized creative media and AI technology academy under{' '}
              <span className="text-white font-semibold">SISCO Institute</span>. Our curriculum is
              built around studio practice—equipping students with practical skills across design,
              filmmaking, VFX, digital marketing, and modern AI tools.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-slate-700">
              <SmartImage
                src="/src/assets/images/about_campus_academy_1796723168776.jpg"
                alt="SISCO MEDIA SCHOOL studio classroom collaboration"
                title="SISCO Studio Learning"
                aspectClass="aspect-[4/3]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-20 border-b border-slate-200">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-mono text-[#2563EB] font-semibold">OUR APPROACH</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#07152F] tracking-tight">
              Four Pillars of SISCO Media Education
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl border border-slate-200 p-6 space-y-3">
              <Compass className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold text-[#07152F]">
                Practical Studio Learning
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Students work through real-world briefs, camera setups, color grading timelines, UI
                design systems, and live campaign audits from week one.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-6 space-y-3">
              <Cpu className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold text-[#07152F]">
                AI-Enabled Creative Technology
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Every discipline incorporates modern AI tools responsibly—from concept exploration
                and video synthesis to marketing automation and workflow speed.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-6 space-y-3">
              <Layers className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold text-[#07152F]">
                Career-Oriented Portfolios
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Module assessments and practical viva reviews ensure every graduate builds a
                verifiable body of work ready for studios, agencies, or freelance clients.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F8FAFC] py-16 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-10">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-mono text-[#2563EB] font-semibold">CAMPUS LOCATIONS</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#07152F] tracking-tight">
              Two Dedicated Creative Campuses in Kerala
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-slate-200 bg-white p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-[#2563EB]">
                <MapPin className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-mono font-semibold">CAMPUS 01</span>
              </div>
              <h3 className="font-display text-xl font-bold text-[#07152F]">Calicut Campus</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{settings.calicutAddress}</p>
              <p className="text-sm text-slate-600">
                Equipped with multimedia design labs, post-production workstations, and studio
                mentorship for all diploma and specialized tracks.
              </p>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] pt-2"
              >
                <span>Schedule a Calicut Campus Visit</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-[#2563EB]">
                <MapPin className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-mono font-semibold">CAMPUS 02</span>
              </div>
              <h3 className="font-display text-xl font-bold text-[#07152F]">
                Perinthalmanna Campus
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {settings.perinthalmannaAddress}
              </p>
              <p className="text-sm text-slate-600">
                Delivering hands-on training in digital marketing, graphic design, video editing,
                and AI creative technologies in Malappuram district.
              </p>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] pt-2"
              >
                <span>Schedule a Perinthalmanna Campus Visit</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
