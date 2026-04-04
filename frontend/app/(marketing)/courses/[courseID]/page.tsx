"use client";
import React, { useState, useEffect } from 'react';
import { PlayCircle, Check, Clock, BookOpen, Award, Monitor, Star, ChevronDown, ChevronUp, Globe, Users, Share, Heart, Loader2, AlertCircle } from 'lucide-react';

const defaultMockData = {
  breadcrumbs: ['Development', 'Web Development'],
  title: 'Loading Course...',
  subtitle: 'Please wait while we fetch the course details.',
  rating: 4.9,
  reviewsCount: '12,543',
  studentsCount: '85,402',
  language: 'English',
  captions: 'English [Auto], Spanish [Auto]',
  price: 0,
  previewImage: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=600&h=400',
  stats: { sections: 32, lectures: 142, totalLength: '45h 30m' },
  whatYouWillLearn: [
    'Build 16 web development projects for your portfolio',
    'Learn the latest technologies, including Javascript, React, Node and even Web3.',
    'After the course you will be able to build ANY website you want.',
    'Build fully-fledged websites and web apps for your startup or business.',
    'Master frontend development with React',
    'Master backend development with Node',
  ],
  requirements: [
    "No programming experience needed - I'll teach you everything you need to know",
    'A computer with access to the internet',
    'No paid software required',
  ],
  instructor: {
    name: 'Sarah Jenkins',
    title: 'Developer and Lead Instructor',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150',
    rating: 4.9,
    reviews: '150,000+',
    students: '500,000+',
    courses: 5,
    bio: "I'm Sarah, I'm a developer with a passion for teaching. I've helped hundreds of thousands of students learn to code and change their lives.",
  },
  curriculum: [
    {
      title: 'Introduction to Web Development',
      lectures: 4,
      duration: '45 mins',
      items: [
        { title: 'Welcome to the course!', duration: '05:20', isPreview: true },
        { title: 'How the internet works', duration: '12:45', isPreview: true },
        { title: 'Setting up your development environment', duration: '15:30', isPreview: false },
        { title: 'Command Line basics', duration: '11:05', isPreview: false },
      ],
    },
    {
      title: 'HTML5 Foundations',
      lectures: 6,
      duration: '2 hours 15 mins',
      items: [
        { title: 'Introduction to HTML', duration: '10:00', isPreview: false },
        { title: 'Document Structure & Meta tags', duration: '18:20', isPreview: false },
        { title: 'Text formatting and Semantic HTML', duration: '25:10', isPreview: false },
      ],
    },
  ],
};

export default function CourseDetailsPage() {
  const [activeSection, setActiveSection] = useState<number | null>(0);
  const [courseData, setCourseData]       = useState(defaultMockData);
  const [actualCourseId, setActualCourseId] = useState<string | number>(1);
  const [isLoading, setIsLoading]         = useState(true);
  const [isEnrolling, setIsEnrolling]     = useState(false);
  const [error, setError]                 = useState<string | null>(null);

  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        const pathParts = window.location.pathname.split('/');
        const idFromUrl = pathParts[pathParts.length - 1];
        const idToFetch = !isNaN(Number(idFromUrl)) ? Number(idFromUrl) : 1;
        setActualCourseId(idToFetch);

        const response = await fetch(`http://localhost:5001/api/courses/${idToFetch}`);
        if (!response.ok) throw new Error('Failed to fetch course details');

        const result = await response.json();
        const dbCourse = result.data;

        setCourseData(prev => ({
          ...prev,
          title: dbCourse.title || prev.title,
          subtitle: dbCourse.description || prev.subtitle,
          breadcrumbs: [dbCourse.category || 'Category', dbCourse.level || 'Level'],
          price: dbCourse.price ? Number(dbCourse.price) : 0,
          previewImage: dbCourse.thumbnail
            ? dbCourse.thumbnail.startsWith('http') ? dbCourse.thumbnail : `http://localhost:5001${dbCourse.thumbnail}`
            : prev.previewImage,
        }));
      } catch (err: unknown) {
        console.error("Error loading course:", err);
        setError("We couldn't load this course right now. Displaying preview data.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourseDetails();
  }, []);

  const handleEnroll = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert("Please log in to enroll in this course.");
      return;
    }
    setIsEnrolling(true);
    try {
      const response = await fetch('http://localhost:5001/api/enrollments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ course_id: actualCourseId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Failed to enroll');
      window.location.href = '/dashboard';
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An error occurred while enrolling.";
      alert(message);
    } finally {
      setIsEnrolling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-neutral-950 text-slate-400">
        <Loader2 className="h-10 w-10 animate-spin text-violet-500 mb-4" />
        <p className="text-base font-medium">Loading course details...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white pb-24">

      {/* Ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-40 left-1/4 w-[600px] h-[500px] bg-violet-600/8 rounded-full blur-[140px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[300px] bg-violet-800/6 rounded-full blur-[100px]" />
      </div>

      {/* Error Banner */}
      {error && (
        <div className="relative z-10 bg-amber-500/10 border-b border-amber-500/20 px-4 py-3 text-center text-amber-400 text-sm font-medium flex items-center justify-center gap-2">
          <AlertCircle className="h-4 w-4 flex-shrink-0" /> {error}
        </div>
      )}

      {/* ── HERO ── */}
      <div className="relative z-10 bg-neutral-900 border-b border-white/10 pt-12 pb-16 lg:pt-16 lg:pb-24">
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.025] pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)`,
            backgroundSize: '48px 48px',
          }}
        />
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-neutral-900 to-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 flex flex-col items-start">

              {/* Breadcrumbs */}
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-widest mb-6">
                {courseData.breadcrumbs.map((crumb, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 && <span className="text-slate-700">›</span>}
                    <a href="#" className={idx === courseData.breadcrumbs.length - 1 ? 'text-violet-400' : 'hover:text-slate-300 transition-colors'}>
                      {crumb}
                    </a>
                  </React.Fragment>
                ))}
              </div>

              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold leading-tight mb-4 tracking-tight text-white">
                {courseData.title}
              </h1>

              <p className="text-base md:text-lg text-slate-400 mb-6 leading-relaxed max-w-2xl">
                {courseData.subtitle}
              </p>

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-y-3 gap-x-5 text-sm mb-5">
                <div className="flex items-center gap-1.5">
                  <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                  <span className="font-bold text-white">{courseData.rating}</span>
                  <span className="text-slate-500 underline">({courseData.reviewsCount} ratings)</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-400">
                  <Users className="h-4 w-4" />
                  <span>{courseData.studentsCount} students</span>
                </div>
              </div>

              <div className="text-sm text-slate-500 flex flex-wrap items-center gap-x-5 gap-y-2">
                <span>
                  Created by{' '}
                  <a href="#" className="text-violet-400 hover:text-violet-300 underline font-medium transition-colors">
                    {courseData.instructor.name}
                  </a>
                </span>
                <span className="flex items-center gap-1.5"><Globe className="h-3.5 w-3.5" /> {courseData.language}</span>
                <span className="flex items-center gap-1.5"><Monitor className="h-3.5 w-3.5" /> {courseData.captions}</span>
              </div>

              {/* Mobile CTA */}
              <div className="lg:hidden w-full mt-8 space-y-3">
                <div className={`text-4xl font-extrabold ${courseData.price === 0 ? 'text-emerald-400' : 'text-white'}`}>
                  {courseData.price === 0 ? 'Free' : `₹${courseData.price}`}
                </div>
                <button
                  onClick={handleEnroll}
                  disabled={isEnrolling}
                  className="w-full bg-violet-600 hover:bg-violet-500 text-white py-3.5 rounded-xl font-bold text-base transition-all duration-200 flex items-center justify-center disabled:opacity-50 hover:shadow-lg hover:shadow-violet-500/30"
                >
                  {isEnrolling
                    ? <Loader2 className="h-5 w-5 animate-spin" />
                    : courseData.price === 0 ? 'Enroll Now' : 'Buy Now'}
                </button>
                <p className="text-center text-xs text-slate-500">30-Day Money-Back Guarantee</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        <div className="grid lg:grid-cols-3 gap-12 relative">

          {/* Left Column */}
          <div className="lg:col-span-2 space-y-12">

            {/* What you'll learn */}
            <div className="bg-neutral-900 border border-white/10 p-6 md:p-8 rounded-2xl">
              <h2 className="text-xl font-bold mb-6 text-white">What you&apos;ll learn</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {courseData.whatYouWillLearn.map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="h-3 w-3 text-emerald-400" />
                    </div>
                    <span className="text-slate-300 text-sm leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Curriculum */}
            <div>
              <h2 className="text-xl font-bold mb-6 text-white">Course content</h2>
              <div className="flex items-center justify-between text-sm text-slate-500 mb-4 pb-3 border-b border-white/10">
                <span>{courseData.stats.sections} sections • {courseData.stats.lectures} lectures • {courseData.stats.totalLength} total</span>
                <button
                  onClick={() => setActiveSection(activeSection === null ? 0 : null)}
                  className="text-violet-400 hover:text-violet-300 font-medium transition-colors"
                >
                  {activeSection !== null ? 'Collapse all' : 'Expand all'}
                </button>
              </div>

              <div className="border border-white/10 rounded-2xl overflow-hidden">
                {courseData.curriculum.map((section, idx) => (
                  <div key={idx} className="border-b border-white/10 last:border-0">
                    <button
                      onClick={() => setActiveSection(activeSection === idx ? null : idx)}
                      className="w-full flex items-center justify-between p-4 bg-neutral-900 hover:bg-white/[0.03] transition-colors text-left"
                    >
                      <div className="flex items-center gap-3">
                        {activeSection === idx
                          ? <ChevronUp className="h-4 w-4 text-slate-500 flex-shrink-0" />
                          : <ChevronDown className="h-4 w-4 text-slate-500 flex-shrink-0" />}
                        <span className="font-semibold text-white text-sm">{section.title}</span>
                      </div>
                      <span className="text-xs text-slate-500 hidden sm:block flex-shrink-0">
                        {section.lectures} lectures • {section.duration}
                      </span>
                    </button>

                    {activeSection === idx && (
                      <div className="bg-neutral-950/50 p-2">
                        {section.items.map((item, itemIdx) => (
                          <div key={itemIdx} className="flex items-center justify-between px-4 py-3 hover:bg-white/[0.02] rounded-xl group transition-colors">
                            <div className="flex items-start gap-3">
                              <PlayCircle className={`h-4 w-4 mt-0.5 flex-shrink-0 ${item.isPreview ? 'text-violet-400' : 'text-slate-600'}`} />
                              <span className={`text-sm ${item.isPreview ? 'text-violet-400 font-medium' : 'text-slate-400'}`}>
                                {item.title}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 text-xs">
                              {item.isPreview && (
                                <span className="text-violet-400 underline cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity hidden sm:block font-medium">
                                  Preview
                                </span>
                              )}
                              <span className="text-slate-500 flex-shrink-0">{item.duration}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <button className="w-full mt-4 py-3 bg-neutral-900 border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 font-semibold rounded-xl transition-all duration-200 text-sm">
                {courseData.stats.sections - courseData.curriculum.length} more sections
              </button>
            </div>

            {/* Requirements */}
            <div className="bg-neutral-900 border border-white/10 rounded-2xl p-6 md:p-8">
              <h2 className="text-xl font-bold mb-4 text-white">Requirements</h2>
              <ul className="space-y-3">
                {courseData.requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-3 text-slate-400 text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500 flex-shrink-0 mt-2" />
                    {req}
                  </li>
                ))}
              </ul>
            </div>

            {/* Description */}
            <div>
              <h2 className="text-xl font-bold mb-4 text-white">Description</h2>
              <div className="text-slate-400 space-y-4 leading-relaxed text-sm">
                <p>This course is pulled directly from the database! If you want to customize this description text in the future, you can update your backend to return a long-form rich text description.</p>
                <p>At 45+ hours, this is without a doubt the most comprehensive course available online. Even if you have zero programming experience, this course will take you from beginner to mastery.</p>
              </div>
            </div>

            {/* Instructor */}
            <div className="pt-8 border-t border-white/10">
              <h2 className="text-xl font-bold mb-6 text-white">Instructor</h2>
              <div className="flex flex-col sm:flex-row gap-6">
                <img
                  src={courseData.instructor.avatar}
                  alt={courseData.instructor.name}
                  className="w-20 h-20 rounded-2xl object-cover border border-white/10 flex-shrink-0"
                />
                <div>
                  <h3 className="text-base font-bold text-violet-400 underline cursor-pointer mb-1 hover:text-violet-300 transition-colors">
                    {courseData.instructor.name}
                  </h3>
                  <p className="text-slate-500 text-sm mb-4">{courseData.instructor.title}</p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mb-4">
                    <span className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-lg">
                      <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" /> {courseData.instructor.rating} Rating
                    </span>
                    <span className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-lg">
                      <Award className="h-3.5 w-3.5 text-violet-400" /> {courseData.instructor.reviews} Reviews
                    </span>
                    <span className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-lg">
                      <Users className="h-3.5 w-3.5 text-sky-400" /> {courseData.instructor.students} Students
                    </span>
                    <span className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-lg">
                      <PlayCircle className="h-3.5 w-3.5 text-emerald-400" /> {courseData.instructor.courses} Courses
                    </span>
                  </div>
                  <p className="text-slate-400 leading-relaxed text-sm">{courseData.instructor.bio}</p>
                </div>
              </div>
            </div>

          </div>

          {/* ── STICKY SIDEBAR ── */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="sticky top-24 bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden -mt-52 z-10 shadow-[0_32px_80px_rgba(0,0,0,0.5)]">

              {/* Preview image */}
              <div className="relative h-52 bg-neutral-800 flex items-center justify-center cursor-pointer group overflow-hidden">
                <img
                  src={courseData.previewImage}
                  alt="Course Preview"
                  className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-40 group-hover:scale-105 transition-all duration-500"
                />
                <div className="relative z-10 w-16 h-16 bg-violet-600/80 backdrop-blur-md rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-violet-500/40">
                  <PlayCircle className="h-8 w-8 text-white fill-white/80" />
                </div>
                <div className="absolute bottom-4 left-0 w-full text-center text-sm font-semibold text-white z-10">
                  Preview this course
                </div>
              </div>

              {/* Pricing & Actions */}
              <div className="p-6">
                <div className={`text-4xl font-extrabold mb-5 ${courseData.price === 0 ? 'text-emerald-400' : 'text-white'}`}>
                  {courseData.price === 0 ? 'Free' : `₹${courseData.price}`}
                </div>

                <button
                  onClick={handleEnroll}
                  disabled={isEnrolling}
                  className="w-full bg-violet-600 hover:bg-violet-500 text-white py-3.5 rounded-xl font-bold text-base transition-all duration-200 flex justify-center items-center disabled:opacity-50 hover:shadow-lg hover:shadow-violet-500/30 hover:-translate-y-px active:scale-[0.98] mb-3"
                >
                  {isEnrolling
                    ? <Loader2 className="h-5 w-5 animate-spin" />
                    : courseData.price === 0 ? 'Enroll for Free' : 'Buy Now'}
                </button>

                <p className="text-center text-xs text-slate-500 mb-6">30-Day Money-Back Guarantee</p>

                {/* Includes */}
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">This course includes</h4>
                  <ul className="space-y-3 text-sm text-slate-400">
                    <li className="flex items-center gap-3">
                      <Monitor className="h-4 w-4 text-violet-400 flex-shrink-0" />
                      {courseData.stats.totalLength} on-demand video
                    </li>
                    <li className="flex items-center gap-3">
                      <Clock className="h-4 w-4 text-violet-400 flex-shrink-0" />
                      Full lifetime access
                    </li>
                    <li className="flex items-center gap-3">
                      <Globe className="h-4 w-4 text-violet-400 flex-shrink-0" />
                      Access on mobile and TV
                    </li>
                    <li className="flex items-center gap-3">
                      <Award className="h-4 w-4 text-violet-400 flex-shrink-0" />
                      Certificate of completion
                    </li>
                  </ul>
                </div>

                {/* Utilities */}
                <div className="flex justify-between items-center mt-6 pt-6 border-t border-white/10 text-sm font-medium text-slate-500">
                  <button className="flex items-center gap-2 hover:text-violet-400 transition-colors">
                    <Share className="h-4 w-4" /> Share
                  </button>
                  <button className="flex items-center gap-2 hover:text-rose-400 transition-colors">
                    <Heart className="h-4 w-4" /> Wishlist
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}