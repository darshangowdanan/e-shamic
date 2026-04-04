'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Play, Star, Users, Clock, BookOpen, Shield, Zap, Globe, ArrowRight, CheckCircle2, X } from 'lucide-react';

export default function LandingPage() {
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  const featuredCourses = [
    {
      id: 1,
      title: 'Complete Web Development Bootcamp',
      instructor: 'Sarah Jenkins',
      rating: 4.9,
      students: '12.5k',
      duration: '45h 30m',
      price: '₹1,999',
      category: 'Development',
      image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=600&h=400',
    },
    {
      id: 2,
      title: 'Advanced UI/UX Design Masterclass',
      instructor: 'Marcus Chen',
      rating: 4.8,
      students: '8.2k',
      duration: '32h 15m',
      price: '₹1,499',
      category: 'Design',
      image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&q=80&w=600&h=400',
    },
    {
      id: 3,
      title: 'Data Science & Machine Learning with Python',
      instructor: 'Dr. Emily Ross',
      rating: 4.9,
      students: '15.1k',
      duration: '55h 00m',
      price: '₹2,499',
      category: 'Data Science',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=600&h=400',
    },
  ];

  const features = [
    {
      Icon: Globe,
      iconBg: 'bg-violet-500/10',
      iconColor: 'text-violet-400',
      title: 'Learn Anywhere',
      desc: 'Switch seamlessly between your computer, tablet, or mobile device. Your progress is always perfectly synced.',
    },
    {
      Icon: Shield,
      iconBg: 'bg-sky-500/10',
      iconColor: 'text-sky-400',
      title: 'Expert Instructors',
      desc: 'Learn directly from industry experts who are passionate about teaching and bring real-world experience.',
    },
    {
      Icon: Zap,
      iconBg: 'bg-emerald-500/10',
      iconColor: 'text-emerald-400',
      title: 'Lifetime Access',
      desc: 'Pay once and get lifetime access to the course content, including all future updates and additions.',
    },
  ];

  const stats = [
    { value: '15K+', label: 'Video Courses'      },
    { value: '2M+',  label: 'Active Students'    },
    { value: '500+', label: 'Expert Instructors' },
    { value: '4.8',  label: 'Average Rating'     },
  ];

  return (
    <div className="min-h-screen bg-neutral-950 text-white">

      {/* Ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-violet-600/8 rounded-full blur-[160px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[400px] bg-violet-800/6 rounded-full blur-[120px]" />
      </div>

      {/* ── VIDEO MODAL ── */}
      {isVideoOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-5xl aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/10">
            <button
              onClick={() => setIsVideoOpen(false)}
              className="absolute top-4 right-4 z-20 p-2.5 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-md transition-all"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="relative w-full h-full flex items-center justify-center group cursor-pointer">
              <img
                src="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=1200&h=675"
                alt="Video frame"
                className="w-full h-full object-cover opacity-60 group-hover:opacity-50 transition-opacity duration-500"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-24 h-24 bg-violet-600 rounded-full flex items-center justify-center shadow-[0_0_60px_rgba(139,92,246,0.5)] group-hover:scale-110 transition-transform duration-300">
                  <Play className="h-10 w-10 text-white fill-white ml-1" />
                </div>
              </div>
              <div className="absolute bottom-6 left-6 right-6">
                <div className="h-1 w-full bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full bg-violet-500 w-1/3 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 1. HERO ── */}
      <section className="relative pt-32 pb-40 overflow-hidden">
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)`,
            backgroundSize: '48px 48px',
          }}
        />
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-neutral-950 to-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">

            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-semibold px-4 py-2 rounded-full uppercase tracking-widest mb-8">
              ✦ Trusted by 2M+ learners worldwide
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-8 text-white leading-[1.05]">
              Master the skills of{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-sky-400">
                tomorrow
              </span>
              , today.
            </h1>

            <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
              Join millions of learners worldwide. Access highly-rated courses taught by industry experts and advance your career.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href="/Login"
                className="w-full sm:w-auto px-8 py-4 bg-violet-600 hover:bg-violet-500 text-white rounded-full font-bold text-base transition-all duration-200 hover:-translate-y-px hover:shadow-xl hover:shadow-violet-500/30 flex items-center justify-center gap-2 group"
              >
                Start Learning Free
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button
                onClick={() => setIsVideoOpen(true)}
                className="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white rounded-full font-bold text-base transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Play className="h-4 w-4 text-violet-400 fill-violet-400/30" />
                Watch Demo
              </button>
            </div>

            {/* Social proof */}
            <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-slate-500">
              <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> No credit card required</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> 14-day money-back guarantee</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> Cancel anytime</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. STATS ── */}
      <section className="py-16 border-y border-white/10 bg-neutral-900/50 backdrop-blur-sm relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, i) => (
              <div key={i} className="relative">
                {i > 0 && <div className="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 h-12 w-px bg-white/10" />}
                <div className="text-4xl md:text-5xl font-extrabold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-slate-500 font-medium flex items-center justify-center gap-1">
                  {stat.label}
                  {stat.label === 'Average Rating' && <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. FEATURES ── */}
      <section className="py-28 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-semibold px-4 py-2 rounded-full uppercase tracking-widest mb-6">
              Why E-Shramic
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4 tracking-tight">
              Everything you need to succeed
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto leading-relaxed">
              We provide the best learning experience with features designed to help you thrive.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="bg-neutral-900 border border-white/10 rounded-2xl p-8 hover:border-white/20 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30 transition-all duration-300 group"
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${f.iconBg}`}>
                  <f.Icon className={`h-7 w-7 ${f.iconColor}`} />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{f.title}</h3>
                <p className="text-slate-400 leading-relaxed text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. FEATURED COURSES ── */}
      <section className="py-28 border-t border-white/10 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
            <div>
              <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-semibold px-4 py-2 rounded-full uppercase tracking-widest mb-4">
                Featured
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-2 tracking-tight">
                Top-rated courses
              </h2>
              <p className="text-slate-400">Hand-picked courses to kickstart your journey.</p>
            </div>
            <Link
              href="/Login"
              className="flex items-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white text-slate-300 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 group flex-shrink-0"
            >
              Browse all courses
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCourses.map((course) => (
              <Link key={course.id} href="/Login" className="block group">
                <div className="bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden hover:border-white/20 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/40 transition-all duration-300 flex flex-col h-full">

                  {/* Image */}
                  <div className="relative h-52 overflow-hidden bg-neutral-800">
                    <img
                      src={course.image}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                    />
                    <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-white border border-white/10">
                      {course.category}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center gap-1.5 mb-3 w-max bg-amber-500/10 px-2.5 py-1 rounded-lg">
                      <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                      <span className="font-bold text-sm text-white">{course.rating}</span>
                      <span className="text-amber-400/60 text-xs">({course.students})</span>
                    </div>

                    <h3 className="font-bold text-base text-white mb-1 line-clamp-2 group-hover:text-violet-400 transition-colors leading-snug">
                      {course.title}
                    </h3>
                    <p className="text-slate-500 text-xs mb-5 flex-grow">By {course.instructor}</p>

                    <div className="flex items-center gap-3 text-xs text-slate-500 mb-5">
                      <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-lg">
                        <Clock className="h-3.5 w-3.5" /> {course.duration}
                      </span>
                      <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-lg">
                        <BookOpen className="h-3.5 w-3.5" /> 42 Lessons
                      </span>
                    </div>

                    <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between mt-auto">
                      <span className="font-extrabold text-xl text-white">{course.price}</span>
                      <span className="text-violet-400 text-sm font-semibold opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                        View Course →
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. CTA ── */}
      <section className="py-28 relative overflow-hidden z-10">
        <div className="absolute inset-0 bg-neutral-900 border-t border-white/10" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">

          <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-semibold px-4 py-2 rounded-full uppercase tracking-widest mb-8">
            Get started today
          </div>

          <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight leading-tight text-white">
            Ready to start your<br />
            <span className="text-violet-400">learning journey?</span>
          </h2>

          <p className="text-lg text-slate-400 mb-10 max-w-xl mx-auto leading-relaxed">
            Join thousands of learners and start building your future today. Get access to our entire catalog of top-tier courses.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-10">
            <Link
              href="/Login"
              className="px-8 py-4 bg-violet-600 hover:bg-violet-500 text-white rounded-full font-bold text-base transition-all duration-200 hover:-translate-y-px hover:shadow-xl hover:shadow-violet-500/30"
            >
              Get Started for Free
            </Link>
            <Link
              href="/Login"
              className="px-8 py-4 bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white rounded-full font-bold text-base transition-all duration-200"
            >
              View Pricing Plans
            </Link>
          </div>

          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-slate-500">
            <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> No credit card required</span>
            <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> 14-day money-back guarantee</span>
          </div>
        </div>
      </section>

    </div>
  );
}