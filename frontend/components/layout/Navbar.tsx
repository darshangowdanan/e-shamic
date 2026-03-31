'use client';
import React, { useState, useEffect } from 'react';
import { BookOpen, Menu, X, Search, ChevronDown, Code, Database, Palette } from 'lucide-react';

// --- TYPES & INTERFACES ---
interface Course {
  id: string;
  title: string;
  description: string;
  icon: string;
  theme: string;
}

// --- MOCK BACKEND DATA & UI MAPPERS ---
// Define these OUTSIDE the component so they aren't recreated on every render
const coursesData: Course[] = [
  { id: 'web-dev', title: 'Web Development', description: 'React, Node, CSS', icon: 'Code', theme: 'blue' },
  { id: 'data-sci', title: 'Data Science', description: 'Python, AI, ML', icon: 'Database', theme: 'emerald' },
  { id: 'design', title: 'UI/UX Design', description: 'Figma, Prototyping', icon: 'Palette', theme: 'purple' }
];

// Translates backend string names into React Icon components
const ICON_MAP: Record<string, React.ElementType> = {
  Code: Code,
  Database: Database,
  Palette: Palette,
};

// Translates backend theme strings into Tailwind classes
const THEME_MAP: Record<string, string> = {
  blue: 'bg-blue-100 text-blue-600',
  emerald: 'bg-emerald-100 text-emerald-600',
  purple: 'bg-purple-100 text-purple-600',
};

// --- NAVBAR COMPONENT ---
const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [scrolled, setScrolled] = useState<boolean>(false);

  // Add shadow and glass effect on scroll
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`bg-white/80 fixed top-0 w-full z-50 transition-all duration-300 ${
      scrolled ? 'bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm py-2' : 'bg-transparent py-4'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ">
        <div className="flex justify-between items-center transition-all duration-300">
          
          {/* Logo */}
          <a href="/" className="flex-shrink-0 flex items-center gap-2 cursor-pointer group">
            <div className="bg-gradient-to-br from-indigo-600 to-violet-600 p-2.5 rounded-xl group-hover:shadow-lg group-hover:shadow-indigo-200 transition-all duration-300">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-2xl text-slate-900 tracking-tight">E-<span className="text-indigo-600">Shamic</span></span>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            <div className="relative group px-3 py-2">
              <button className="flex items-center gap-1.5 text-slate-600 hover:text-indigo-600 font-medium transition-colors">
                Courses <ChevronDown className="h-4 w-4 transition-transform group-hover:-rotate-180 duration-300" />
              </button>
              
              {/* Dropdown Menu - Now scalable using coursesData */}
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-64 bg-white/90 backdrop-blur-xl border border-slate-100 shadow-xl rounded-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                <div className="p-3 flex flex-col gap-1">
                  {coursesData.map((course) => {
                    const Icon = ICON_MAP[course.icon] || BookOpen;
                    const themeClasses = THEME_MAP[course.theme] || 'bg-slate-100 text-slate-600';
                    
                    return (
                      <a key={course.id} href={`/courses/${course.id}`} className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 rounded-xl transition-colors">
                        <div className={`p-2 rounded-lg ${themeClasses}`}>
                          <Icon size={16} />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-semibold">{course.title}</span>
                          <span className="text-xs text-slate-500">{course.description}</span>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
            <a href="/pricing" className="px-4 py-2 text-slate-600 hover:text-indigo-600 font-medium transition-colors rounded-lg hover:bg-slate-50">Pricing</a>
            <a href="/about" className="px-4 py-2 text-slate-600 hover:text-indigo-600 font-medium transition-colors rounded-lg hover:bg-slate-50">About Us</a>
          </div>

          {/* Search Bar (Desktop) */}
          <div className="hidden lg:flex items-center flex-1 max-w-sm mx-8">
            <div className="relative w-full group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
              </div>
              <input 
                type="text" 
                placeholder="Search for courses..." 
                className="block w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-full text-sm bg-slate-50/50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
          </div>

          {/* Auth Buttons (Desktop) */}
          <div className="hidden md:flex items-center space-x-3">
            <a href="/Login" className="text-slate-600 hover:text-slate-900 font-medium transition-colors px-4 py-2.5 rounded-full hover:bg-slate-100">
              Log in
            </a>
            <a href="/Signup" className="bg-slate-900 hover:bg-indigo-600 text-white px-6 py-2.5 rounded-full font-medium transition-all duration-300 shadow-md hover:shadow-indigo-200 hover:-translate-y-0.5">
              Sign up
            </a>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden items-center">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-slate-500 hover:text-slate-900 p-2 focus:outline-none bg-slate-100 rounded-full"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <div className={`md:hidden absolute top-full left-0 w-full bg-white/95 backdrop-blur-xl border-t border-slate-100 shadow-2xl transition-all duration-300 overflow-hidden ${isMobileMenuOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="px-4 py-6 space-y-2">
          <div className="mb-6 relative">
            <Search className="h-5 w-5 text-slate-400 absolute left-4 top-3" />
            <input 
              type="text" 
              placeholder="Search courses..." 
              className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          
          {/* Scalable Mobile Courses */}
          <div className="space-y-1 pb-2 border-b border-slate-100">
            <span className="block px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Courses</span>
            {coursesData.map(course => (
              <a 
                key={course.id} 
                href={`/courses/${course.id}`} 
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2 rounded-xl text-base font-semibold text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
              >
                <span className={`w-2 h-2 rounded-full ${THEME_MAP[course.theme]?.split(' ')[0] || 'bg-slate-100'}`}></span>
                {course.title}
              </a>
            ))}
          </div>

          <a href="/pricing" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 rounded-xl text-base font-semibold text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">Pricing</a>
          <a href="/about" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 rounded-xl text-base font-semibold text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">About Us</a>
          
          <div className="pt-6 mt-4 border-t border-slate-100 flex flex-col gap-3">
            <a 
              href="/Login" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full flex items-center justify-center px-4 py-3.5 border border-slate-200 rounded-xl text-slate-700 font-semibold hover:bg-slate-50 transition-colors"
            >
              Log in
            </a>
            <a 
              href="/Signup" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full flex items-center justify-center px-4 py-3.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
            >
              Sign up free
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
};
export default Navbar;