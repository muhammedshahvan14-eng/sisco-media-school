import React, { useEffect, useState } from 'react';
import { Send, Phone, CheckCircle2 } from 'lucide-react';
import { useToast } from './ToastProvider.tsx';
import type { Campus, Course } from '../types.ts';

interface EnquiryFormProps {
  courses: Course[];
  defaultCourse?: string;
  whatsappNumber?: string;
}

export function EnquiryForm({
  courses,
  defaultCourse = '',
  whatsappNumber = '8089412111',
}: EnquiryFormProps) {
  const { pushToast } = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [course, setCourse] = useState(
    defaultCourse || courses[0]?.title || 'Full Stack AI Digital Marketing & Multimedia Diploma'
  );
  const [campus, setCampus] = useState<Campus>('Calicut');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (defaultCourse) {
      setCourse(defaultCourse);
    }
  }, [defaultCourse]);

  const whatsappDigits = whatsappNumber.replace(/\D/g, '');
  const whatsappLink = `https://wa.me/91${whatsappDigits}?text=${encodeURIComponent(
    `Hello SISCO MEDIA SCHOOL, I would like to enquire about ${course || 'courses'} at the ${campus} campus.`
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Please enter a valid phone or WhatsApp number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 2) {
      setError('Please include a short message.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          course,
          campus,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit enquiry.');
      }
      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
      pushToast('Enquiry submitted. Our admissions desk will reach out shortly.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send enquiry.';
      setError(msg);
      pushToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 space-y-4">
        <div className="h-11 w-11 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="font-display text-xl font-bold text-[#07152F]">
          Enquiry Received
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          Thank you for reaching out to SISCO MEDIA SCHOOL. Our admissions team for the{' '}
          <span className="font-semibold text-[#07152F]">{campus}</span> campus will review your
          request shortly.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="px-4 py-2 text-sm font-semibold rounded-lg border border-slate-200 text-[#07152F] hover:bg-slate-50 transition-colors"
          >
            Send Another Enquiry
          </button>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#07152F] text-white hover:bg-slate-800 transition-colors"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Full Name
          </label>
          <input
            id="enq-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#07152F] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
        </div>
        <div>
          <label htmlFor="enq-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Phone / WhatsApp
          </label>
          <input
            id="enq-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#07152F] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Email Address
          </label>
          <input
            id="enq-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#07152F] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
        </div>
        <div>
          <label htmlFor="enq-campus" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Preferred Campus
          </label>
          <select
            id="enq-campus"
            value={campus}
            onChange={(e) => setCampus(e.target.value as Campus)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#07152F] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            <option value="Calicut">Calicut Campus</option>
            <option value="Perinthalmanna">Perinthalmanna Campus</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="enq-course" className="block text-xs font-semibold text-slate-700 mb-1.5">
          Interested Course
        </label>
        <select
          id="enq-course"
          value={course}
          onChange={(e) => setCourse(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#07152F] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
        >
          {courses.map((c) => (
            <option key={c.id} value={c.title}>
              {c.title} ({c.duration})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="enq-message" className="block text-xs font-semibold text-slate-700 mb-1.5">
          Message
        </label>
        <textarea
          id="enq-message"
          rows={3}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your creative goals, preferred batch timing, or questions..."
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#07152F] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-rose-600 font-medium">
          {error}
        </p>
      )}

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>{submitting ? 'Submitting...' : 'Submit Enquiry'}</span>
        </button>
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-slate-300 text-[#07152F] hover:bg-slate-50 text-sm font-semibold transition-colors whitespace-nowrap"
        >
          <Phone className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          <span>WhatsApp Enquiry ({whatsappNumber})</span>
        </a>
      </div>
    </form>
  );
}
