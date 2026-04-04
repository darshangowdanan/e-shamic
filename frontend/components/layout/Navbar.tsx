'use client';
import React, { useState, useEffect } from 'react';
import { BookOpen, Menu, X, Search, ChevronDown, Code, Database, Palette } from 'lucide-react';

interface Course {
  id: string;
  title: string;
  description: string;
  icon: string;
  theme: 'blue' | 'emerald' | 'purple';
}

const coursesData: Course[] = [
  { id: 'web-dev',  title: 'Web Development', description: 'React, Node, CSS',    icon: 'Code',     theme: 'blue'    },
  { id: 'data-sci', title: 'Data Science',     description: 'Python, AI, ML',      icon: 'Database', theme: 'emerald' },
  { id: 'design',   title: 'UI/UX Design',     description: 'Figma, Prototyping',  icon: 'Palette',  theme: 'purple'  },
];

const ICON_MAP: Record<string, React.ElementType> = {
  Code,
  Database,
  Palette,
};

const THEME_DOT: Record<string, string> = {
  blue:    'bg-sky-400',
  emerald: 'bg-emerald-400',
  purple:  'bg-violet-400',
};

const THEME_ICON: Record<string, string> = {
  blue:    'bg-sky-400/10 text-sky-400',
  emerald: 'bg-emerald-400/10 text-emerald-400',
  purple:  'bg-violet-400/10 text-violet-400',
};

const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
        scrolled
          ? 'bg-transparent'
          : 'bg-neutral-950/90 backdrop-blur-xl border-b border-white/10 shadow-xl'
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between py-4">

        {/* Logo */}
        <a href="/" className="flex items-center gap-2.5 group flex-shrink-0">
          <div className="w-9 h-9 bg-violet-600 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:rotate-6 group-hover:shadow-lg group-hover:shadow-violet-500/40">
            <BookOpen className="h-4 w-4 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">
            E-<span className="text-violet-400">Shramic</span>
          </span>
        </a>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">

          {/* Courses Dropdown */}
          <div className="relative group">
            {/* Added suppressHydrationWarning to prevent extension interference errors */}
            <button suppressHydrationWarning className="flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white px-4 py-2 rounded-lg hover:bg-white/5 transition-all duration-200">
              Courses
              <ChevronDown className="w-3.5 h-3.5 transition-transform duration-300 group-hover:rotate-180" />
            </button>

            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-68 bg-neutral-900 border border-white/10 rounded-2xl p-2 shadow-2xl opacity-0 invisible -translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200 min-w-[260px]">
              {coursesData.map((course) => {
                const Icon = ICON_MAP[course.icon] ?? BookOpen;
                const iconClass = THEME_ICON[course.theme] ?? 'bg-slate-400/10 text-slate-400';
                return (
                  <a
                    key={course.id}
                    href={`/courses/${course.id}`}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-violet-500/10 transition-colors duration-150"
                  >
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${iconClass}`}>
                      <Icon size={15} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{course.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{course.description}</p>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>

          <a href="/pricing" className="text-sm font-medium text-slate-400 hover:text-white px-4 py-2 rounded-lg hover:bg-white/5 transition-all duration-200">Pricing</a>
          <a href="/about"   className="text-sm font-medium text-slate-400 hover:text-white px-4 py-2 rounded-lg hover:bg-white/5 transition-all duration-200">About Us</a>
        </div>

        {/* Search (Desktop) */}
        <div className="hidden lg:flex items-center relative group">
          <Search className="absolute left-3.5 w-3.5 h-3.5 text-slate-500 group-focus-within:text-violet-400 transition-colors pointer-events-none" />
          {/* Added suppressHydrationWarning here */}
          <input
            suppressHydrationWarning
            type="text"
            placeholder="Search courses…"
            className="w-52 focus:w-64 pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-full text-sm text-white placeholder-slate-500 outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/10 transition-all duration-300"
          />
        </div>

        {/* Auth (Desktop) */}
        <div className="hidden md:flex items-center gap-2">
          <a href="/Login" className="text-sm font-medium text-slate-400 hover:text-white px-4 py-2.5 rounded-full hover:bg-white/5 transition-all duration-200">
            Log in
          </a>
          <a href="/Signup" className="text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 px-5 py-2.5 rounded-full transition-all duration-200 hover:-translate-y-px hover:shadow-lg hover:shadow-violet-500/40">
            Sign up free
          </a>
        </div>

        {/* Mobile Toggle */}
        {/* Added suppressHydrationWarning here */}
        <button
          suppressHydrationWarning
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="flex md:hidden flex-col gap-[5px] p-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all duration-200"
        >
          <span className={`w-5 h-0.5 bg-white rounded block transition-all duration-300 ${isMobileMenuOpen ? 'translate-y-[7px] rotate-45' : ''}`} />
          <span className={`w-5 h-0.5 bg-white rounded block transition-all duration-300 ${isMobileMenuOpen ? 'opacity-0' : ''}`} />
          <span className={`w-5 h-0.5 bg-white rounded block transition-all duration-300 ${isMobileMenuOpen ? '-translate-y-[7px] -rotate-45' : ''}`} />
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden absolute left-3 right-3 bg-neutral-900 border border-white/10 rounded-2xl p-5 shadow-2xl transition-all duration-300 ${
          isMobileMenuOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-3 pointer-events-none'
        }`}
      >
        {/* Mobile Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
          {/* Added suppressHydrationWarning here */}
          <input
            suppressHydrationWarning
            type="text"
            placeholder="Search courses…"
            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 outline-none focus:border-violet-500/50 transition-all"
          />
        </div>

        {/* Mobile Courses */}
        <p className="px-2 mb-2 text-xs font-bold text-slate-500 uppercase tracking-widest">Courses</p>
        <div className="space-y-0.5 pb-3 border-b border-white/10">
          {coursesData.map((course) => (
            <a
              key={course.id}
              href={`/courses/${course.id}`}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-violet-500/10 transition-all duration-150"
            >
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${THEME_DOT[course.theme] ?? 'bg-slate-400'}`} />
              {course.title}
            </a>
          ))}
        </div>

        {/* Mobile Links */}
        <div className="py-2 border-b border-white/10 space-y-0.5">
          <a href="/pricing" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-violet-500/10 transition-all">Pricing</a>
          <a href="/about"   onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-violet-500/10 transition-all">About Us</a>
        </div>

        {/* Mobile Auth */}
        <div className="flex flex-col gap-2.5 pt-4">
          <a href="/Login"  onClick={() => setIsMobileMenuOpen(false)} className="w-full text-center py-3 border border-white/10 rounded-xl text-sm font-semibold text-slate-300 hover:bg-white/5 transition-all">
            Log in
          </a>
          <a href="/Signup" onClick={() => setIsMobileMenuOpen(false)} className="w-full text-center py-3 bg-violet-600 hover:bg-violet-500 rounded-xl text-sm font-semibold text-white transition-all shadow-lg shadow-violet-500/20">
            Sign up free →
          </a>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;