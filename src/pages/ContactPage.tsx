import { MapPin, Phone, Mail, ArrowUpRight } from 'lucide-react';
import { useRouter, useSeoMeta } from '../lib/router.tsx';
import { EnquiryForm } from '../components/EnquiryForm.tsx';
import type { Course, SiteSettings } from '../types.ts';

interface ContactPageProps {
  settings: SiteSettings;
  courses: Course[];
}

export function ContactPage({ settings, courses }: ContactPageProps) {
  const { queryParams } = useRouter();
  const defaultCourse = queryParams.get('course') || '';

  useSeoMeta(
    'Contact & Admissions | SISCO MEDIA SCHOOL',
    'Contact SISCO MEDIA SCHOOL in Calicut and Perinthalmanna. Enquire via WhatsApp 8089412111 or submit our course admission enquiry form.'
  );

  const whatsappDigits = settings.whatsappNumber.replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/91${whatsappDigits}?text=${encodeURIComponent(
    'Hello SISCO MEDIA SCHOOL, I would like information about admissions and upcoming batches.'
  )}`;

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-12 lg:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-mono text-[#2563EB] font-semibold">
            CONTACT & ADMISSIONS
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#07152F] tracking-tight">
            Connect With SISCO MEDIA SCHOOL
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Reach our admissions team for course details, fee structures, or campus tours in
            Calicut and Perinthalmanna.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl bg-[#07152F] text-white p-7 space-y-5">
              <div>
                <p className="text-xs font-mono text-blue-300">DIRECT WHATSAPP DESK</p>
                <p className="font-display text-2xl font-bold text-white mt-1 font-mono tabular-nums">
                  {settings.whatsappNumber}
                </p>
                <p className="text-sm text-slate-300 mt-1">
                  Instant admission enquiries & counseling support.
                </p>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-3 px-5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp Enquiry</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-7 space-y-5">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-base font-bold text-[#07152F]">
                    Calicut Campus
                  </h2>
                  <p className="text-sm text-slate-600 mt-0.5">{settings.calicutAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-4 border-t border-slate-100">
                <MapPin className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-base font-bold text-[#07152F]">
                    Perinthalmanna Campus
                  </h2>
                  <p className="text-sm text-slate-600 mt-0.5">{settings.perinthalmannaAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-4 border-t border-slate-100">
                <Mail className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-base font-bold text-[#07152F]">Email</h2>
                  <p className="text-sm text-slate-600 mt-0.5">{settings.email}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <EnquiryForm
              courses={courses}
              defaultCourse={defaultCourse}
              whatsappNumber={settings.whatsappNumber}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
