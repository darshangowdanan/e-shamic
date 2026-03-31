"use client";
import React, { useState } from 'react';
import { 
  LayoutDashboard, BookOpen, BarChart3, DollarSign, MessageSquare, 
  Settings, LogOut, Bell, Search, Menu, X, Users, Filter, 
  Download, ChevronDown, MoreVertical, Mail, AlertCircle, CheckCircle, TrendingUp
} from 'lucide-react';

export default function StudentProgressDashboard() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState('All Courses');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock Instructor Sidebar Links
  const sidebarLinks = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'courses', label: 'Course Management', icon: BookOpen },
    { id: 'students', label: 'Student Progress', icon: Users }, // New Active Tab
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'earnings', label: 'Earnings', icon: DollarSign },
    { id: 'qa', label: 'Q&A / Messages', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Mock Student Data
  const studentData = [
    { 
      id: 1, 
      name: 'Alice Smith', 
      email: 'alice.s@example.com', 
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150',
      course: 'Complete Web Development Bootcamp', 
      progress: 85, 
      lastActive: '2 hours ago', 
      status: 'On Track',
      score: 92 
    },
    { 
      id: 2, 
      name: 'Bob Johnson', 
      email: 'bob.j@example.com', 
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150',
      course: 'Complete Web Development Bootcamp', 
      progress: 100, 
      lastActive: '1 day ago', 
      status: 'Completed',
      score: 98 
    },
    { 
      id: 3, 
      name: 'Charlie Davis', 
      email: 'charlie.d@example.com', 
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150',
      course: 'Advanced React Native Mastery', 
      progress: 12, 
      lastActive: '14 days ago', 
      status: 'At Risk',
      score: 45 
    },
    { 
      id: 4, 
      name: 'Diana Prince', 
      email: 'diana.p@example.com', 
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150',
      course: 'Advanced React Native Mastery', 
      progress: 45, 
      lastActive: '5 hours ago', 
      status: 'On Track',
      score: 88 
    },
    { 
      id: 5, 
      name: 'Evan Wright', 
      email: 'evan.w@example.com', 
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150',
      course: 'Complete Web Development Bootcamp', 
      progress: 32, 
      lastActive: '5 days ago', 
      status: 'Falling Behind',
      score: 65 
    },
    { 
      id: 6, 
      name: 'Fiona Gallagher', 
      email: 'fiona.g@example.com', 
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150',
      course: 'Next.js 14 Full-Stack Architecture', 
      progress: 5, 
      lastActive: 'Just now', 
      status: 'On Track',
      score: 100 
    },
  ];

  // Helper function to render status badges
  const getStatusBadge = (status) => {
    switch(status) {
      case 'Completed':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800"><CheckCircle className="h-3 w-3" /> {status}</span>;
      case 'On Track':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"><TrendingUp className="h-3 w-3" /> {status}</span>;
      case 'Falling Behind':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800"><AlertCircle className="h-3 w-3" /> {status}</span>;
      case 'At Risk':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-100 text-rose-800"><AlertCircle className="h-3 w-3" /> {status}</span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800">{status}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex text-slate-900">
      
      {/* --- DESKTOP SIDEBAR (Context) --- */}
      <aside className="hidden lg:flex w-64 bg-slate-900 text-slate-300 flex-col fixed h-full z-20">
        <div className="h-16 flex items-center gap-2 px-6 bg-slate-950 border-b border-slate-800">
          <div className="bg-indigo-500 p-1.5 rounded-lg shadow-sm">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-xl text-white tracking-tight">LearnIQ <span className="text-xs text-indigo-400 font-normal ml-1">Instructor</span></span>
        </div>

        <div className="flex-1 py-8 px-4 space-y-2">
          {sidebarLinks.map((link) => (
            <button
              key={link.id}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                link.id === 'students'
                  ? 'bg-indigo-600 text-white font-medium shadow-md shadow-indigo-900/20' 
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <link.icon className={`h-5 w-5 ${link.id === 'students' ? 'text-white' : 'text-slate-400'}`} />
              {link.label}
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-slate-800">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors mt-2">
            <LogOut className="h-5 w-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* --- MOBILE SIDEBAR --- */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
          <aside className="relative w-64 bg-slate-900 text-slate-300 h-full flex flex-col shadow-2xl">
            <div className="h-16 flex items-center justify-between px-6 bg-slate-950 border-b border-slate-800">
              <span className="font-bold text-xl text-white">LearnIQ</span>
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
              {sidebarLinks.map((link) => (
                <button
                  key={link.id}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    link.id === 'students' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800'
                  }`}
                >
                  <link.icon className="h-5 w-5" /> {link.label}
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* --- MAIN CONTENT AREA --- */}
      <main className="flex-1 lg:ml-64 flex flex-col min-h-screen overflow-x-hidden">
        
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-lg">
              <Menu className="h-6 w-6" />
            </button>
            <h1 className="text-xl font-bold hidden sm:block">Student Progress</h1>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <button className="relative p-2 text-slate-400 hover:text-indigo-600 transition-colors">
              <Bell className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-slate-200 cursor-pointer">
              <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150" alt="Profile" className="w-9 h-9 rounded-full object-cover ring-2 ring-slate-100" />
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-4 sm:p-8 flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-8">
            
            {/* Header & Export */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Performance Overview</h2>
                <p className="text-slate-500 text-sm mt-1">Track engagement, identify struggling students, and monitor completion rates.</p>
              </div>
              <button className="flex items-center gap-2 bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg font-medium text-sm hover:bg-slate-50 transition-colors shadow-sm">
                <Download className="h-4 w-4" /> Export CSV
              </button>
            </div>

            {/* KPI Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Users className="h-5 w-5" />
                  </div>
                  <h3 className="text-slate-600 font-medium">Total Active Students</h3>
                </div>
                <p className="text-3xl font-extrabold text-slate-900">85,402</p>
                <p className="text-sm text-emerald-600 flex items-center gap-1 mt-2 font-medium">
                  <TrendingUp className="h-3 w-3" /> +12% from last month
                </p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <BarChart3 className="h-5 w-5" />
                  </div>
                  <h3 className="text-slate-600 font-medium">Avg. Completion Rate</h3>
                </div>
                <p className="text-3xl font-extrabold text-slate-900">42%</p>
                <p className="text-sm text-slate-500 mt-2">Across all published courses</p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <h3 className="text-slate-600 font-medium">Certificates Issued</h3>
                </div>
                <p className="text-3xl font-extrabold text-slate-900">12,845</p>
                <p className="text-sm text-slate-500 mt-2">Students who fully completed</p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-2 h-full bg-rose-500"></div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
                    <AlertCircle className="h-5 w-5" />
                  </div>
                  <h3 className="text-slate-600 font-medium">Students "At Risk"</h3>
                </div>
                <p className="text-3xl font-extrabold text-slate-900">342</p>
                <p className="text-sm text-rose-600 mt-2 font-medium cursor-pointer hover:underline">
                  View these students →
                </p>
              </div>
            </div>

            {/* Data Table Section */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
              
              {/* Toolbar / Filters */}
              <div className="p-4 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
                <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                  {/* Search */}
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Search students..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 transition-all outline-none"
                    />
                  </div>
                  {/* Course Filter */}
                  <div className="relative w-full sm:w-64">
                    <select 
                      value={selectedCourse}
                      onChange={(e) => setSelectedCourse(e.target.value)}
                      className="w-full pl-4 pr-10 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 transition-all outline-none appearance-none cursor-pointer text-slate-700"
                    >
                      <option>All Courses</option>
                      <option>Complete Web Development Bootcamp</option>
                      <option>Advanced React Native Mastery</option>
                      <option>Next.js 14 Full-Stack Architecture</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                <button className="flex items-center justify-center gap-2 bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors w-full sm:w-auto">
                  <Filter className="h-4 w-4" /> More Filters
                </button>
              </div>

              {/* Responsive Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 text-xs uppercase tracking-wider">
                      <th className="p-4 sm:p-6 font-bold">Student</th>
                      <th className="p-4 sm:p-6 font-bold">Course Enrolled</th>
                      <th className="p-4 sm:p-6 font-bold">Progress</th>
                      <th className="p-4 sm:p-6 font-bold">Status</th>
                      <th className="p-4 sm:p-6 font-bold">Avg. Quiz Score</th>
                      <th className="p-4 sm:p-6 font-bold text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {studentData.map((student) => (
                      <tr key={student.id} className="hover:bg-slate-50/80 transition-colors group">
                        
                        {/* Name & Avatar */}
                        <td className="p-4 sm:p-6">
                          <div className="flex items-center gap-3">
                            <img src={student.avatar} alt={student.name} className="w-10 h-10 rounded-full object-cover border border-slate-200" />
                            <div>
                              <p className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors cursor-pointer">{student.name}</p>
                              <p className="text-xs text-slate-500">{student.email}</p>
                            </div>
                          </div>
                        </td>

                        {/* Course Name */}
                        <td className="p-4 sm:p-6">
                          <p className="font-medium text-slate-700 line-clamp-1">{student.course}</p>
                          <p className="text-xs text-slate-500 mt-1">Last active: {student.lastActive}</p>
                        </td>

                        {/* Progress Bar */}
                        <td className="p-4 sm:p-6 min-w-[150px]">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-bold text-slate-900">{student.progress}%</span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${
                                student.progress === 100 ? 'bg-emerald-500' : 
                                student.progress > 20 ? 'bg-indigo-600' : 'bg-amber-500'
                              }`} 
                              style={{ width: `${student.progress}%` }}
                            ></div>
                          </div>
                        </td>

                        {/* Status Badge */}
                        <td className="p-4 sm:p-6">
                          {getStatusBadge(student.status)}
                        </td>

                        {/* Quiz Score */}
                        <td className="p-4 sm:p-6">
                          <span className={`font-bold ${
                            student.score >= 90 ? 'text-emerald-600' : 
                            student.score >= 70 ? 'text-slate-900' : 'text-rose-600'
                          }`}>
                            {student.score}%
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="p-4 sm:p-6 text-center">
                          <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button className="p-2 text-slate-400 hover:text-indigo-600 bg-white hover:bg-indigo-50 border border-transparent hover:border-indigo-100 rounded-lg transition-all" title="Send Message">
                              <Mail className="h-4 w-4" />
                            </button>
                            <button className="p-2 text-slate-400 hover:text-slate-700 bg-white hover:bg-slate-100 border border-transparent hover:border-slate-200 rounded-lg transition-all" title="View Details">
                              <MoreVertical className="h-4 w-4" />
                            </button>
                          </div>
                        </td>

                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Placeholder */}
              <div className="p-4 border-t border-slate-200 bg-white flex items-center justify-between text-sm text-slate-500">
                <span>Showing 1 to 6 of 85,402 students</span>
                <div className="flex gap-1">
                  <button className="px-3 py-1 border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-50" disabled>Prev</button>
                  <button className="px-3 py-1 bg-indigo-600 text-white rounded">1</button>
                  <button className="px-3 py-1 border border-slate-200 rounded hover:bg-slate-50">2</button>
                  <button className="px-3 py-1 border border-slate-200 rounded hover:bg-slate-50">3</button>
                  <span className="px-2 py-1">...</span>
                  <button className="px-3 py-1 border border-slate-200 rounded hover:bg-slate-50">Next</button>
                </div>
              </div>

            </div>
          </div>
        </div>
      </main>
    </div>
  );
}