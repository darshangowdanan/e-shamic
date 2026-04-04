"use client";
import React, { useState, useEffect } from 'react';
import { 
  Award, Download, ArrowLeft, Loader2, AlertCircle, CheckCircle, Medal 
} from 'lucide-react';

export default function CertificatePage() {
  // Custom router fallback for preview environment
  const router = { push: (path: string) => { window.location.href = path; } };
  
  const [courseId, setCourseId] = useState<string | null>(null);
  const [studentName, setStudentName] = useState<string>('Student Name');
  const [courseTitle, setCourseTitle] = useState<string>('Course Title');
  const [completionDate, setCompletionDate] = useState<string>('');
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Extract courseId from URL and set today's date
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const pathParts = window.location.pathname.split('/');
      const lastPart = pathParts.pop();
      setCourseId(lastPart && !isNaN(Number(lastPart)) ? lastPart : '1');
      
      const today = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      setCompletionDate(today);
    }
  }, []);

  // Fetch course details and user name
  useEffect(() => {
    const fetchCertificateData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error("Authentication required. Please log in.");

        // Extract student name from JWT payload
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          if (payload.name) setStudentName(payload.name);
        } catch {
          console.error("Could not parse JWT payload.");
        }

        // Fetch course details to get the exact title
        const response = await fetch(`http://localhost:5001/api/courses/${courseId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error("Failed to load course details for the certificate.");
        }

        const result = await response.json();
        if (result.data && result.data.title) {
          setCourseTitle(result.data.title);
        }

      } catch (err: any) {
        setError(err.message || "Failed to load certificate.");
      } finally {
        setIsLoading(false);
      }
    };

    if (courseId) {
      fetchCertificateData();
    }
  }, [courseId]);

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center text-white">
        <Loader2 className="h-10 w-10 animate-spin text-violet-500 mb-4" />
        <p className="text-slate-400">Generating your certificate...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center text-white p-6">
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-8 rounded-2xl max-w-md text-center">
          <AlertCircle className="h-10 w-10 mx-auto mb-4" />
          <h3 className="text-lg font-bold mb-2">Could not load certificate</h3>
          <p className="text-sm opacity-80 mb-6">{error}</p>
          <button onClick={() => router.push('/dashboard')} className="bg-neutral-800 hover:bg-neutral-700 text-white px-6 py-2 rounded-xl text-sm transition-colors">
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col items-center py-10 px-4 sm:px-8 print:bg-white print:py-0 print:px-0">
      
      {/* ── AMBIENT GLOW (Hidden on Print) ── */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0 print:hidden">
        <div className="absolute top-0 left-1/4 w-[600px] h-[500px] bg-amber-600/10 rounded-full blur-[140px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[300px] bg-violet-600/10 rounded-full blur-[100px]" />
      </div>

      {/* ── HEADER ACTIONS (Hidden on Print) ── */}
      <div className="w-full max-w-5xl flex justify-between items-center mb-8 relative z-10 print:hidden text-white">
        <button 
          onClick={() => router.push(`/dashboard/learn/${courseId}`)}
          className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all flex items-center gap-2"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="hidden sm:inline text-sm font-medium">Back to Course</span>
        </button>

        <button 
          onClick={handlePrint}
          className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-amber-950 px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg shadow-amber-500/20 hover:-translate-y-px"
        >
          <Download className="h-4 w-4" />
          Download PDF
        </button>
      </div>

      {/* ── CERTIFICATE CONTAINER ── */}
      <div className="relative w-full max-w-5xl aspect-[1.414/1] bg-white text-slate-900 shadow-2xl z-10 print:shadow-none print:w-[100vw] print:h-[100vh] print:max-w-none print:aspect-auto overflow-hidden flex items-center justify-center p-8 sm:p-12">
        
        {/* Decorative Outer Border */}
        <div className="absolute inset-4 sm:inset-8 border-4 border-double border-slate-200 pointer-events-none" />
        <div className="absolute inset-[22px] sm:inset-[38px] border border-slate-100 pointer-events-none" />

        {/* Corner Accents */}
        <div className="absolute top-6 left-6 sm:top-10 sm:left-10 w-16 h-16 border-t-2 border-l-2 border-amber-400 pointer-events-none" />
        <div className="absolute top-6 right-6 sm:top-10 sm:right-10 w-16 h-16 border-t-2 border-r-2 border-amber-400 pointer-events-none" />
        <div className="absolute bottom-6 left-6 sm:bottom-10 sm:left-10 w-16 h-16 border-b-2 border-l-2 border-amber-400 pointer-events-none" />
        <div className="absolute bottom-6 right-6 sm:bottom-10 sm:right-10 w-16 h-16 border-b-2 border-r-2 border-amber-400 pointer-events-none" />

        {/* Faint Background Watermark */}
        <Award className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 text-slate-50 opacity-50 pointer-events-none" />

        {/* Certificate Content */}
        <div className="relative z-10 flex flex-col items-center text-center w-full max-w-3xl">
          
          <div className="flex items-center gap-3 mb-8">
            <Medal className="h-8 w-8 text-amber-500" />
            <h1 className="text-xl sm:text-2xl font-bold tracking-widest text-slate-800 uppercase">E-Shamic</h1>
            <Medal className="h-8 w-8 text-amber-500" />
          </div>

          <h2 className="text-4xl sm:text-5xl md:text-6xl font-serif text-slate-900 mb-6 font-medium" style={{ fontFamily: 'Georgia, serif' }}>
            Certificate of Completion
          </h2>

          <p className="text-sm sm:text-base text-slate-500 uppercase tracking-[0.2em] mb-8 font-semibold">
            This is to certify that
          </p>

          <h3 className="text-3xl sm:text-4xl md:text-5xl font-bold text-violet-950 mb-8 border-b-2 border-slate-200 pb-4 inline-block px-12">
            {studentName}
          </h3>

          <p className="text-base sm:text-lg text-slate-600 mb-4 max-w-2xl leading-relaxed">
            has successfully completed all requirements, lessons, and assessments for the course:
          </p>

          <h4 className="text-xl sm:text-2xl font-bold text-slate-800 mb-16 max-w-2xl leading-snug">
            {courseTitle}
          </h4>

          {/* Signatures & Date Area */}
          <div className="flex justify-between items-end w-full px-8 sm:px-16 mt-auto">
            
            <div className="flex flex-col items-center">
              <span className="text-lg font-bold text-slate-800 mb-2">{completionDate}</span>
              <div className="w-40 border-t border-slate-300"></div>
              <span className="text-xs text-slate-500 uppercase tracking-wider mt-2 font-semibold">Date of Completion</span>
            </div>

            {/* Seal Graphic */}
            <div className="w-24 h-24 rounded-full bg-amber-500 flex items-center justify-center shadow-xl border-4 border-white relative -top-6">
              <div className="w-20 h-20 rounded-full border border-amber-300 flex items-center justify-center flex-col text-white">
                <CheckCircle className="h-6 w-6 mb-1" />
                <span className="text-[8px] font-bold uppercase tracking-wider">Verified</span>
              </div>
            </div>

            <div className="flex flex-col items-center">
              <span className="text-xl font-serif italic text-slate-800 mb-2" style={{ fontFamily: 'Georgia, serif' }}>E-Shamic Team</span>
              <div className="w-40 border-t border-slate-300"></div>
              <span className="text-xs text-slate-500 uppercase tracking-wider mt-2 font-semibold">Authorized Signature</span>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}