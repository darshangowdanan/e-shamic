'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Play, Star, Users, Clock, BookOpen, Shield, Zap, Globe, ArrowRight, CheckCircle2, X } from 'lucide-react';

export default function LandingPage() {
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  // Mock data for featured courses
  const featuredCourses = [
    {
      id: 1,
      title: 'Complete Web Development Bootcamp',
      instructor: 'Sarah Jenkins',
      rating: 4.9,
      students: '12.5k',
      duration: '45h 30m',
      price: '₹89.99',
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
      price: '₹79.99',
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
      price: '₹99.99',
      category: 'Data Science',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=600&h=400',
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      
      {/* --- VIDEO MODAL --- */}
      {isVideoOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/90 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-5xl aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/20 animate-in zoom-in-95 duration-300">
            {/* Close Button */}
            <button 
              onClick={() => setIsVideoOpen(false)} 
              className="absolute top-4 right-4 z-20 p-2.5 bg-black/40 hover:bg-black/70 rounded-full text-white backdrop-blur-md transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
            
            {/* Video Placeholder Content */}
            <div className="relative w-full h-full flex items-center justify-center group cursor-pointer">
              <img 
                src="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=1200&h=675" 
                alt="Video frame" 
                className="w-full h-full object-cover opacity-70 group-hover:opacity-60 transition-opacity duration-500" 
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-24 h-24 bg-indigo-600 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(79,70,229,0.5)] group-hover:scale-110 transition-transform duration-300">
                  <Play className="h-10 w-10 text-white fill-white ml-2" />
                </div>
              </div>
              <div className="absolute bottom-6 left-6 right-6">
                 <div className="h-1 w-full bg-white/30 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 w-1/3 rounded-full"></div>
                 </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. HERO SECTION */}
      <section className="relative pt-20 pb-32 lg:pt-32 lg:pb-40 overflow-hidden bg-indigo-100">
        {/* Decorative background gradients */}
        <div className="absolute top-0 left-1/2 w-full -translate-x-1/2 h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[70%] rounded-full bg-indigo-100/50 blur-[100px]"></div>
          <div className="absolute top-[10%] right-[-10%] w-[40%] h-[60%] rounded-full bg-blue-100/50 blur-[100px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-8 text-slate-900 leading-[1.1]">
              Master the skills of <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-cyan-500">tomorrow </span>, today.
            </h1>
            
            <p className="text-xl md:text-2xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              Join millions of learners worldwide. Access highly-rated courses taught by industry experts and advance your career.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link 
                href="/Login" 
                className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white rounded-full font-bold text-lg hover:bg-indigo-700 hover:scale-105 transition-all duration-300 shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 group"
              >
                Start Learning Free <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button 
                onClick={() => setIsVideoOpen(true)}
                className="w-full sm:w-auto px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-full font-bold text-lg hover:bg-slate-50 hover:border-slate-300 hover:shadow-md transition-all duration-300 flex items-center justify-center gap-2"
              >
                <Play className="h-5 w-5 text-indigo-600 fill-indigo-100" /> Watch Demo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STATS SECTION */}
      <section className="bg-slate-900 py-12 relative overflow-hidden">
        {/* Subtle texture/gradient for dark section */}
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/20 to-transparent"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-slate-800/50">
            <div className="p-4">
              <div className="text-3xl md:text-5xl font-extrabold text-white mb-2">15K+</div>
              <div className="text-indigo-300 font-medium">Video Courses</div>
            </div>
            <div className="p-4">
              <div className="text-3xl md:text-5xl font-extrabold text-white mb-2">2M+</div>
              <div className="text-indigo-300 font-medium">Active Students</div>
            </div>
            <div className="p-4">
              <div className="text-3xl md:text-5xl font-extrabold text-white mb-2">500+</div>
              <div className="text-indigo-300 font-medium">Expert Instructors</div>
            </div>
            <div className="p-4">
              <div className="text-3xl md:text-5xl font-extrabold text-white mb-2">4.8</div>
              <div className="text-indigo-300 font-medium flex items-center justify-center gap-1">
                Average Rating <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURES SECTION */}
      <section className="py-24 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold mb-4 text-slate-50">Why learn with E-Sharmic?</h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">We provide the best learning experience with features designed to help you succeed.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
            <div className="bg-slate-50 p-8 rounded-3xl hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 hover:-translate-y-2 transition-all duration-300 border border-slate-100">
              <div className="h-16 w-16 bg-white shadow-sm border border-slate-100 text-indigo-600 rounded-2xl flex items-center justify-center mb-6">
                <Globe className="h-8 w-8" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-slate-900">Learn Anywhere</h3>
              <p className="text-slate-600 leading-relaxed">Switch seamlessly between your computer, tablet, or mobile device. Your progress is always perfectly synced.</p>
            </div>
            
            <div className="bg-slate-50 p-8 rounded-3xl hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 hover:-translate-y-2 transition-all duration-300 border border-slate-100">
              <div className="h-16 w-16 bg-white shadow-sm border border-slate-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
                <Shield className="h-8 w-8" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-slate-900">Expert Instructors</h3>
              <p className="text-slate-600 leading-relaxed">Learn directly from industry experts who are passionate about teaching and bring real-world experience.</p>
            </div>
            
            <div className="bg-slate-50 p-8 rounded-3xl hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 hover:-translate-y-2 transition-all duration-300 border border-slate-100">
              <div className="h-16 w-16 bg-white shadow-sm border border-slate-100 text-emerald-600 rounded-2xl flex items-center justify-center mb-6">
                <Zap className="h-8 w-8" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-slate-900">Lifetime Access</h3>
              <p className="text-slate-600 leading-relaxed">Pay once and get lifetime access to the course content, including all future updates and additions.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED COURSES SECTION */}
      <section className="py-24 bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-extrabold mb-4 text-slate-900">Featured Courses</h2>
              <p className="text-lg text-slate-500">Explore our most popular courses hand-picked for you.</p>
            </div>
            <Link 
              href="/Login" 
              className="text-indigo-600 font-bold hover:text-indigo-700 flex items-center gap-2 group bg-indigo-50 px-5 py-2.5 rounded-full transition-colors"
            >
              Browse all courses <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredCourses.map((course) => (
              <Link href={`/Login`}  className="block group">
                <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
                  {/* Course Image */}
                  <div className="relative h-56 overflow-hidden bg-slate-200">
                    <img src={course.image} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold text-slate-900 shadow-sm">
                      {course.category}
                    </div>
                  </div>
                  
                  {/* Course Content */}
                  <div className="p-6 flex flex-col flex-grow">
                    <div className="flex items-center gap-1.5 text-amber-500 mb-3 bg-amber-50 w-max px-2 py-1 rounded-md">
                      <Star className="h-4 w-4 fill-current" />
                      <span className="font-bold text-sm text-slate-900">{course.rating}</span>
                      <span className="text-amber-600/70 text-sm">({course.students})</span>
                    </div>
                    
                    <h3 className="font-bold text-xl mb-2 line-clamp-2 text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight">
                      {course.title}
                    </h3>
                    <p className="text-slate-500 text-sm mb-5 flex-grow font-medium">By {course.instructor}</p>
                    
                    <div className="flex items-center gap-4 text-sm text-slate-500 mb-6 font-medium">
                      <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md"><Clock className="h-4 w-4 text-slate-400" /> {course.duration}</div>
                      <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md"><BookOpen className="h-4 w-4 text-slate-400" /> 42 Lessons</div>
                    </div>
                    
                    <div className="pt-5 border-t border-slate-100 flex items-center justify-between mt-auto">
                      <span className="font-extrabold text-2xl text-slate-900">{course.price}</span>
                      <span className="text-indigo-600 font-bold text-sm opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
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

      {/* 5. CALL TO ACTION (CTA) */}
      <section className="py-24 relative overflow-hidden bg-slate-900">
        <div className="absolute inset-0 bg-indigo-600 -z-20"></div>
        {/* Decorative background for CTA */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-500 rounded-full blur-[120px] opacity-60 -z-10 translate-x-1/3 -translate-y-1/4"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500 rounded-full blur-[100px] opacity-40 -z-10 -translate-x-1/3 translate-y-1/4"></div>
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white relative z-10">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight leading-tight">
            Ready to start your journey?
          </h2>
          <p className="text-xl text-indigo-100 mb-10 max-w-2xl mx-auto leading-relaxed font-medium">
            Join thousands of learners and start building your future today. Get access to our entire catalog of top-tier courses.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link 
              href="/Login" 
              className="px-8 py-4 bg-white text-indigo-600 rounded-full font-bold text-lg hover:bg-slate-50 hover:scale-105 transition-all duration-300 shadow-xl shadow-indigo-900/20"
            >
              Get Started for Free
            </Link>
            <Link 
              href="/pricing" 
              className="px-8 py-4 bg-indigo-700/50 text-white border border-indigo-400/50 rounded-full font-bold text-lg hover:bg-indigo-700 transition-colors backdrop-blur-sm"
            >
              View Pricing Plans
            </Link>
          </div>
          
          <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-4 text-sm text-indigo-200 font-medium">
            <span className="flex items-center gap-2 bg-indigo-900/30 px-4 py-2 rounded-full backdrop-blur-sm"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> No credit card required</span>
            <span className="flex items-center gap-2 bg-indigo-900/30 px-4 py-2 rounded-full backdrop-blur-sm"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> 14-day money-back guarantee</span>
          </div>
        </div>
      </section>

    </div>
  );
}