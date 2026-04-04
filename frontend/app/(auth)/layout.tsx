import React from 'react';
import { BookOpen } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-neutral-950 overflow-hidden">

      {/* Ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 w-600px h-500px bg-violet-600/10 rounded-full blur-[140px]" />
        <div className="absolute bottom-0 right-0 w-400px h-300px bg-violet-800/8 rounded-full blur-[100px]" />
      </div>

      {/* LEFT PANE — Branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-neutral-900 border-r border-white/10 relative overflow-hidden">

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
        {/* Fade bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-48 bg-linear-to-t from-neutral-900 to-transparent pointer-events-none" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="w-9 h-9 bg-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/30">
            <BookOpen className="h-4 w-4 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">
            E-<span className="text-violet-400">Shramic</span>
          </span>
        </div>

        {/* Main copy */}
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-semibold px-3 py-1.5 rounded-full uppercase tracking-widest mb-6">
            ✦ Trusted by 10,000+ learners
          </div>
          <h1 className="text-4xl font-bold text-white leading-tight tracking-tight mb-4">
            Start your learning<br />
            <span className="text-violet-400">journey today.</span>
          </h1>
          <p className="text-slate-400 text-base leading-relaxed max-w-sm">
            Join thousands of students from around the world to learn new skills, advance your career, and explore your passions with expert-led courses.
          </p>

          {/* Stats */}
          <div className="flex gap-8 mt-10">
            {[
              { value: '50+',  label: 'Courses'  },
              { value: '10k+', label: 'Students' },
              { value: '4.9★', label: 'Rating'   },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonial + Footer */}
        <div className="relative z-10 space-y-5">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
            <p className="text-sm text-slate-300 leading-relaxed italic">
              &ldquo;E-Shramic completely changed how I approach learning. The courses are practical and the platform is beautiful.&rdquo;
            </p>
            <div className="flex items-center gap-3 mt-4">
              <div className="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 text-xs font-bold shrink-0">
                A
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Ayesha R.</p>
                <p className="text-xs text-slate-500">Full-Stack Developer</p>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-600">
            © {new Date().getFullYear()} E-Shramic Inc. All rights reserved.
          </p>
        </div>
      </div>

      {/* RIGHT PANE — Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 relative z-10">
        <div className="w-full max-w-md">

          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-8">
            <div className="w-9 h-9 bg-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/30">
              <BookOpen className="h-4 w-4 text-white" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">
              E-<span className="text-violet-400">Shramic</span>
            </span>
          </div>

          {/* Card wrapping children */}
          <div className="bg-neutral-900 border border-white/10 rounded-2xl p-8 shadow-[0_32px_80px_rgba(0,0,0,0.5)]">
            {children}
          </div>
        </div>
      </div>

    </div>
  );
}