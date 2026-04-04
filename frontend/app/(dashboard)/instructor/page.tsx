"use client";
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, BookOpen, BarChart3, MessageSquare, 
  Settings, LogOut, Bell, Search, Menu, X, Plus, Users, Star, 
  TrendingUp, Edit3, MoreVertical, Loader2, AlertCircle, IndianRupee, Trash2, ArrowUpRight, CheckCircle2
} from 'lucide-react';

// --- TypeScript Interfaces ---
interface Course {
  id: number;
  title: string;
  thumbnail: string | null;
  price: number;
  students: number;
  revenue: number;
  rating: number;
}

// ✅ Added Analytics Interface
interface AnalyticsData {
  monthlyEnrollments: { month: number; count: string | number }[];
  monthlyRevenue: { month: number; revenue: string | number }[];
  recentSales: { course: string; amount: number; time: string }[];
}

interface DashboardStats {
  total_courses: number;
  total_students: number;
  total_revenue: number;
}

interface DashboardData {
  courses: Course[];
  stats: DashboardStats;
  analytics?: AnalyticsData; // ✅ Added to dashboard data
}

// --- Mock Data Fallback ---
const mockDashboardData: DashboardData = {
  stats: {
    total_courses: 5,
    total_students: 85402,
    total_revenue: 845000,
  },
  analytics: {
    monthlyEnrollments: [],
    monthlyRevenue: [],
    recentSales: []
  },
  courses: [
    {
      id: 1,
      title: 'The Complete 2024 Web Development Bootcamp',
      price: 1999,
      students: 45200,
      rating: 4.9,
      revenue: 90354800,
      thumbnail: '/wallpaper.jpg',
    },
    {
      id: 2,
      title: 'Advanced React Native Mastery',
      price: 2499,
      students: 12400,
      rating: 4.7,
      revenue: 30987600,
      thumbnail: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&q=80&w=150&h=100',
    },
    {
      id: 3,
      title: 'Next.js 14 Full-Stack Architecture',
      price: 1499,
      students: 0,
      rating: 0,
      revenue: 0,
      thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=150&h=100',
    },
  ],
};

export default function InstructorDashboardPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab]               = useState('dashboard');
  const [dashboardData, setDashboardData]       = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading]               = useState(true);
  const [error, setError]                       = useState<string | null>(null);
  const [usingMockData, setUsingMockData]       = useState(false);
  const [backendErrorMsg, setBackendErrorMsg]   = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5001/api/courses/instructor', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          let errorDetail = `Status: ${response.status} ${response.statusText}`;
          try {
            const errorBody = await response.json();
            errorDetail = errorBody.message || errorBody.error || errorDetail;
          } catch { /* ignore parse error */ }
          throw new Error(errorDetail);
        }

        const result = await response.json();
        setDashboardData(result.data);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        console.warn('Backend fetch failed, falling back to mock data.', message);
        setBackendErrorMsg(message);
        setDashboardData(mockDashboardData);
        setUsingMockData(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

  const formatNumber = (num: number) =>
    new Intl.NumberFormat('en-IN').format(num);

  const calculateAverageRating = () => {
    if (!dashboardData?.courses?.length) return '0.0';
    const total = dashboardData.courses.reduce((acc, c) => acc + Number(c.rating), 0);
    return (total / dashboardData.courses.length).toFixed(1);
  };

  // Helper to resolve image paths (points /uploads to backend)
  const getThumbnailUrl = (url: string | null) => {
    if (!url) return 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=150&h=100';
    if (url.startsWith('/uploads')) return `http://localhost:5001${url}`;
    return url;
  };

  // ✅ Handle Delete Course
  const handleDeleteCourse = async (courseId: number) => {
    // 1. Confirm deletion with the user
    if (!window.confirm("Are you sure you want to permanently delete this course? This cannot be undone.")) return;

    try {
      const token = localStorage.getItem('token');
      // 2. Call the backend DELETE endpoint
      const response = await fetch(`http://localhost:5001/api/courses/${courseId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        throw new Error('Failed to delete course');
      }

      // 3. If successful, update the UI by removing the course from state immediately
      if (dashboardData) {
        setDashboardData({
          ...dashboardData,
          courses: dashboardData.courses.filter(c => c.id !== courseId),
          stats: {
            ...dashboardData.stats,
            total_courses: Math.max(0, dashboardData.stats.total_courses - 1)
          }
        });
      }
    } catch (err) {
      console.error("Error deleting course:", err);
      alert("Failed to delete course. Did you add the DELETE route to your backend?");
    }
  };

  // ✅ Helper to map data to 12 months for the charts
  const mapDataToMonths = (data: { month: number; [key: string]: any }[] | undefined, key: string) => {
    const months = Array(12).fill(0);
    if (!data || !Array.isArray(data)) return months;
    
    data.forEach(item => {
      const monthIdx = Math.floor(Number(item.month)) - 1;
      if (monthIdx >= 0 && monthIdx < 12) {
        months[monthIdx] = Number(item[key]) || 0;
      }
    });
    return months;
  };

  const instructorData = {
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@gmail.com',
    stats: {
      totalRevenue:   dashboardData ? formatCurrency(dashboardData.stats.total_revenue) : '₹0',
      revenueGrowth:  '+14.5%',
      totalStudents:  dashboardData ? formatNumber(dashboardData.stats.total_students) : '0',
      studentsGrowth: '+820 this month',
      averageRating:  calculateAverageRating(),
      ratingCount:    '12.5k',
      activeCourses:  dashboardData ? dashboardData.stats.total_courses : 0,
    },
  };

  const recentQuestions = [
    {
      id: 1,
      student: 'Michael T.',
      course: 'Web Development Bootcamp',
      question: 'I am getting an error when connecting to MongoDB in section 12. Can someone help?',
      time: '2 hours ago',
      isUnread: true,
    },
    {
      id: 2,
      student: 'Emma W.',
      course: 'Advanced React Native',
      question: 'Does this course cover the new Expo router architecture?',
      time: '5 hours ago',
      isUnread: false,
    },
  ];

  const sidebarLinks = [
    { id: 'dashboard', label: 'Dashboard',        icon: LayoutDashboard },
    { id: 'courses',   label: 'Course Management', icon: BookOpen        },
    { id: 'analytics', label: 'Analytics',         icon: BarChart3       },
    { id: 'earnings',  label: 'Earnings',          icon: IndianRupee     },
    { id: 'qa',        label: 'Q&A / Messages',     icon: MessageSquare   },
    { id: 'settings',  label: 'Settings',          icon: Settings        },
  ];

  const statCards = [
    {
      label: 'Total Revenue',
      value: instructorData.stats.totalRevenue,
      badge: instructorData.stats.revenueGrowth,
      badgeStyle: 'bg-emerald-500/10 text-emerald-400',
      iconBg: 'bg-emerald-500/10',
      iconColor: 'text-emerald-400',
      Icon: IndianRupee,
      showTrend: true,
    },
    {
      label: 'Total Students',
      value: instructorData.stats.totalStudents,
      badge: instructorData.stats.studentsGrowth,
      badgeStyle: 'bg-white/5 text-slate-400',
      iconBg: 'bg-sky-500/10',
      iconColor: 'text-sky-400',
      Icon: Users,
      showTrend: false,
    },
    {
      label: 'Instructor Rating',
      value: instructorData.stats.averageRating,
      badge: `${instructorData.stats.ratingCount} reviews`,
      badgeStyle: 'bg-white/5 text-slate-400',
      iconBg: 'bg-amber-500/10',
      iconColor: 'text-amber-400',
      Icon: Star,
      showTrend: false,
    },
    {
      label: 'Active Courses',
      value: instructorData.stats.activeCourses,
      badge: null,
      badgeStyle: '',
      iconBg: 'bg-violet-500/10',
      iconColor: 'text-violet-400',
      Icon: BookOpen,
      showTrend: false,
    },
  ];

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex">

      {/* Ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-40 left-1/4 w-[600px] h-[500px] bg-violet-600/8 rounded-full blur-[140px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[300px] bg-violet-800/6 rounded-full blur-[100px]" />
      </div>

      {/* ── SIDEBAR ── */}
      <aside className="hidden lg:flex w-64 bg-neutral-900 border-r border-white/10 flex-col fixed h-full z-20">

        {/* Logo */}
        <div className="h-16 flex items-center gap-2.5 px-6 border-b border-white/10">
          <div className="w-8 h-8 bg-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/30 flex-shrink-0">
            <BookOpen className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-lg text-white tracking-tight">
            E-<span className="text-violet-400">Shamic</span>
            <span className="text-xs text-slate-500 font-normal ml-1.5">Instructor</span>
          </span>
        </div>

        {/* Nav links */}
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
              {link.id === 'qa' && (
                <span className="ml-auto bg-rose-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">3</span>
              )}
            </button>
          ))}
        </nav>

        {/* Profile footer */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-violet-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
              {instructorData.email.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{instructorData.name}</p>
              <p className="text-xs text-slate-500 truncate">{instructorData.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── MOBILE SIDEBAR ── */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <aside className="relative w-64 bg-neutral-900 border-r border-white/10 h-full flex flex-col shadow-2xl">
            <div className="h-16 flex items-center justify-between px-6 border-b border-white/10">
              <span className="font-bold text-lg text-white tracking-tight">
                E-<span className="text-violet-400">Shamic</span>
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
                  {link.id === 'qa' && (
                    <span className="ml-auto bg-rose-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">3</span>
                  )}
                </button>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* ── MAIN ── */}
      <main className="flex-1 lg:ml-64 flex flex-col min-h-screen overflow-x-hidden relative z-10">

        {/* Top Header */}
        <header className="h-16 bg-neutral-900/80 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-4 sm:px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base font-bold hidden sm:block text-white">Instructor Dashboard</h1>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <a
              href="/instructor/create"
              className="hidden md:flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 hover:shadow-lg hover:shadow-violet-500/30"
            >
              <Plus className="h-4 w-4" /> New Course
            </a>

            <button className="relative p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-rose-500 rounded-full" />
            </button>

            <div className="flex items-center gap-2.5 pl-3 border-l border-white/10 cursor-pointer">
              <div className="w-8 h-8 rounded-full bg-violet-600 text-white flex items-center justify-center font-bold text-xs shadow-lg shadow-violet-500/20">
                {instructorData.email.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-4 sm:p-8 flex-1 overflow-y-auto">

          {/* Mock data warning */}
          {usingMockData && (
            <div className="mb-6 bg-amber-500/10 border border-amber-500/20 text-amber-400 px-4 py-3 rounded-xl flex flex-col sm:flex-row items-start sm:items-center gap-3 max-w-6xl mx-auto">
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5 sm:mt-0" />
              <div className="text-sm flex-1">
                <strong>Running in Preview Mode.</strong> Displaying mock data — backend request failed.
                {backendErrorMsg && (
                  <div className="mt-1 font-mono text-xs bg-amber-500/5 border border-amber-500/20 p-2 rounded text-amber-300">
                    Backend Error: {backendErrorMsg}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Loading */}
          {isLoading ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 py-32">
              <Loader2 className="h-8 w-8 animate-spin text-violet-500 mb-4" />
              <p className="text-sm">Loading your dashboard...</p>
            </div>

          ) : error ? (
            <div className="h-full flex items-center justify-center text-rose-400 text-center py-32">
              <div>
                <h3 className="text-lg font-bold">Failed to load dashboard</h3>
                <p className="text-sm opacity-70 mt-1">{error}</p>
              </div>
            </div>

          ) : activeTab === 'dashboard' ? (
            <div className="max-w-6xl mx-auto space-y-8">

              {/* Mobile header + CTA */}
              <div className="flex md:hidden justify-between items-center">
                <h2 className="text-lg font-bold text-white">Overview</h2>
                <a
                  href="/instructor/create"
                  className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                >
                  <Plus className="h-4 w-4" /> Create
                </a>
              </div>

              {/* KPI Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((card) => (
                  <div
                    key={card.label}
                    className="bg-neutral-900 border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-all duration-200"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className={`p-2.5 rounded-xl ${card.iconBg}`}>
                        <card.Icon className={`h-5 w-5 ${card.iconColor}`} />
                      </div>
                      {card.badge && (
                        <span className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg ${card.badgeStyle}`}>
                          {card.showTrend && <TrendingUp className="h-3 w-3" />}
                          {card.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">{card.label}</p>
                    <p className="text-2xl font-bold text-white">{card.value}</p>
                  </div>
                ))}
              </div>

              {/* Split: Courses + Q&A */}
              <div className="grid lg:grid-cols-3 gap-8">

                {/* Courses Table */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-white">Your Courses</h3>
                    <button onClick={() => setActiveTab('courses')} className="text-violet-400 hover:text-violet-300 text-sm font-medium transition-colors">View All</button>
                  </div>

                  <div className="bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden">
                    {/* Table Header */}
                    <div className="hidden sm:grid grid-cols-12 gap-4 px-4 py-3 border-b border-white/10 text-xs font-semibold text-slate-500 uppercase tracking-widest">
                      <div className="col-span-5">Course</div>
                      <div className="col-span-2 text-center">Status</div>
                      <div className="col-span-2 text-right">Students</div>
                      <div className="col-span-2 text-right">Revenue</div>
                      <div className="col-span-1 text-center">·</div>
                    </div>

                    <div className="divide-y divide-white/[0.06]">
                      {dashboardData?.courses?.length ? (
                        dashboardData.courses.slice(0, 3).map((course) => (
                          <div key={course.id} className="grid sm:grid-cols-12 gap-4 p-4 items-center hover:bg-white/[0.02] transition-colors">

                            {/* Course info */}
                            <div className="sm:col-span-5 flex items-center gap-4">
                              {/* 16:9 Aspect Video Container */}
                              <div className="relative w-16 sm:w-24 aspect-video flex-shrink-0">
                                <img
                                  src={getThumbnailUrl(course.thumbnail)}
                                  alt={course.title}
                                  className="absolute inset-0 w-full h-full object-cover rounded-lg border border-white/10 transition-all duration-300"
                                />
                              </div>
                              
                              <div className="min-w-0">
                                <h4 className="font-semibold text-white text-sm line-clamp-1">{course.title}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-xs text-slate-500">{formatCurrency(course.price)}</span>
                                  {course.rating > 0 && (
                                    <>
                                      <span className="w-1 h-1 bg-slate-600 rounded-full" />
                                      <span className="flex items-center gap-0.5 text-xs text-amber-400 font-medium">
                                        <Star className="h-3 w-3 fill-current" />
                                        {Number(course.rating).toFixed(1)}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Mobile stats */}
                            <div className="sm:hidden grid grid-cols-2 gap-1.5 mt-2 text-sm border-t border-white/10 pt-3">
                              <span className="text-slate-500">Status</span>
                              {/* Always shows Published now */}
                              <span className="font-medium text-right text-white">Published</span>
                              <span className="text-slate-500">Students</span>
                              <span className="font-medium text-right text-white">{formatNumber(course.students)}</span>
                              <span className="text-slate-500">Revenue</span>
                              <span className="font-medium text-right text-emerald-400">{formatCurrency(course.revenue)}</span>
                            </div>

                            {/* Desktop stats */}
                            <div className="hidden sm:flex col-span-2 justify-center">
                              {/* Always shows Published styling now */}
                              <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/10 text-emerald-400">
                                Published
                              </span>
                            </div>
                            <div className="hidden sm:block col-span-2 text-right text-sm text-slate-300">
                              {formatNumber(course.students)}
                            </div>
                            <div className="hidden sm:block col-span-2 text-right text-sm font-semibold text-emerald-400">
                              {formatCurrency(course.revenue)}
                            </div>
                            <div className="hidden sm:flex col-span-1 justify-center">
                              <button className="p-1.5 text-slate-500 hover:text-violet-400 hover:bg-violet-500/10 rounded-lg transition-all">
                                <MoreVertical className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-10 text-center text-slate-500 text-sm">
                          You haven&apos;t created any courses yet.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Q&A + Resource Card */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-white">Recent Q&A</h3>
                    <button className="text-violet-400 hover:text-violet-300 text-sm font-medium transition-colors">See All</button>
                  </div>

                  <div className="bg-neutral-900 border border-white/10 rounded-2xl p-4 space-y-4">
                    {recentQuestions.map((q) => (
                      <div key={q.id} className="border-b border-white/[0.06] last:border-0 pb-4 last:pb-0">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center text-xs font-bold flex-shrink-0">
                              {q.student.split(' ').map((n) => n[0]).join('')}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-white leading-none">{q.student}</p>
                              <p className="text-xs text-slate-500 mt-0.5">{q.time}</p>
                            </div>
                          </div>
                          {q.isUnread && <span className="w-2 h-2 bg-rose-500 rounded-full mt-1 flex-shrink-0" />}
                        </div>
                        <p className="text-xs text-violet-400 font-medium mb-1 line-clamp-1">{q.course}</p>
                        <p className="text-sm text-slate-400 line-clamp-2">{q.question}</p>
                        <div className="mt-3">
                          <button className="text-xs font-semibold px-3 py-1.5 bg-violet-500/10 text-violet-400 rounded-lg hover:bg-violet-500/20 transition-colors">
                            Reply
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Resource card */}
                  <div className="relative bg-neutral-900 border border-violet-500/20 rounded-2xl p-6 overflow-hidden">
                    <div className="absolute top-0 right-0 w-40 h-40 bg-violet-600/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
                    <div className="relative z-10">
                      <div className="w-9 h-9 bg-violet-500/10 rounded-xl flex items-center justify-center mb-4">
                        <BookOpen className="h-5 w-5 text-violet-400" />
                      </div>
                      <h4 className="font-bold text-white mb-2">Creator Resources</h4>
                      <p className="text-slate-400 text-sm mb-5 leading-relaxed">
                        Learn how to improve audio quality and increase course engagement.
                      </p>
                      <button className="w-full py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-violet-500/30">
                        View Guide
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          ) : activeTab === 'courses' ? (
            // --- COURSE MANAGEMENT TAB ---
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
                <div>
                  <h2 className="text-xl font-bold text-white">Course Management</h2>
                  <p className="text-sm text-slate-400 mt-1">Manage, edit, and update your published and draft courses.</p>
                </div>
                <a
                  href="/instructor/create"
                  className="flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-violet-500/20 hover:-translate-y-px"
                >
                  <Plus className="h-4 w-4" /> Create New Course
                </a>
              </div>

              <div className="bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden">
                <div className="divide-y divide-white/[0.06]">
                  {dashboardData?.courses?.length ? (
                    dashboardData.courses.map((course) => (
                      <div key={course.id} className="p-4 sm:p-6 flex flex-col lg:flex-row items-start lg:items-center gap-4 sm:gap-6 hover:bg-white/[0.02] transition-colors">
                        
                        {/* Course Thumbnail */}
                        <div className="relative w-full lg:w-40 aspect-video flex-shrink-0">
                          <img
                            src={getThumbnailUrl(course.thumbnail)}
                            alt={course.title}
                            className="absolute inset-0 w-full h-full object-cover rounded-lg border border-white/10"
                          />
                          <div className="absolute top-2 left-2 bg-neutral-900/80 backdrop-blur text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider border border-white/10">
                            Published
                          </div>
                        </div>

                        {/* Course Details */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">{course.title}</h3>
                          
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-400">
                            <span className="flex items-center gap-1.5">
                              <Users className="h-4 w-4 text-slate-500" />
                              <span className="text-white font-medium">{formatNumber(course.students)}</span> Students
                            </span>
                            <span className="hidden sm:block text-white/20">•</span>
                            <span className="flex items-center gap-1.5">
                              <IndianRupee className="h-4 w-4 text-slate-500" />
                              <span className="text-white font-medium">{formatCurrency(course.price)}</span>
                            </span>
                            <span className="hidden sm:block text-white/20">•</span>
                            <span className="flex items-center gap-1.5">
                              <Star className="h-4 w-4 text-amber-400 fill-current" />
                              <span className="text-white font-medium">{Number(course.rating).toFixed(1)}</span>
                            </span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="w-full lg:w-auto flex items-center gap-3 mt-2 lg:mt-0 pt-4 lg:pt-0 border-t border-white/10 lg:border-0">
                          <a
                            href={`/instructor/edit/${course.id}`}
                            className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-semibold text-white transition-colors"
                          >
                            <Edit3 className="h-4 w-4" /> Edit Course
                          </a>
                          <button 
                            onClick={() => handleDeleteCourse(course.id)}
                            className="p-2.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 rounded-xl transition-all"
                            title="Delete Course"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>

                      </div>
                    ))
                  ) : (
                    <div className="p-12 flex flex-col items-center justify-center text-center">
                      <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mb-4">
                        <BookOpen className="h-8 w-8 text-slate-500" />
                      </div>
                      <h3 className="text-lg font-bold text-white mb-1">No courses found</h3>
                      <p className="text-slate-400 text-sm max-w-sm mb-6">You haven't created any courses yet. Start building your curriculum today!</p>
                      <a
                        href="/instructor/create"
                        className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white px-5 py-2.5 rounded-xl text-sm font-semibold border border-white/10 transition-all"
                      >
                        <Plus className="h-4 w-4" /> Create Your First Course
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>

          // ✅ NEW: ANALYTICS TAB
          ) : activeTab === 'analytics' ? (
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="mb-2">
                <h2 className="text-xl font-bold text-white">Course Analytics</h2>
                <p className="text-sm text-slate-400 mt-1">Track student engagement and course performance.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Enrollment Trends Chart */}
                <div className="bg-neutral-900 border border-white/10 rounded-2xl p-6 lg:col-span-2 flex flex-col">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Enrollment Trends (This Year)</h3>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-sm bg-violet-500"></span>
                      <span className="text-xs text-slate-400">New Students</span>
                    </div>
                  </div>
                  
                  <div className="flex-1 flex items-end gap-2 h-64 mt-auto border-b border-white/5 pb-2 relative">
                    {/* Y-Axis lines */}
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                      <div className="border-t border-white/5 w-full"></div>
                      <div className="border-t border-white/5 w-full"></div>
                      <div className="border-t border-white/5 w-full"></div>
                      <div className="border-t border-white/5 w-full"></div>
                    </div>

                    {mapDataToMonths(dashboardData?.analytics?.monthlyEnrollments, 'count').map((count, i) => {
                      const max = Math.max(...mapDataToMonths(dashboardData?.analytics?.monthlyEnrollments, 'count'), 1);
                      const height = max === 0 ? 0 : (count / max) * 100;
                      return (
                        <div key={i} className="flex-1 flex flex-col items-center group relative z-10 h-full justify-end">
                          <div className="absolute -top-10 bg-neutral-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-20">
                            {count} Students
                          </div>
                          <div 
                            className="w-full max-w-[40px] bg-violet-500/20 rounded-t-md group-hover:bg-violet-500 transition-colors duration-300" 
                            style={{ height: `${height || 2}%` }}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between mt-3 text-xs text-slate-500 px-1">
                    {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map(month => (
                      <span key={month} className="flex-1 text-center">{month}</span>
                    ))}
                  </div>
                </div>

                {/* Secondary Stats */}
                <div className="space-y-6">
                  <div className="bg-neutral-900 border border-white/10 rounded-2xl p-6">
                    <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center mb-4">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Avg. Completion Rate</h3>
                    <p className="text-3xl font-bold text-white mb-2">68.4%</p>
                  </div>

                  <div className="bg-neutral-900 border border-white/10 rounded-2xl p-6">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-4">
                      <Star className="h-5 w-5" />
                    </div>
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Course Satisfaction</h3>
                    <p className="text-3xl font-bold text-white mb-2">{instructorData.stats.averageRating}/5</p>
                  </div>
                </div>
              </div>
            </div>

          // ✅ NEW: EARNINGS TAB (Withdraw button removed)
          ) : activeTab === 'earnings' ? (
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="mb-2">
                <h2 className="text-xl font-bold text-white">Revenue & Earnings</h2>
                <p className="text-sm text-slate-400 mt-1">Review your income and financial history.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Financial Summary Card */}
                <div className="bg-neutral-900 border border-white/10 rounded-2xl p-8 lg:col-span-3 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div>
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-2">Lifetime Earnings</h3>
                    <p className="text-4xl sm:text-5xl font-bold text-emerald-400">{instructorData.stats.totalRevenue}</p>
                  </div>
                </div>

                {/* Revenue Chart */}
                <div className="bg-neutral-900 border border-white/10 rounded-2xl p-6 lg:col-span-2">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-8">Monthly Revenue (INR)</h3>
                  <div className="flex items-end gap-3 h-56 border-b border-white/5 pb-2 relative">
                    {/* Y-Axis lines */}
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                      <div className="border-t border-white/5 w-full"></div>
                      <div className="border-t border-white/5 w-full"></div>
                      <div className="border-t border-white/5 w-full"></div>
                      <div className="border-t border-white/5 w-full"></div>
                    </div>

                    {mapDataToMonths(dashboardData?.analytics?.monthlyRevenue, 'revenue').map((rev, i) => {
                      const max = Math.max(...mapDataToMonths(dashboardData?.analytics?.monthlyRevenue, 'revenue'), 1);
                      const height = max === 0 ? 0 : (rev / max) * 100;
                      return (
                        <div key={i} className="flex-1 flex flex-col items-center group relative h-full justify-end z-10">
                          <div className="absolute -top-8 bg-neutral-800 text-emerald-400 font-medium text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            {formatCurrency(rev)}
                          </div>
                          <div 
                            className="w-full max-w-[40px] bg-emerald-500/20 rounded-t-md group-hover:bg-emerald-500 transition-colors duration-300" 
                            style={{ height: `${height || 2}%` }}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between mt-3 text-xs text-slate-500 px-2">
                    {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map(month => (
                      <span key={month}>{month}</span>
                    ))}
                  </div>
                </div>

                {/* Recent Transactions */}
                <div className="bg-neutral-900 border border-white/10 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Recent Sales</h3>
                  </div>
                  <div className="space-y-4">
                    {dashboardData?.analytics?.recentSales?.map((sale, i) => (
                      <div key={i} className="flex items-center justify-between pb-4 border-b border-white/5 last:border-0 last:pb-0">
                        <div className="min-w-0 pr-4">
                          <p className="text-sm font-semibold text-white truncate">{sale.course}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{new Date(sale.time).toLocaleDateString()}</p>
                        </div>
                        <div className="text-sm font-bold text-emerald-400 whitespace-nowrap">
                          +{formatCurrency(sale.amount)}
                        </div>
                      </div>
                    ))}
                    {(!dashboardData?.analytics?.recentSales || dashboardData.analytics.recentSales.length === 0) && (
                      <p className="text-center text-slate-500 text-xs py-10">No recent sales</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

          ) : (
            // Empty state for remaining tabs (Q&A, Settings)
            <div className="flex flex-col items-center justify-center h-full text-center py-32">
              <div className="w-20 h-20 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mb-6 text-slate-500">
                {activeTab === 'qa'       && <MessageSquare className="h-9 w-9" />}
                {activeTab === 'settings' && <Settings      className="h-9 w-9" />}
              </div>
              <h2 className="text-xl font-bold text-white capitalize mb-2">
                {activeTab.replace('-', ' ')}
              </h2>
              <p className="text-slate-500 max-w-md text-sm leading-relaxed">
                This section is currently under construction. Future updates will add more functionality here!
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}