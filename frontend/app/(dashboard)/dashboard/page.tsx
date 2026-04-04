"use client";
import React, { useState, useEffect } from 'react';
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  LayoutDashboard, BookOpen, Award, Compass, Clock, PlayCircle,
  Settings, Bell, Menu, X, CheckCircle, Search,
  Loader2, AlertCircle, ChevronRight
} from 'lucide-react';

import Courses from '../../(marketing)/courses/page';

// --- TypeScript Interfaces ---
interface EnrolledCourse {
  id: number;
  course_id: number;
  title: string;
  instructor_name: string;
  thumbnail: string | null;
  progress: number;
  total_lessons: number;
  completed_lessons: number;
  last_accessed: string;
}

interface Certificate {
  id: number;
  course_id: number;
  course_title: string;
  thumbnail: string | null;
  issued_at: string;
  pdf_url?: string;
}

interface StudentStats {
  courses_in_progress: number;
  courses_completed: number;
  certificates_earned: number;
  learning_hours: number;
}

interface StudentDashboardData {
  enrollments: EnrolledCourse[];
  certificates: Certificate[];
  stats: StudentStats;
}

export default function StudentDashboardPage() {
  const router = useRouter();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab]               = useState('dashboard');
  const [userEmail, setUserEmail]               = useState('');
  const [userName, setUserName]                 = useState('Student');
  const [dashboardData, setDashboardData]       = useState<StudentDashboardData | null>(null);
  const [isLoading, setIsLoading]               = useState(true);
  const [error, setError]                       = useState<string | null>(null);

  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        const token = localStorage.getItem('token');

        if (!token) {
          setError("Please log in first to access your dashboard.");
          setIsLoading(false);
          return;
        }

        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          setUserEmail(payload.email || '');
          setUserName(payload.name || 'Student');
        } catch {
          console.error("Could not parse JWT payload.");
        }

        const [enrollmentsRes, certsRes] = await Promise.all([
          fetch('http://localhost:5001/api/enrollments', {
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
          }),
          fetch('http://localhost:5001/api/certificates/user', {
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
          }).catch(() => null)
        ]);

        if (!enrollmentsRes.ok) {
          if (enrollmentsRes.status === 401 || enrollmentsRes.status === 403) {
            throw new Error("Please log in first to access your dashboard.");
          }
          throw new Error("Failed to load dashboard data.");
        }

        const enrollResult = await enrollmentsRes.json();
        const enrollmentsList: EnrolledCourse[] = enrollResult.data || enrollResult || [];

        let certificatesList: Certificate[] = [];
        if (certsRes && certsRes.ok) {
          const certResult = await certsRes.json();
          certificatesList = certResult.data || [];
        }

        const stats: StudentStats = {
          courses_in_progress: enrollmentsList.filter(c => c.progress > 0 && c.progress < 100).length,
          courses_completed:   enrollmentsList.filter(c => c.progress === 100).length,
          certificates_earned: certificatesList.length,
          learning_hours: 0,
        };

        setDashboardData({ enrollments: enrollmentsList, certificates: certificatesList, stats });

      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Failed to load dashboard data.";
        console.error('Backend fetch failed:', message);
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    initializeDashboard();
  }, []);

  const sidebarLinks = [
    { id: 'dashboard',    label: 'Dashboard',      icon: LayoutDashboard },
    { id: 'my-learning',  label: 'My Learning',    icon: BookOpen        },
    { id: 'explore',      label: 'Browse Courses', icon: Compass         },
    { id: 'certificates', label: 'Certificates',   icon: Award           },
    { id: 'settings',     label: 'Settings',       icon: Settings        },
  ];

  const continueCourse = dashboardData?.enrollments
    ?.filter(c => Number(c.progress) < 100)
    ?.sort((a, b) => new Date(b.last_accessed || 0).getTime() - new Date(a.last_accessed || 0).getTime())[0];

  const thumbnailSrc = (thumb: string | null) =>
    thumb
      ? thumb.startsWith('http') ? thumb : `http://localhost:5001${thumb}`
      : 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80';

  // const statCards = [
  //   { label: 'In Progress',   value: dashboardData?.stats.courses_in_progress ?? 0,  Icon: BookOpen,     iconBg: 'bg-violet-500/10',  iconColor: 'text-violet-400', onClick: () => setActiveTab('my-learning')  },
  //   { label: 'Completed',     value: dashboardData?.stats.courses_completed ?? 0,    Icon: CheckCircle,  iconBg: 'bg-emerald-500/10', iconColor: 'text-emerald-400', onClick: () => setActiveTab('my-learning') },
  //   { label: 'Certificates',  value: dashboardData?.stats.certificates_earned ?? 0,  Icon: Award,        iconBg: 'bg-amber-500/10',   iconColor: 'text-amber-400', onClick: () => setActiveTab('certificates')  },
  //   { label: 'Learning Time', value: `${dashboardData?.stats.learning_hours ?? 0}h`, Icon: Clock,        iconBg: 'bg-sky-500/10',     iconColor: 'text-sky-400' },
  // ];

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex">

      {/* Ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-40 left-1/4 w-[600px] h-[500px] bg-violet-600/8 rounded-full blur-[140px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[300px] bg-violet-800/6 rounded-full blur-[100px]" />
      </div>

      {/* ── SIDEBAR ── */}
      <aside className="hidden lg:flex w-64 bg-neutral-900 border-r border-white/10 flex-col fixed h-full z-20">
        <div className="h-16 flex items-center gap-2.5 px-6 border-b border-white/10">
          <div className="w-8 h-8 bg-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/30 flex-shrink-0">
            <BookOpen className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-lg text-white tracking-tight">
            E-<span className="text-violet-400">Shamic</span>
            <span className="text-xs text-slate-500 font-normal ml-1.5">Student</span>
          </span>
        </div>

        <nav className="flex-1 py-6 px-3 space-y-1">
          {sidebarLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => setActiveTab(link.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === link.id
                  ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/20'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <link.icon className="h-4 w-4 flex-shrink-0" />
              {link.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-xs font-bold flex-shrink-0 shadow-lg shadow-violet-500/20">
              {userEmail ? userEmail.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{userName}</p>
              <p className="text-xs text-slate-500 truncate">{userEmail}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── MOBILE SIDEBAR ── */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
          <aside className="relative w-64 bg-neutral-900 border-r border-white/10 h-full flex flex-col shadow-2xl">
            <div className="h-16 flex items-center justify-between px-6 border-b border-white/10">
              <span className="font-bold text-lg text-white tracking-tight">
                E-<span className="text-violet-400">Shramic</span>
              </span>
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
              {sidebarLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => { setActiveTab(link.id); setIsMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    activeTab === link.id
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <link.icon className="h-4 w-4 flex-shrink-0" />
                  {link.label}
                </button>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* ── MAIN ── */}
      <main className="flex-1 lg:ml-64 flex flex-col min-h-screen overflow-x-hidden relative z-10">
        <header className="h-16 bg-neutral-900/80 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-4 sm:px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex relative items-center group">
              <Search className="h-3.5 w-3.5 absolute left-3.5 text-slate-500 group-focus-within:text-violet-400 transition-colors pointer-events-none" />
              <input
                type="text"
                placeholder="Search courses..."
                className="pl-9 pr-4 py-2 bg-white/5 border border-white/10 focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/10 rounded-xl text-sm text-white placeholder-slate-500 w-56 transition-all outline-none"
              />
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={() => setActiveTab('explore')}
              className="hidden md:flex items-center gap-2 text-slate-400 hover:text-violet-400 font-medium text-sm transition-colors"
            >
              <Compass className="h-4 w-4" /> Explore
            </button>
            <button className="relative p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-violet-500 rounded-full" />
            </button>
            <div className="pl-3 border-l border-white/10">
              <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-xs font-bold shadow-lg shadow-violet-500/20 cursor-pointer">
                {userEmail ? userEmail.charAt(0).toUpperCase() : 'U'}
              </div>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-8 flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-32 text-slate-500">
              <Loader2 className="h-8 w-8 animate-spin text-violet-500 mb-4" />
              <p className="text-sm">Loading your dashboard...</p>
            </div>
          ) : error ? (
            <div className="h-full flex items-center justify-center py-32">
              <div className="bg-neutral-900 border border-white/10 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
                <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="h-8 w-8 text-rose-500" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Authentication Required</h3>
                <p className="text-sm text-slate-400 mb-6">{error}</p>
                <Link href="/Login" className="inline-flex items-center justify-center w-full bg-violet-600 hover:bg-violet-500 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-violet-500/20">
                  Go to Login
                </Link>
              </div>
            </div>
          ) : activeTab === 'explore' ? (
            <div className="max-w-6xl mx-auto">
              <Courses />
            </div>
          ) : activeTab === 'dashboard' && dashboardData ? (
            <div className="max-w-6xl mx-auto space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">
                  Welcome back, {userName.split(' ')[0]}! 👋
                </h2>
                <p className="text-slate-400 mt-1 text-sm">Ready to continue your learning journey?</p>
              </div>

              {continueCourse ? (
                <div className="bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden flex flex-col md:flex-row hover:border-white/20 transition-all duration-200">
                  <div className="md:w-2/5 lg:w-1/3 relative aspect-video md:aspect-auto h-48 md:h-64 flex-shrink-0">
                    <img src={thumbnailSrc(continueCourse.thumbnail)} alt={continueCourse.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center group cursor-pointer hover:bg-black/50 transition-colors">
                      <PlayCircle className="h-14 w-14 text-white opacity-90 group-hover:scale-110 transition-transform duration-200" />
                    </div>
                  </div>
                  <div className="p-6 md:p-8 flex-1 flex flex-col justify-center">
                    <p className="text-xs font-bold tracking-widest text-violet-400 uppercase mb-2">Continue Learning</p>
                    <h3 className="text-xl font-bold text-white mb-2 line-clamp-1">{continueCourse.title}</h3>
                    <p className="text-slate-400 text-sm mb-6">
                      {continueCourse.completed_lessons || 0} of {continueCourse.total_lessons || 1} lessons completed
                    </p>
                    <div className="mt-auto">
                      <div className="flex justify-between items-end mb-2">
                        <span className="text-sm font-bold text-white">{continueCourse.progress || 0}% Complete</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2 mb-6 overflow-hidden">
                        <div className="bg-violet-500 h-2 rounded-full transition-all duration-1000" style={{ width: `${continueCourse.progress || 0}%` }} />
                      </div>
                      <button 
                        onClick={() => router.push(`/dashboard/learn/${continueCourse.id}`)}
                        className="bg-violet-600 hover:bg-violet-500 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 hover:shadow-lg hover:shadow-violet-500/30 hover:-translate-y-px w-full sm:w-auto"
                      >
                        Resume Course
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-neutral-900 border border-violet-500/20 rounded-2xl p-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/10 rounded-full blur-3xl -translate-y-1/4 translate-x-1/4 pointer-events-none" />
                  <div className="relative z-10">
                    <h3 className="text-2xl font-bold text-white mb-2">Kickstart Your Learning!</h3>
                    <p className="text-slate-400 mb-6 max-w-md text-sm leading-relaxed">
                      You don&apos;t have any courses in progress right now. Explore our catalog and find something new today.
                    </p>
                    <button
                      onClick={() => setActiveTab('explore')}
                      className="bg-violet-600 hover:bg-violet-500 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 hover:shadow-lg hover:shadow-violet-500/30 w-full sm:w-auto"
                    >
                      Browse Courses
                    </button>
                  </div>
                </div>
              )}

              {/* <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((card) => (
                  <div
                    key={card.label}
                    onClick={card.onClick}
                    className={`bg-neutral-900 border border-white/10 rounded-2xl p-5 sm:p-6 transition-all duration-200 ${
                      card.onClick ? 'cursor-pointer hover:border-white/30 hover:bg-white/[0.02]' : 'hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`p-2.5 rounded-xl ${card.iconBg}`}>
                        <card.Icon className={`h-4 w-4 ${card.iconColor}`} />
                      </div>
                      <p className="text-2xl font-bold text-white">{card.value}</p>
                    </div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">{card.label}</p>
                  </div>
                ))}
              </div> */}

              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-base font-bold text-white">Recent Learning</h3>
                  <button
                    onClick={() => setActiveTab('my-learning')}
                    className="text-violet-400 hover:text-violet-300 font-medium text-sm flex items-center gap-1 transition-colors"
                  >
                    View All <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {dashboardData.enrollments.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {dashboardData.enrollments.slice(0, 3).map((course) => (
                      <div
                        key={course.id}
                        className="bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden hover:border-white/20 hover:shadow-xl hover:shadow-black/30 transition-all duration-200 group cursor-pointer flex flex-col"
                      >
                        <div className="relative aspect-video overflow-hidden bg-neutral-800">
                          <img src={thumbnailSrc(course.thumbnail)} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        </div>
                        <div className="p-5 flex flex-col flex-1">
                          <h4 className="font-semibold text-white line-clamp-2 mb-1 group-hover:text-violet-400 transition-colors text-sm">{course.title}</h4>
                          <p className="text-xs text-slate-500 mb-4">{course.instructor_name || 'Instructor'}</p>
                          <div className="mt-auto pt-4 border-t border-white/[0.06]">
                            {/* <div className="flex justify-between items-end mb-2">
                              <span className="text-xs font-bold text-white">{course.progress || 0}%</span>
                              <span className="text-[10px] text-slate-500 font-medium">
                                {course.completed_lessons || 0}/{course.total_lessons || 1} lessons
                              </span>
                            </div> */}
                            {/* <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                              <div
                                className={`h-1.5 rounded-full transition-all duration-1000 ${Number(course.progress) === 100 ? 'bg-emerald-500' : 'bg-violet-500'}`}
                                style={{ width: `${course.progress || 0}%` }}
                              />
                            </div> */}
                            <div className="mt-3">
                              <button 
                                className="w-full bg-violet-600/10 hover:bg-violet-600 text-violet-400 hover:text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200" 
                                onClick={() => router.push(`/dashboard/learn/${course.id}`)}
                              >
                                Continue Learning
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-neutral-900 border border-dashed border-white/10 rounded-2xl p-12 text-center">
                    <BookOpen className="h-10 w-10 mx-auto text-slate-600 mb-4" />
                    <p className="font-semibold text-white mb-1">No courses enrolled yet</p>
                    <p className="text-sm text-slate-500 mb-5">Discover new skills by exploring our catalog.</p>
                    <button
                      onClick={() => setActiveTab('explore')}
                      className="text-violet-400 hover:text-violet-300 font-semibold text-sm transition-colors"
                    >
                      Browse Courses →
                    </button>
                  </div>
                )}
              </div>
            </div>

          // ✅ NEW: MY LEARNING TAB (Shows ALL courses)
          ) : activeTab === 'my-learning' && dashboardData ? (
            <div className="max-w-6xl mx-auto space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white">My Learning</h2>
                <p className="text-sm text-slate-400 mt-1">Continue your enrolled courses and track your progress.</p>
              </div>

              {dashboardData.enrollments.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {dashboardData.enrollments.map((course) => (
                    <div
                      key={course.id}
                      className="bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden hover:border-white/20 hover:shadow-xl hover:shadow-black/30 transition-all duration-200 group cursor-pointer flex flex-col"
                    >
                      <div className="relative aspect-video overflow-hidden bg-neutral-800">
                        <img src={thumbnailSrc(course.thumbnail)} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      </div>
                      <div className="p-5 flex flex-col flex-1">
                        <h4 className="font-semibold text-white line-clamp-2 mb-1 group-hover:text-violet-400 transition-colors text-sm">{course.title}</h4>
                        <p className="text-xs text-slate-500 mb-4">{course.instructor_name || 'Instructor'}</p>
                        <div className="mt-auto pt-4 border-t border-white/[0.06]">
                          {/* <div className="flex justify-between items-end mb-2">
                            <span className="text-xs font-bold text-white">{course.progress || 0}%</span>
                            <span className="text-[10px] text-slate-500 font-medium">
                              {course.completed_lessons || 0}/{course.total_lessons || 1} lessons
                            </span>
                          </div>
                          <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-1.5 rounded-full transition-all duration-1000 ${Number(course.progress) === 100 ? 'bg-emerald-500' : 'bg-violet-500'}`}
                              style={{ width: `${course.progress || 0}%` }}
                            />
                          </div> */}
                          <div className="mt-3">
                            <button 
                              className="w-full bg-violet-600/10 hover:bg-violet-600 text-violet-400 hover:text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200" 
                              onClick={() => router.push(`/dashboard/learn/${course.id}`)}
                            >
                              Continue Learning
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-neutral-900 border border-dashed border-white/10 rounded-2xl p-12 text-center">
                  <BookOpen className="h-10 w-10 mx-auto text-slate-600 mb-4" />
                  <p className="font-semibold text-white mb-1">No courses enrolled yet</p>
                  <p className="text-sm text-slate-500 mb-5">Discover new skills by exploring our catalog.</p>
                  <button
                    onClick={() => setActiveTab('explore')}
                    className="text-violet-400 hover:text-violet-300 font-semibold text-sm transition-colors"
                  >
                    Browse Courses →
                  </button>
                </div>
              )}
            </div>

          // ✅ CERTIFICATES TAB
          ) : activeTab === 'certificates' && dashboardData ? (
            <div className="max-w-6xl mx-auto space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white">My Certificates</h2>
                <p className="text-sm text-slate-400 mt-1">View and download certificates for completed courses.</p>
              </div>

              {dashboardData.certificates.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {dashboardData.certificates.map((cert) => (
                    <div key={cert.id} className="bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden hover:border-amber-500/30 transition-all duration-300 group flex flex-col relative">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
                      <div className="p-6 flex flex-col flex-1 relative z-10">
                        <div className="w-12 h-12 bg-amber-500/10 text-amber-400 rounded-xl flex items-center justify-center mb-5 border border-amber-500/20">
                          <Award className="h-6 w-6" />
                        </div>
                        <h3 className="font-bold text-white text-lg leading-snug mb-2 group-hover:text-amber-400 transition-colors">
                          {cert.course_title}
                        </h3>
                        <p className="text-xs text-slate-400 mb-6">
                          Issued on: {new Date(cert.issued_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </p>
                        
                        <div className="mt-auto flex items-center gap-3">
                          <button
                            onClick={() => router.push(`/dashboard/certificate/${cert.course_id}`)}
                            className="flex-1 bg-white/5 hover:bg-amber-500/10 border border-white/10 hover:border-amber-500/30 text-white hover:text-amber-400 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 text-center"
                          >
                            View Certificate
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-neutral-900 border border-dashed border-white/10 rounded-2xl p-16 text-center mt-6">
                  <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-5 border border-white/10">
                    <Award className="h-10 w-10 text-slate-600" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">No Certificates Yet</h3>
                  <p className="text-slate-400 text-sm max-w-md mx-auto mb-6">
                    Complete all lessons in a course to earn your official certificate of completion.
                  </p>
                  <button
                    onClick={() => setActiveTab('my-learning')}
                    className="bg-violet-600 hover:bg-violet-500 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-lg shadow-violet-500/20"
                  >
                    Resume Learning
                  </button>
                </div>
              )}
            </div>

          ) : (
            <div className="flex flex-col items-center justify-center text-center py-32">
              <div className="w-20 h-20 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mb-6 text-slate-500">
                <Settings  className="h-9 w-9" />
              </div>
              <h2 className="text-xl font-bold text-white capitalize mb-2">
                {activeTab.replace('-', ' ')}
              </h2>
              <p className="text-slate-500 max-w-md text-sm leading-relaxed">
                This section is currently under construction. Explore your dashboard to see your active courses.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}