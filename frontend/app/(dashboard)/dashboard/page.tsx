"use client";
import React, { useState, useEffect } from 'react';
import Link from "next/link";
import { 
  LayoutDashboard, BookOpen, Award, Compass, Clock, PlayCircle,
  Settings, LogOut, Bell, Menu, X, CheckCircle, Search,
  Loader2, AlertCircle, ChevronRight
} from 'lucide-react';

// Importing your actual Courses component for the Explore tab
import Courses from '../../(marketing)/courses/page'; 

// --- TypeScript Interfaces for your Backend Data ---
interface EnrolledCourse {
  id: number;
  course_id: number;
  title: string;
  instructor_name: string;
  thumbnail: string | null;
  progress: number; // 0 to 100
  total_lessons: number;
  completed_lessons: number;
  last_accessed: string;
}

interface StudentStats {
  courses_in_progress: number;
  courses_completed: number;
  certificates_earned: number;
  learning_hours: number;
}

interface StudentDashboardData {
  enrollments: EnrolledCourse[];
  stats: StudentStats;
}

export default function StudentDashboardPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // --- User Profile State (from JWT) ---
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('Student');

  // --- State for Backend Integration ---
  const [dashboardData, setDashboardData] = useState<StudentDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 1. Decode JWT and Fetch Data on Mount
  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        const token = localStorage.getItem('token'); 
        
        if (!token) {
          setError("No authentication token found. Please log in.");
          setIsLoading(false);
          return;
        }

        // Decode JWT to get user email and name
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          setUserEmail(payload.email || '');
          setUserName(payload.name || 'Student');
        } catch (e) {
          console.error("Could not parse JWT payload.");
        }

        // Fetch User Enrollments
        const response = await fetch('http://localhost:5001/api/enrollments', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          let errorDetail = `Status: ${response.status} ${response.statusText}`;
          try {
            const errorBody = await response.json();
            errorDetail = errorBody.message || errorBody.error || errorDetail;
          } catch (e) {}
          throw new Error(errorDetail);
        }

        const result = await response.json();
        
        const enrollmentsList: EnrolledCourse[] = result.data || result || [];
        
        const stats: StudentStats = {
          courses_in_progress: enrollmentsList.filter(c => c.progress > 0 && c.progress < 100).length,
          courses_completed: enrollmentsList.filter(c => c.progress === 100).length,
          certificates_earned: enrollmentsList.filter(c => c.progress === 100).length,
          learning_hours: 0 
        };

        setDashboardData({ enrollments: enrollmentsList, stats });

      } catch (err: any) {
        console.error('Backend fetch failed:', err);
        setError(err.message || "Failed to load dashboard data.");
      } finally {
        setIsLoading(false);
      }
    };

    initializeDashboard();
  }, []);

  const sidebarLinks = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'my-learning', label: 'My Learning', icon: BookOpen },
    { id: 'explore', label: 'Browse Courses', icon: Compass },
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const continueCourse = dashboardData?.enrollments
    ?.filter(c => Number(c.progress) < 100)
    ?.sort((a, b) => new Date(b.last_accessed || 0).getTime() - new Date(a.last_accessed || 0).getTime())[0];

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex text-slate-900">
      
      {/* --- SIDEBAR --- */}
      <aside className="hidden lg:flex w-64 bg-slate-900 text-slate-300 flex-col fixed h-full z-20">
        <div className="h-16 flex items-center gap-2 px-6 bg-slate-950 border-b border-slate-800">
          <div className="bg-indigo-500 p-1.5 rounded-lg shadow-sm">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-xl text-white tracking-tight">E-Shamic <span className="text-xs text-indigo-400 font-normal ml-1">Student</span></span>
        </div>

        <div className="flex-1 py-8 px-4 space-y-2">
          {sidebarLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => setActiveTab(link.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === link.id 
                  ? 'bg-indigo-600 text-white font-medium shadow-md shadow-indigo-900/20' 
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <link.icon className={`h-5 w-5 ${activeTab === link.id ? 'text-white' : 'text-slate-400'}`} />
              {link.label}
            </button>
          ))}
        </div>
      </aside>

      {/* --- MOBILE SIDEBAR --- */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
          <aside className="relative w-64 bg-slate-900 text-slate-300 h-full flex flex-col shadow-2xl">
            <div className="h-16 flex items-center justify-between px-6 bg-slate-950 border-b border-slate-800">
              <span className="font-bold text-xl text-white">E-Shamic</span>
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
              {sidebarLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => { setActiveTab(link.id); setIsMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    activeTab === link.id ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800'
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
        
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-lg">
              <Menu className="h-6 w-6" />
            </button>
            
            <div className="hidden sm:flex relative items-center">
              <Search className="h-4 w-4 absolute left-3 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search courses..." 
                className="pl-9 pr-4 py-2 bg-slate-100 border-transparent focus:bg-white focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 rounded-lg text-sm w-64 transition-all outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <button 
              onClick={() => setActiveTab('explore')}
              className="hidden md:flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-medium text-sm transition-colors"
            >
              <Compass className="h-4 w-4" /> Explore
            </button>
            
            <button className="relative p-2 text-slate-400 hover:text-indigo-600 transition-colors">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2 w-2 bg-indigo-500 rounded-full border border-white"></span>
            </button>

            <div className="flex items-center gap-3 pl-4 border-l border-slate-200 cursor-pointer">
              <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm ring-2 ring-slate-100 shadow-sm overflow-hidden">
                {userEmail ? userEmail.charAt(0).toUpperCase() : 'U'}
              </div>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-8 flex-1 overflow-y-auto">

          {isLoading ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 py-20">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mb-4" />
              <p>Loading your dashboard...</p>
            </div>
          ) : error ? (
            <div className="h-full flex items-center justify-center text-rose-500 text-center py-20">
              <div className="bg-rose-50 border border-rose-200 p-6 rounded-2xl max-w-md">
                <AlertCircle className="h-8 w-8 text-rose-600 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-rose-900 mb-1">Failed to load data</h3>
                <p className="text-sm text-rose-700">{error}</p>
              </div>
            </div>
          ) : activeTab === 'explore' ? (
            <div className="max-w-6xl mx-auto">
              <Courses />
            </div>
          ) : activeTab === 'dashboard' && dashboardData ? (
            <div className="max-w-6xl mx-auto space-y-8">
              
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Welcome back, {userName.split(' ')[0]}! 👋</h2>
                <p className="text-slate-500 mt-1">Ready to continue your learning journey?</p>
              </div>

              {/* Continue Learning Banner - Fixed Image Fitting */}
              {continueCourse ? (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row">
                  <div className="md:w-2/5 lg:w-1/3 relative aspect-video md:aspect-auto h-48 md:h-64">
                    <img 
                      src={continueCourse.thumbnail ? (continueCourse.thumbnail.startsWith('http') ? continueCourse.thumbnail : `http://localhost:5001${continueCourse.thumbnail}`) : 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80'} 
                      alt={continueCourse.title} 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-slate-900/20 flex items-center justify-center group cursor-pointer hover:bg-slate-900/40 transition-colors">
                       <PlayCircle className="h-16 w-16 text-white opacity-90 group-hover:scale-110 transition-transform" />
                    </div>
                  </div>
                  <div className="p-6 md:p-8 flex-1 flex flex-col justify-center">
                    <div className="text-xs font-bold tracking-wider text-indigo-600 uppercase mb-2">Continue Learning</div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2 line-clamp-1">{continueCourse.title}</h3>
                    <p className="text-slate-500 text-sm mb-6">{continueCourse.completed_lessons || 0} of {continueCourse.total_lessons || 1} lessons completed</p>
                    
                    <div className="mt-auto">
                      <div className="flex justify-between items-end mb-2">
                        <span className="text-sm font-bold text-slate-700">{continueCourse.progress || 0}% Complete</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2.5 mb-6 overflow-hidden">
                        <div className="bg-indigo-600 h-2.5 rounded-full transition-all duration-1000" style={{ width: `${continueCourse.progress || 0}%` }}></div>
                      </div>
                      <button className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg font-bold text-sm hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 w-full sm:w-auto">
                        Resume Course
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-indigo-600 rounded-2xl shadow-sm overflow-hidden p-8 text-white relative">
                  <div className="relative z-10">
                    <h3 className="text-2xl font-bold mb-2">Kickstart Your Learning!</h3>
                    <p className="text-indigo-100 mb-6 max-w-md">You don't have any courses in progress right now. Explore our catalog and find something new today.</p>
                    <button 
                      onClick={() => setActiveTab('explore')}
                      className="bg-white text-indigo-600 px-6 py-2.5 rounded-lg font-bold text-sm hover:bg-indigo-50 transition-colors shadow-sm w-full sm:w-auto"
                    >
                      Browse Courses
                    </button>
                  </div>
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-1/4 translate-x-1/4"></div>
                </div>
              )}

              {/* KPI Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                  <div className="flex items-center gap-4 mb-2">
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <p className="text-2xl font-extrabold text-slate-900">{dashboardData.stats.courses_in_progress}</p>
                  </div>
                  <h3 className="text-slate-500 text-sm font-medium">In Progress</h3>
                </div>

                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                  <div className="flex items-center gap-4 mb-2">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                      <CheckCircle className="h-5 w-5" />
                    </div>
                    <p className="text-2xl font-extrabold text-slate-900">{dashboardData.stats.courses_completed}</p>
                  </div>
                  <h3 className="text-slate-500 text-sm font-medium">Completed</h3>
                </div>

                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                  <div className="flex items-center gap-4 mb-2">
                    <div className="p-3 bg-amber-50 text-amber-500 rounded-xl">
                      <Award className="h-5 w-5" />
                    </div>
                    <p className="text-2xl font-extrabold text-slate-900">{dashboardData.stats.certificates_earned}</p>
                  </div>
                  <h3 className="text-slate-500 text-sm font-medium">Certificates</h3>
                </div>

                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                  <div className="flex items-center gap-4 mb-2">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                      <Clock className="h-5 w-5" />
                    </div>
                    <p className="text-2xl font-extrabold text-slate-900">{dashboardData.stats.learning_hours}h</p>
                  </div>
                  <h3 className="text-slate-500 text-sm font-medium">Learning Time</h3>
                </div>
              </div>

              {/* My Learning Grid - Fixed Image Fitting */}
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-slate-900">My Learning</h3>
                  <button onClick={() => setActiveTab('my-learning')} className="text-indigo-600 font-medium hover:text-indigo-700 text-sm flex items-center">
                    View All <ChevronRight className="h-4 w-4 ml-1" />
                  </button>
                </div>

                {dashboardData.enrollments.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {dashboardData.enrollments.map((course) => (
                      <div key={course.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group cursor-pointer flex flex-col">
                        <div className="relative aspect-video overflow-hidden bg-slate-100">
                          <img 
                            src={course.thumbnail ? (course.thumbnail.startsWith('http') ? course.thumbnail : `http://localhost:5001${course.thumbnail}`) : 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80'} 
                            alt={course.title} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                          />
                        </div>
                        
                        <div className="p-5 flex flex-col flex-1">
                          <h4 className="font-bold text-slate-900 line-clamp-2 mb-1 group-hover:text-indigo-600 transition-colors">{course.title}</h4>
                          <p className="text-xs text-slate-500 mb-4">{course.instructor_name || 'Instructor'}</p>
                          
                          <div className="mt-auto pt-4 border-t border-slate-50">
                            <div className="flex justify-between items-end mb-2">
                              <span className="text-xs font-bold text-slate-700">{course.progress || 0}%</span>
                              <span className="text-[10px] text-slate-400 font-medium">{course.completed_lessons || 0}/{course.total_lessons || 1}</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                              <div 
                                className={`h-1.5 rounded-full transition-all duration-1000 ${Number(course.progress) === 100 ? 'bg-emerald-500' : 'bg-indigo-600'}`} 
                                style={{ width: `${course.progress || 0}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 border-dashed rounded-2xl p-12 text-center text-slate-500">
                    <BookOpen className="h-12 w-12 mx-auto text-slate-300 mb-4" />
                    <p className="font-medium text-slate-700 mb-1">You haven't enrolled in any courses yet.</p>
                    <p className="text-sm mb-4">Discover new skills by exploring our catalog.</p>
                    <button 
                      onClick={() => setActiveTab('explore')}
                      className="text-indigo-600 font-bold hover:underline"
                    >
                      Browse Courses
                    </button>
                  </div>
                )}
              </div>

            </div>
          ) : (
             <div className="flex flex-col items-center justify-center h-full text-center py-20">
               <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6 text-slate-400">
                 {activeTab === 'my-learning' && <BookOpen className="h-10 w-10" />}
                 {activeTab === 'certificates' && <Award className="h-10 w-10" />}
                 {activeTab === 'settings' && <Settings className="h-10 w-10" />}
               </div>
               <h2 className="text-2xl font-bold text-slate-900 capitalize mb-2">{activeTab.replace('-', ' ')}</h2>
               <p className="text-slate-500 max-w-md">This section is currently under construction. Explore your dashboard to see your active courses.</p>
             </div>
          )}
        </div>
      </main>
    </div>
  );
}