"use client";
import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, PlayCircle, CheckCircle, Circle, Lock, 
  Menu, X, Loader2, BookOpen, AlertCircle, Award
} from 'lucide-react';

// --- TypeScript Interfaces ---
interface Lesson {
  id: number;
  title: string;
  duration: string;
  video_url: string;
  content: string;
  is_completed: boolean;
  is_locked: boolean;
}

interface CourseDetails {
  id: number;
  title: string;
  instructor_name: string;
  progress: number;
  lessons: Lesson[];
}

export default function CourseLearningPage() {
  // Custom router fallback to prevent next/navigation errors in the preview environment
  const router = { 
    push: (path: string) => { 
      if (typeof window !== 'undefined') {
        if (window.location.protocol === 'blob:') {
          console.log('Preview mode navigation prevented to:', path);
        } else {
          window.location.href = path; 
        }
      }
    } 
  };
  
  const [courseId, setCourseId] = useState<string | null>(null);
  const [course, setCourse] = useState<CourseDetails | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMarkingComplete, setIsMarkingComplete] = useState(false);
  
  // ✅ Added state to prevent double-clicks
  const [isIssuing, setIsIssuing] = useState(false);

  // Extract courseId from the URL path (e.g., /learn/123 -> 123)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const pathParts = window.location.pathname.split('/');
      const lastPart = pathParts.pop();
      setCourseId(lastPart && !isNaN(Number(lastPart)) ? lastPart : '1');
    }
  }, []);

  useEffect(() => {
    const fetchCourseAndLessons = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error("Authentication required. Please log in.");

        const response = await fetch(`http://localhost:5001/api/progress/${courseId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error("Failed to load course content. You may not be enrolled.");
        }

        const result = await response.json();
        const data: CourseDetails = result.data;
        
        setCourse(data);

        // Find the first uncompleted lesson that isn't locked, OR default to the first lesson
        const nextLesson = data.lessons.find(l => !l.is_completed && !l.is_locked) || data.lessons[0];
        setActiveLesson(nextLesson);

      } catch (err: any) {
        setError(err.message || "Failed to load course content.");
      } finally {
        setIsLoading(false);
      }
    };

    if (courseId) {
      fetchCourseAndLessons();
    }
  }, [courseId]);

  const handleLessonSelect = (lesson: Lesson) => {
    if (lesson.is_locked) return;
    setActiveLesson(lesson);
    setIsSidebarOpen(false); // Close sidebar on mobile after selection
  };

  // ✅ FIXED: Strictly handles database saving and exposes backend errors
  const handleIssueCertificate = async () => {
    if (!course || course.progress < 100 || isIssuing) return;
    
    setIsIssuing(true);
    try {
      const token = localStorage.getItem('token');
      
      // Send request to backend to save record in 'certificates' table
      const response = await fetch(`http://localhost:5001/api/certificates/issue`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`, 
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({ courseId })
      });
      
      // 🚨 THIS IS CRITICAL: If the backend fails (like a 404 or 500 error), STOP and show it!
      if (!response.ok) {
        let errorMessage = `Backend Error ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch {
          // If JSON parsing fails, it might be an HTML error page (like a 404)
        }
        throw new Error(errorMessage);
      }

      // If we reach here, it successfully saved to the database!
      alert("Success! Certificate saved to the database.");
      router.push(`/dashboard/certificate/${courseId}`);

    } catch (err: any) {
      console.error("Failed to issue certificate record:", err);
      // 🚨 Show the error to the user so we know WHY it failed
      alert(`Could not save to database: ${err.message}\n\nCheck your backend console for exact details!`);
    } finally {
      setIsIssuing(false);
    }
  };

  const markLessonComplete = async () => {
    if (!course || !activeLesson || isMarkingComplete || activeLesson.is_completed) return;
    
    setIsMarkingComplete(true);
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch(`http://localhost:5001/api/progress/${courseId}/lessons/${activeLesson.id}/complete`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) throw new Error("Failed to save progress");

      // Update local state so UI feels instant
      const updatedLessons = course.lessons.map(l => 
        l.id === activeLesson.id ? { ...l, is_completed: true } : l
      );
      
      // Unlock the immediately next lesson
      const currentIndex = updatedLessons.findIndex(l => l.id === activeLesson.id);
      if (currentIndex + 1 < updatedLessons.length) {
        updatedLessons[currentIndex + 1].is_locked = false;
      }

      // Recalculate total progress percentage
      const totalCompleted = updatedLessons.filter(l => l.is_completed).length;
      const newProgress = Math.round((totalCompleted / updatedLessons.length) * 100);

      setCourse({ ...course, progress: newProgress, lessons: updatedLessons });
      
      // Auto-advance to next lesson if it's not the last one
      if (currentIndex + 1 < updatedLessons.length) {
        setActiveLesson(updatedLessons[currentIndex + 1]);
      } else if (newProgress === 100) {
        console.log("Course 100% completed!");
      }

    } catch (err) {
      console.error("Could not mark lesson complete:", err);
      alert("Failed to save your progress. Please check your connection.");
    } finally {
      setIsMarkingComplete(false);
    }
  };

  // Helper to safely extract embed URLs from standard links
  const getEmbedUrl = (url: string) => {
    if (!url) return '';
    
    try {
      // Handle YouTube URLs
      const ytRegExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
      const ytMatch = url.match(ytRegExp);
      if (ytMatch && ytMatch[2].length === 11) {
        return `https://www.youtube.com/embed/${ytMatch[2]}`;
      }

      // Handle Vimeo URLs
      const vimeoRegExp = /(?:www\.|player\.)?vimeo.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^\/]*)\/videos\/|album\/(?:\d+)\/video\/|video\/|)(\d+)(?:[a-zA-Z0-9_\-]+)?/i;
      const vimeoMatch = url.match(vimeoRegExp);
      if (vimeoMatch && vimeoMatch[1]) {
        return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
      }
    } catch (e) {
      console.error("Video URL parsing error", e);
    }

    return url; // Fallback
  };

  // Dynamic Video Player Renderer
  const renderVideoPlayer = () => {
    if (!activeLesson?.video_url) {
      return (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-900">
          <PlayCircle className="h-16 w-16 text-slate-700 mb-4" />
          <p className="text-slate-500 text-sm">No video provided for this lesson.</p>
        </div>
      );
    }

    const url = activeLesson.video_url.trim();

    // Check if it's a direct file or an uploaded file from the backend
    const isDirectVideoFile = url.endsWith('.mp4') || url.endsWith('.webm') || url.endsWith('.ogg') || url.startsWith('/uploads');

    if (isDirectVideoFile) {
      const fullUrl = url.startsWith('/') ? `http://localhost:5001${url}` : url;
      return (
        <video 
          key={url} // Force remount if URL changes
          controls 
          className="w-full h-full absolute inset-0 object-contain bg-black"
          src={fullUrl}
        >
          Your browser does not support the video tag.
        </video>
      );
    }

    // Default to iframe for embeds (YouTube, Vimeo, etc.)
    return (
      <iframe
        key={url}
        src={getEmbedUrl(url)}
        title={activeLesson.title}
        className="w-full h-full absolute inset-0 border-0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      ></iframe>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center text-white">
        <Loader2 className="h-10 w-10 animate-spin text-violet-500 mb-4" />
        <p className="text-slate-400">Loading course environment...</p>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center text-white p-6">
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-8 rounded-2xl max-w-md text-center">
          <AlertCircle className="h-10 w-10 mx-auto mb-4" />
          <h3 className="text-lg font-bold mb-2">Oops! Something went wrong</h3>
          <p className="text-sm opacity-80 mb-6">{error}</p>
          <button onClick={() => router.push('/dashboard')} className="bg-neutral-800 hover:bg-neutral-700 text-white px-6 py-2 rounded-xl text-sm transition-colors">
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex flex-col">
      
      {/* ── TOP NAVIGATION ── */}
      <header className="h-16 bg-neutral-900 border-b border-white/10 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.push('/dashboard')}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all flex items-center gap-2"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline text-sm font-medium">Dashboard</span>
          </button>
          <div className="h-6 w-px bg-white/10 hidden sm:block" />
          <h1 className="text-sm sm:text-base font-bold line-clamp-1">{course.title}</h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-3">
            <span className="text-xs text-slate-400 font-medium">Your Progress</span>
            <div className="flex items-center gap-2 w-32">
              <div className="flex-1 bg-white/10 rounded-full h-1.5 overflow-hidden">
                <div 
                  className="bg-violet-500 h-1.5 rounded-full transition-all duration-500" 
                  style={{ width: `${course.progress}%` }} 
                />
              </div>
              <span className="text-xs font-bold text-violet-400">{course.progress}%</span>
            </div>
          </div>
          
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="lg:hidden p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
          >
            {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        
        {/* ── MAIN CONTENT (VIDEO PLAYER & LESSON NOTES) ── */}
        <main className="flex-1 overflow-y-auto bg-neutral-950 relative">
          <div className="max-w-5xl mx-auto w-full p-4 sm:p-6 lg:p-8">
            
            {/* Video Player */}
            <div className="w-full aspect-video bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden relative shadow-2xl shadow-black/50 group">
              {renderVideoPlayer()}

              {/* Status overlay (shows briefly when hovering if video exists) */}
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none flex justify-between z-10">
                <span className="text-xs text-white font-medium">{activeLesson?.title}</span>
                <span className="text-xs text-white font-medium">{activeLesson?.duration}</span>
              </div>
            </div>

            {/* Lesson Details */}
            <div className="mt-8 flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">{activeLesson?.title}</h2>
                <p className="text-slate-400 text-sm flex items-center gap-2">
                  <BookOpen className="h-4 w-4" /> Instructor: {course.instructor_name}
                </p>
              </div>

              <button 
                onClick={markLessonComplete}
                disabled={activeLesson?.is_completed || isMarkingComplete}
                className={`px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 shrink-0
                  ${activeLesson?.is_completed 
                    ? 'bg-emerald-500/20 text-emerald-400 cursor-default border border-emerald-500/30' 
                    : 'bg-violet-600 hover:bg-violet-500 text-white hover:shadow-lg hover:shadow-violet-500/30'
                  }`}
              >
                {isMarkingComplete ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle className="h-4 w-4" />
                )}
                {activeLesson?.is_completed ? 'Completed' : 'Mark as Complete'}
              </button>
            </div>

            {/* Lesson Content / Notes */}
            <div className="mt-8 pt-8 border-t border-white/10">
              <h3 className="text-lg font-semibold text-white mb-4">Lesson Notes & Overview</h3>
              <div className="text-slate-300 text-sm leading-relaxed max-w-3xl whitespace-pre-wrap bg-white/5 border border-white/10 rounded-xl p-6">
                {activeLesson?.content || "No additional notes provided for this lesson."}
              </div>
            </div>

          </div>
        </main>

        {/* ── SIDEBAR (LESSON LIST & CERTIFICATE) ── */}
        <aside className={`
          absolute lg:relative right-0 top-0 bottom-0 w-80 bg-neutral-900 border-l border-white/10 z-20 transition-transform duration-300 ease-in-out flex flex-col
          ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
        `}>
          <div className="p-4 border-b border-white/10 flex items-center justify-between bg-neutral-900/95 backdrop-blur-sm sticky top-0 z-10">
            <h3 className="font-bold text-white">Course Content</h3>
            <span className="text-xs font-semibold bg-white/5 text-slate-300 px-2.5 py-1 rounded-md">
              {course.lessons.filter(l => l.is_completed).length}/{course.lessons.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            {course.lessons.map((lesson, index) => {
              const isActive = activeLesson?.id === lesson.id;
              return (
                <button
                  key={lesson.id}
                  onClick={() => handleLessonSelect(lesson)}
                  disabled={lesson.is_locked}
                  className={`
                    w-full text-left p-3 rounded-xl mb-1 flex items-start gap-3 transition-all duration-200
                    ${isActive ? 'bg-violet-600/10 border border-violet-500/20' : 'border border-transparent'}
                    ${lesson.is_locked ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/5 cursor-pointer'}
                  `}
                >
                  <div className="mt-0.5 flex-shrink-0">
                    {lesson.is_completed ? (
                      <CheckCircle className="h-5 w-5 text-emerald-500" />
                    ) : lesson.is_locked ? (
                      <Lock className="h-5 w-5 text-slate-600" />
                    ) : isActive ? (
                      <PlayCircle className="h-5 w-5 text-violet-400" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-500" />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium line-clamp-2 leading-snug mb-1 ${isActive ? 'text-violet-400' : 'text-slate-200'}`}>
                      {index + 1}. {lesson.title}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5">
                      {lesson.duration || "Video Lesson"} 
                    </p>
                  </div>
                </button>
              );
            })}

            {/* ✅ Certificate Unlock Section */}
            <div className="mt-6 mb-4 px-2">
              <div className="h-px bg-white/10 w-full mb-4"></div>
              <button
                onClick={handleIssueCertificate}
                disabled={course.progress < 100 || isIssuing}
                className={`
                  w-full text-left p-4 rounded-xl flex items-center gap-3 transition-all duration-300
                  ${course.progress === 100 
                    ? 'bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 hover:shadow-lg hover:shadow-amber-500/10 cursor-pointer' 
                    : 'bg-white/5 border border-white/5 opacity-60 cursor-not-allowed'}
                `}
              >
                <div className={`p-2 rounded-lg ${course.progress === 100 ? 'bg-amber-500/20' : 'bg-white/10'}`}>
                  {isIssuing ? (
                    <Loader2 className="h-5 w-5 text-amber-400 animate-spin" />
                  ) : course.progress === 100 ? (
                    <Award className="h-5 w-5 text-amber-400" />
                  ) : (
                    <Lock className="h-5 w-5 text-slate-400" />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-bold line-clamp-1 leading-snug mb-0.5 ${course.progress === 100 ? 'text-amber-400' : 'text-slate-300'}`}>
                    {isIssuing ? 'Saving...' : 'Course Certificate'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {course.progress === 100 ? 'Unlocked! Click to claim.' : 'Complete course to unlock'}
                  </p>
                </div>
              </button>
            </div>

          </div>
        </aside>

        {/* Mobile Sidebar Overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-10 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
      </div>
    </div>
  );
}