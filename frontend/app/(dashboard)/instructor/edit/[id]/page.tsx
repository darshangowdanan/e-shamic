"use client";
import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation'; // ✅ IMPORT ADDED HERE
import { 
  ArrowLeft, Save, Globe, Info, LayoutList, DollarSign, 
  Settings, UploadCloud, Plus, GripVertical, Trash2, Video, FileText, HelpCircle,
  Loader2, CheckCircle, AlertCircle, ChevronDown, ChevronUp, IndianRupee, Clock
} from 'lucide-react';

interface Lesson {
  id: string | number;
  title: string;
  type: string;
  content: string;
  video_url: string;
  duration: string;
}

interface Section {
  id: string | number;
  title: string;
  lessons: Lesson[];
}

interface QuizQuestion {
  id: string | number;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
}

interface Quiz {
  id: string | number;
  title: string;
  questions: QuizQuestion[];
}

// --- Mock Data to simulate fetching an existing course ---
const mockExistingCourse = {
  id: 1,
  title: "The Complete 2024 Web Development Bootcamp",
  description: "Learn HTML, CSS, JavaScript, React, and Node.js from scratch in this comprehensive bootcamp.",
  category: "Web Development",
  level: "Beginner",
  price: "1999",
  thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=800&h=400",
  curriculum: [
    {
      id: 101,
      title: "Module 1: Introduction to Web Development",
      lessons: [
        { id: 201, title: "How the Internet Works", type: "video", content: "Read chapter 1 of the attached PDF.", video_url: "https://youtube.com/watch?v=123", duration: "05:30" },
        { id: 202, title: "Setting up your Code Editor", type: "video", content: "Download VS Code.", video_url: "https://youtube.com/watch?v=456", duration: "12:15" }
      ]
    }
  ],
  quizzes: [
    {
      id: 301,
      title: "Module 1 Quiz",
      questions: [
        { id: 401, question: "What does HTML stand for?", option_a: "Hyperlinks and Text Markup Language", option_b: "Hyper Text Markup Language", option_c: "Home Tool Markup Language", option_d: "Hyper Tool Multi Language", correct_answer: "B" }
      ]
    }
  ]
};

export default function EditCoursePage() {
  // ✅ FIX: Grab the dynamic ID directly from the Next.js URL parameters
  const params = useParams();
  const courseId = params.id; 

  const [activeTab, setActiveTab]           = useState('basics');
  const [title, setTitle]                   = useState('');
  const [category, setCategory]             = useState('');
  const [level, setLevel]                   = useState('');
  const [description, setDescription]       = useState('');
  const [price, setPrice]                   = useState('0');
  const [isFree, setIsFree]                 = useState(false);
  const [thumbnailFile, setThumbnailFile]   = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const fileInputRef                        = useRef<HTMLInputElement>(null);
  
  const [isLoading, setIsLoading]           = useState(true);
  const [isSubmitting, setIsSubmitting]     = useState(false);
  const [submitStatus, setSubmitStatus]     = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage]     = useState('');
  const [editingLesson, setEditingLesson]   = useState<{sectionId: string | number, lessonId: string | number} | null>(null);

  const [curriculum, setCurriculum] = useState<Section[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);

  // FETCH EXISTING COURSE DATA
  useEffect(() => {
    // Prevent fetching if courseId isn't ready yet
    if (!courseId) return;

    const fetchCourseData = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem('token');
        // We use a new endpoint: /api/courses/:id/full to get curriculum & quizzes nested
        const response = await fetch(`http://localhost:5001/api/courses/${courseId}/full`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) throw new Error('Failed to fetch course');
        
        const result = await response.json();
        const course = result.data;
        populateForm(course);
      } catch (err) {
        console.warn("Backend fetch failed, using mock data for preview.", err);
        populateForm(mockExistingCourse);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourseData();
  }, [courseId]); // ✅ Added courseId to dependency array

  const populateForm = (courseData: any) => {
    setTitle(courseData.title || '');
    setDescription(courseData.description || '');
    setCategory(courseData.category || '');
    setLevel(courseData.level || '');
    
    if (courseData.price === '0' || courseData.price === 0) {
      setIsFree(true);
      setPrice('0');
    } else {
      setIsFree(false);
      setPrice(courseData.price ? courseData.price.toString() : '0');
    }

    if (courseData.thumbnail) {
      // Logic to format backend /uploads path
      const imgUrl = courseData.thumbnail.startsWith('/uploads') 
        ? `http://localhost:5001${courseData.thumbnail}` 
        : courseData.thumbnail;
      setThumbnailPreview(imgUrl);
    }

    setCurriculum(courseData.curriculum || []);
    setQuizzes(courseData.quizzes || []);
  };

  // Curriculum handlers
  const addSection         = () => setCurriculum([...curriculum, { id: Date.now(), title: `New Section ${curriculum.length + 1}`, lessons: [] }]);
  const updateSectionTitle = (id: string | number, t: string) => setCurriculum(curriculum.map(s => s.id === id ? { ...s, title: t } : s));
  const deleteSection      = (id: string | number) => { setCurriculum(curriculum.filter(s => s.id !== id)); if (editingLesson?.sectionId === id) setEditingLesson(null); };
  
  const addLesson          = (sId: string | number) => setCurriculum(curriculum.map(s => s.id === sId ? { ...s, lessons: [...s.lessons, { id: Date.now(), title: 'New Lecture', type: 'video', content: '', video_url: '', duration: '' }] } : s));
  const updateLessonTitle  = (sId: string | number, lId: string | number, t: string) => setCurriculum(curriculum.map(s => s.id === sId ? { ...s, lessons: s.lessons.map(l => l.id === lId ? { ...l, title: t } : l) } : s));
  const updateLessonContent= (sId: string | number, lId: string | number, field: 'content' | 'video_url' | 'duration', v: string) => setCurriculum(curriculum.map(s => s.id === sId ? { ...s, lessons: s.lessons.map(l => l.id === lId ? { ...l, [field]: v } : l) } : s));
  const deleteLesson       = (sId: string | number, lId: string | number) => { setCurriculum(curriculum.map(s => s.id === sId ? { ...s, lessons: s.lessons.filter(l => l.id !== lId) } : s)); if (editingLesson?.lessonId === lId) setEditingLesson(null); };

  // Quiz handlers
  const addQuiz         = () => setQuizzes([...quizzes, { id: Date.now(), title: `New Quiz ${quizzes.length + 1}`, questions: [] }]);
  const updateQuizTitle = (id: string | number, t: string) => setQuizzes(quizzes.map(q => q.id === id ? { ...q, title: t } : q));
  const deleteQuiz      = (id: string | number) => setQuizzes(quizzes.filter(q => q.id !== id));
  const addQuestion     = (qId: string | number) => setQuizzes(quizzes.map(q => q.id === qId ? { ...q, questions: [...q.questions, { id: Date.now(), question: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_answer: 'A' }] } : q));
  const updateQuestion  = (qId: string | number, qnId: string | number, field: string, v: string) => setQuizzes(quizzes.map(q => q.id === qId ? { ...q, questions: q.questions.map(qn => qn.id === qnId ? { ...qn, [field]: v } : qn) } : q));
  const deleteQuestion  = (qId: string | number, qnId: string | number) => setQuizzes(quizzes.map(q => q.id === qId ? { ...q, questions: q.questions.filter(qn => qn.id !== qnId) } : q));

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { setThumbnailFile(file); setThumbnailPreview(URL.createObjectURL(file)); }
  };

  // SAVE CHANGES (PUT REQUEST)
  const handleSave = async () => {
    if (!title || !description || !category) {
      setActiveTab('basics');
      setSubmitStatus('error');
      setErrorMessage('Please fill out all required fields (Title, Category, Description).');
      return;
    }
    setIsSubmitting(true);
    setSubmitStatus('idle');
    
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('level', level);
      formData.append('price', isFree ? '0' : price);
      formData.append('curriculum', JSON.stringify(curriculum));
      formData.append('quizzes', JSON.stringify(quizzes));
      
      if (thumbnailFile) {
        formData.append('thumbnail', thumbnailFile);
      }

      // Important: Note the PUT method and the courseId in the URL
      const response = await fetch(`http://localhost:5001/api/courses/${courseId}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });

      const responseText = await response.text();
      let result;
      try { result = JSON.parse(responseText); }
      catch { throw new Error(`Backend Error ${response.status}: The server crashed.`); }

      if (!response.ok) throw new Error(result.message || result.error || 'Failed to update course');

      setSubmitStatus('success');
      setTimeout(() => { window.location.href = '/instructor'; }, 1500);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'An error occurred while updating.';
      setSubmitStatus('error');
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-violet-500 mb-4" />
        <p className="text-sm">Loading course data...</p>
      </div>
    );
  }

  const inputClass    = "w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-600 outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/10 transition-all duration-200 text-sm";
  const selectClass   = `${inputClass} cursor-pointer appearance-none`;
  const cardClass     = "bg-neutral-900 border border-white/10 rounded-2xl p-6 sm:p-8";
  const sectionClass  = "border border-white/10 bg-neutral-950/50 rounded-xl overflow-hidden";

  const tabs = [
    { id: 'basics',     label: 'Basic Info',   icon: Info        },
    { id: 'curriculum', label: 'Curriculum',   icon: LayoutList  },
    { id: 'quiz',       label: 'Quizzes',      icon: HelpCircle  },
    { id: 'pricing',    label: 'Pricing',      icon: IndianRupee },
    { id: 'settings',   label: 'Settings',     icon: Settings    },
  ];

  return (
    <div className="min-h-screen bg-neutral-950 text-white pb-24">
      {/* Ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-40 left-1/4 w-[600px] h-[500px] bg-violet-600/8 rounded-full blur-[140px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[300px] bg-violet-800/6 rounded-full blur-[100px]" />
      </div>

      {/* ── TOP BAR ── */}
      <div className="bg-neutral-900/90 backdrop-blur-xl border-b border-white/10 sticky top-0 z-30 px-4 sm:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => window.location.href = '/instructor'}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-0.5">
              <span>Back to Dashboard</span>
              <span>•</span>
              <span className="text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">Editing Course</span>
            </div>
            <h1 className="text-base font-bold text-white tracking-tight line-clamp-1">{title || 'Editing Course'}</h1>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={isSubmitting}
          className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-semibold text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-violet-500/30 hover:-translate-y-px"
        >
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {isSubmitting ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* ── STATUS MESSAGES ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
        {submitStatus === 'success' && (
          <div className="mt-6 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-medium">
            <CheckCircle className="h-5 w-5 flex-shrink-0" />
            Course updated successfully! Redirecting...
          </div>
        )}
        {submitStatus === 'error' && (
          <div className="mt-6 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-medium">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            {errorMessage}
          </div>
        )}
      </div>

      {/* ── MAIN LAYOUT ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 flex flex-col lg:flex-row gap-8 relative z-10">

        {/* ── SIDEBAR NAV ── */}
        <div className="w-full lg:w-60 flex-shrink-0">
          <div className="sticky top-24 bg-neutral-900 border border-white/10 rounded-2xl p-3">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 px-3 pt-1">Edit Sections</p>
            <nav className="space-y-0.5">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/20'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <tab.icon className="h-4 w-4 flex-shrink-0" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* ── CONTENT ── */}
        <div className="flex-1 min-w-0 space-y-6">

          {/* ── TAB 1: BASICS ── */}
          {activeTab === 'basics' && (
            <div className="space-y-6">
              <div className={cardClass}>
                <h2 className="text-lg font-bold mb-1 text-white">Basic Information</h2>
                <p className="text-xs text-slate-500 mb-6 pb-5 border-b border-white/10">Update the core details about your course.</p>

                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                      Course Title <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Complete Web Development Bootcamp"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                        Category <span className="text-red-400">*</span>
                      </label>
                      <select value={category} onChange={(e) => setCategory(e.target.value)} className={selectClass}>
                        <option value="" className="bg-neutral-900">Select a category...</option>
                        <option value="Web Development" className="bg-neutral-900">Web Development</option>
                        <option value="Data Science" className="bg-neutral-900">Data Science</option>
                        <option value="Design" className="bg-neutral-900">Design</option>
                        <option value="Marketing" className="bg-neutral-900">Marketing</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                        Level <span className="text-red-400">*</span>
                      </label>
                      <select value={level} onChange={(e) => setLevel(e.target.value)} className={selectClass}>
                        <option className="bg-neutral-900">Beginner</option>
                        <option className="bg-neutral-900">Intermediate</option>
                        <option className="bg-neutral-900">Advanced</option>
                        <option className="bg-neutral-900">All Levels</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                      Description <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      rows={5}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="What will students learn in this course?"
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                </div>
              </div>

              {/* Thumbnail Upload */}
              <div className={cardClass}>
                <h2 className="text-lg font-bold mb-1 text-white">Course Thumbnail</h2>
                <p className="text-xs text-slate-500 mb-6 pb-5 border-b border-white/10">Upload a high-quality image to represent your course.</p>

                <div className="flex flex-col sm:flex-row gap-6 items-start">
                  <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/jpeg,image/png,image/gif" className="hidden" />
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full sm:w-1/2 aspect-video bg-white/5 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center hover:border-violet-500/50 hover:bg-violet-500/5 transition-all duration-200 cursor-pointer group overflow-hidden relative"
                  >
                    {thumbnailPreview ? (
                      <img src={thumbnailPreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <>
                        <UploadCloud className="h-10 w-10 text-slate-600 mb-3 group-hover:text-violet-400 transition-colors" />
                        <p className="text-sm font-medium text-slate-500 group-hover:text-slate-300 transition-colors">Click to upload new image</p>
                        <p className="text-xs text-slate-600 mt-1">PNG, JPG, GIF</p>
                      </>
                    )}
                  </div>
                  <div className="flex-1 text-sm text-slate-400 space-y-2 leading-relaxed">
                    <p>Upload a new course image here to replace the existing one.</p>
                    {thumbnailPreview && (
                      <button
                        onClick={(e) => { e.stopPropagation(); setThumbnailFile(null); setThumbnailPreview(null); }}
                        className="text-red-400 hover:text-red-300 font-medium text-sm transition-colors"
                      >
                        Clear Image
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 2: CURRICULUM ── */}
          {activeTab === 'curriculum' && (
            <div className={cardClass}>
              <div className="flex justify-between items-center mb-6 pb-5 border-b border-white/10">
                <div>
                  <h2 className="text-lg font-bold text-white">Curriculum Builder</h2>
                  <p className="text-xs text-slate-500 mt-1">Organize your course into sections and lectures.</p>
                </div>
                <button
                  onClick={addSection}
                  className="flex items-center gap-2 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 px-4 py-2 rounded-xl transition-all"
                >
                  <Plus className="h-4 w-4" /> Add Section
                </button>
              </div>

              <div className="space-y-5">
                {curriculum.map((section, sIdx) => (
                  <div key={section.id} className={sectionClass}>
                    {/* Section header */}
                    <div className="bg-white/[0.03] px-4 py-3 border-b border-white/10 flex items-center justify-between group">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest flex-shrink-0">§{sIdx + 1}</span>
                        <input
                          type="text"
                          value={section.title}
                          onChange={(e) => updateSectionTitle(section.id, e.target.value)}
                          className="flex-1 bg-transparent font-semibold text-white text-sm focus:outline-none border-b border-transparent focus:border-violet-500 py-0.5 transition-all min-w-0"
                        />
                      </div>
                      <button
                        onClick={() => deleteSection(section.id)}
                        className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Lessons */}
                    <div className="p-4 space-y-3">
                      {section.lessons.map((lesson, lIdx) => {
                        const isEditing = editingLesson?.sectionId === section.id && editingLesson?.lessonId === lesson.id;
                        return (
                          <div key={lesson.id} className="bg-neutral-900 border border-white/10 rounded-xl group hover:border-violet-500/30 transition-colors overflow-hidden">
                            <div className="flex items-center gap-3 p-3">
                              <GripVertical className="h-4 w-4 text-slate-700 cursor-move flex-shrink-0" />
                              {lesson.type === 'video'
                                ? <Video className="h-4 w-4 text-violet-400 flex-shrink-0" />
                                : <FileText className="h-4 w-4 text-amber-400 flex-shrink-0" />}
                              <span className="text-xs text-slate-500 font-bold flex-shrink-0">L{lIdx + 1}</span>
                              <input
                                type="text"
                                value={lesson.title}
                                onChange={(e) => updateLessonTitle(section.id, lesson.id, e.target.value)}
                                className="flex-1 bg-transparent text-sm text-white focus:outline-none border-b border-transparent focus:border-violet-500 py-0.5 transition-all min-w-0"
                              />
                              <div className="flex items-center gap-2 flex-shrink-0">
                                <button
                                  onClick={() => isEditing ? setEditingLesson(null) : setEditingLesson({ sectionId: section.id, lessonId: lesson.id })}
                                  className={`text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all ${isEditing ? 'bg-white/10 text-slate-300' : 'bg-violet-500/10 text-violet-400 hover:bg-violet-500/20'}`}
                                >
                                  {isEditing ? 'Close' : 'Edit'}
                                  {isEditing ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                                </button>
                                <button
                                  onClick={() => deleteLesson(section.id, lesson.id)}
                                  className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>

                            {isEditing && (
                              <div className="bg-neutral-950/50 border-t border-white/10 p-4 space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                  <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Video URL</label>
                                    <div className="relative">
                                      <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600 pointer-events-none" />
                                      <input
                                        type="text"
                                        placeholder="https://youtube.com/..."
                                        value={lesson.video_url}
                                        onChange={(e) => updateLessonContent(section.id, lesson.id, 'video_url', e.target.value)}
                                        className={`${inputClass} pl-10`}
                                      />
                                    </div>
                                  </div>
                                  <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Duration (e.g. 10:30)</label>
                                    <div className="relative">
                                      <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600 pointer-events-none" />
                                      <input
                                        type="text"
                                        placeholder="mm:ss"
                                        value={lesson.duration || ''}
                                        onChange={(e) => updateLessonContent(section.id, lesson.id, 'duration', e.target.value)}
                                        className={`${inputClass} pl-10`}
                                      />
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Lesson Notes</label>
                                  <textarea
                                    rows={3}
                                    placeholder="Add reading material or notes..."
                                    value={lesson.content}
                                    onChange={(e) => updateLessonContent(section.id, lesson.id, 'content', e.target.value)}
                                    className={`${inputClass} resize-none`}
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}

                      <button
                        onClick={() => addLesson(section.id)}
                        className="flex items-center gap-2 text-sm text-slate-500 font-semibold hover:text-violet-400 transition-colors mt-2"
                      >
                        <Plus className="h-4 w-4" /> Add Lecture
                      </button>
                    </div>
                  </div>
                ))}

                {curriculum.length === 0 && (
                  <div className="text-center py-16 border-2 border-dashed border-white/10 rounded-xl">
                    <LayoutList className="h-10 w-10 mx-auto text-slate-700 mb-3" />
                    <p className="font-medium text-slate-400 mb-2">Your curriculum is empty.</p>
                    <button onClick={addSection} className="text-violet-400 hover:text-violet-300 font-semibold text-sm transition-colors">
                      Add your first section →
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── TAB 3: QUIZZES ── */}
          {activeTab === 'quiz' && (
            <div className={cardClass}>
              <div className="flex justify-between items-center mb-6 pb-5 border-b border-white/10">
                <div>
                  <h2 className="text-lg font-bold text-white">Quiz Builder</h2>
                  <p className="text-xs text-slate-500 mt-1">Update existing assessments or add new ones.</p>
                </div>
                <button
                  onClick={addQuiz}
                  className="flex items-center gap-2 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 px-4 py-2 rounded-xl transition-all"
                >
                  <Plus className="h-4 w-4" /> New Quiz
                </button>
              </div>

              <div className="space-y-6">
                {quizzes.map((quiz, qIdx) => (
                  <div key={quiz.id} className={sectionClass}>
                    {/* Quiz header */}
                    <div className="bg-white/[0.03] px-4 py-3 border-b border-white/10 flex items-center justify-between group">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest flex-shrink-0">Quiz {qIdx + 1}</span>
                        <input
                          type="text"
                          value={quiz.title}
                          onChange={(e) => updateQuizTitle(quiz.id, e.target.value)}
                          placeholder="e.g. Module 1 Assessment"
                          className="flex-1 bg-transparent font-semibold text-white text-sm focus:outline-none border-b border-transparent focus:border-violet-500 py-0.5 transition-all min-w-0"
                        />
                      </div>
                      <button
                        onClick={() => deleteQuiz(quiz.id)}
                        className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="p-4 space-y-4">
                      {quiz.questions.map((question, idx) => (
                        <div key={question.id} className="bg-neutral-900 border border-white/10 rounded-xl p-5 relative group hover:border-violet-500/20 transition-colors">
                          <button
                            onClick={() => deleteQuestion(quiz.id, question.id)}
                            className="absolute top-4 right-4 p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>

                          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5 pr-8">
                            <span className="text-xs font-bold text-violet-400 bg-violet-500/10 px-2.5 py-1 rounded-lg flex-shrink-0">Q{idx + 1}</span>
                            <input
                              type="text"
                              value={question.question}
                              onChange={(e) => updateQuestion(quiz.id, question.id, 'question', e.target.value)}
                              placeholder="Enter your question here..."
                              className={inputClass}
                            />
                          </div>

                          <div className="space-y-2.5 sm:pl-10">
                            {['a', 'b', 'c', 'd'].map((opt) => {
                              const optionKey = `option_${opt}` as keyof QuizQuestion;
                              const upperOpt  = opt.toUpperCase();
                              const isCorrect = question.correct_answer === upperOpt;
                              return (
                                <div className="flex items-center gap-3" key={opt}>
                                  <input
                                    type="radio"
                                    name={`correct_${question.id}`}
                                    checked={isCorrect}
                                    onChange={() => updateQuestion(quiz.id, question.id, 'correct_answer', upperOpt)}
                                    className="h-4 w-4 text-violet-600 border-white/20 bg-white/5 cursor-pointer focus:ring-violet-500 focus:ring-offset-0 flex-shrink-0"
                                  />
                                  <input
                                    type="text"
                                    value={question[optionKey] as string}
                                    onChange={(e) => updateQuestion(quiz.id, question.id, optionKey, e.target.value)}
                                    placeholder={`Option ${upperOpt}`}
                                    className={`flex-1 text-sm px-3 py-2 rounded-xl border outline-none transition-all ${
                                      isCorrect
                                        ? 'border-violet-500/40 bg-violet-500/10 text-violet-300 font-medium focus:border-violet-500'
                                        : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20 focus:border-violet-500/50'
                                    }`}
                                  />
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}

                      <button
                        onClick={() => addQuestion(quiz.id)}
                        className="flex items-center justify-center gap-2 w-full py-4 border-2 border-dashed border-white/10 text-slate-500 rounded-xl font-semibold text-sm hover:border-violet-500/40 hover:text-violet-400 hover:bg-violet-500/5 transition-all"
                      >
                        <Plus className="h-4 w-4" /> Add Question
                      </button>
                    </div>
                  </div>
                ))}

                {quizzes.length === 0 && (
                  <div className="text-center py-16 border-2 border-dashed border-white/10 rounded-xl">
                    <HelpCircle className="h-10 w-10 mx-auto text-slate-700 mb-3" />
                    <p className="font-medium text-slate-400 mb-2">No quizzes created yet.</p>
                    <button onClick={addQuiz} className="text-violet-400 hover:text-violet-300 font-semibold text-sm transition-colors">
                      Build your first quiz →
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── TAB 4: PRICING ── */}
          {activeTab === 'pricing' && (
            <div className={cardClass}>
              <h2 className="text-lg font-bold text-white mb-1">Pricing Configuration</h2>
              <p className="text-xs text-slate-500 mb-6 pb-5 border-b border-white/10">Set your course price or offer it for free.</p>

              <div className="space-y-6 max-w-lg">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Paid Course', value: false, Icon: IndianRupee },
                    { label: 'Free Course', value: true,  Icon: Globe       },
                  ].map(({ label, value, Icon }) => (
                    <label
                      key={label}
                      className={`border-2 rounded-xl p-5 cursor-pointer relative transition-all duration-200 ${
                        isFree === value
                          ? 'border-violet-500/60 bg-violet-500/10'
                          : 'border-white/10 bg-white/5 hover:border-white/20'
                      }`}
                    >
                      <input
                        type="radio"
                        name="courseType"
                        className="absolute top-4 right-4 text-violet-600 focus:ring-violet-500 focus:ring-offset-0"
                        checked={isFree === value}
                        onChange={() => { setIsFree(value); if (value) setPrice('0'); }}
                      />
                      <Icon className={`h-6 w-6 mb-3 ${isFree === value ? 'text-violet-400' : 'text-slate-500'}`} />
                      <div className={`font-semibold text-sm ${isFree === value ? 'text-white' : 'text-slate-400'}`}>{label}</div>
                    </label>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Course Price (INR)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <IndianRupee className="h-4 w-4 text-slate-500" />
                    </div>
                    <input
                      type="number"
                      value={isFree ? 0 : price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="1999"
                      disabled={isFree}
                      className={`${inputClass} pl-10 text-lg font-bold ${isFree ? 'opacity-40 cursor-not-allowed' : ''}`}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 5: SETTINGS ── */}
          {activeTab === 'settings' && (
            <div className={`${cardClass} text-center py-24`}>
              <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <Settings className="h-8 w-8 text-slate-500" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Course Settings</h2>
              <p className="text-slate-500 text-sm max-w-sm mx-auto leading-relaxed">
                Configure enrollment limits, certificates, and unpublish options here.
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}