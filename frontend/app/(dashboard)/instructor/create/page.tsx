"use client";
import React, { useState, useRef } from 'react';
import { 
  ArrowLeft, Save, Globe, Info, LayoutList, DollarSign, 
  Settings, UploadCloud, Plus, GripVertical, Trash2, Video, FileText, HelpCircle,
  Loader2, CheckCircle, AlertCircle, ChevronDown, ChevronUp, IndianRupee
} from 'lucide-react';

// --- Curriculum & Quiz Types ---
interface Lesson {
  id: string | number;
  title: string;
  type: string;
  content: string;
  video_url: string;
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
  correct_answer: string; // 'A', 'B', 'C', or 'D'
}

interface Quiz {
  id: string | number;
  title: string;
  questions: QuizQuestion[];
}

export default function CourseCreationPage() {
  const [activeTab, setActiveTab] = useState('basics');
  
  // --- Form State ---
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('Beginner');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('1999');
  const [isFree, setIsFree] = useState(false); // Track if the course is free
  
  // File Upload State
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  // --- Curriculum State ---
  const [curriculum, setCurriculum] = useState<Section[]>([
    {
      id: Date.now(),
      title: 'Introduction',
      lessons: [
        { id: Date.now() + 1, title: 'Welcome to the course', type: 'video', content: '', video_url: '' },
      ]
    }
  ]);

  const [editingLesson, setEditingLesson] = useState<{sectionId: string | number, lessonId: string | number} | null>(null);

  // --- Quiz State ---
  const [quizzes, setQuizzes] = useState<Quiz[]>([
    {
      id: Date.now(),
      title: 'Module 1 Assessment: Basics',
      questions: [
        {
          id: Date.now() + 1,
          question: 'What does HTML stand for?',
          option_a: 'Hyper Text Preprocessor',
          option_b: 'Hyper Text Markup Language',
          option_c: 'Hyper Terminal Motor Language',
          option_d: 'Hyper Tool Multi Language',
          correct_answer: 'B' // Enforcing UPPERCASE for database check constraint
        }
      ]
    }
  ]);

  // --- Curriculum Handlers ---
  const addSection = () => {
    setCurriculum([...curriculum, { id: Date.now(), title: `New Section ${curriculum.length + 1}`, lessons: [] }]);
  };
  const updateSectionTitle = (sectionId: string | number, newTitle: string) => {
    setCurriculum(curriculum.map(s => s.id === sectionId ? { ...s, title: newTitle } : s));
  };
  const deleteSection = (sectionId: string | number) => {
    setCurriculum(curriculum.filter(s => s.id !== sectionId));
    if (editingLesson?.sectionId === sectionId) setEditingLesson(null);
  };
  const addLesson = (sectionId: string | number) => {
    setCurriculum(curriculum.map(s => s.id === sectionId ? { ...s, lessons: [...s.lessons, { id: Date.now(), title: `New Lecture`, type: 'video', content: '', video_url: '' }] } : s));
  };
  const updateLessonTitle = (sectionId: string | number, lessonId: string | number, newTitle: string) => {
    setCurriculum(curriculum.map(s => s.id === sectionId ? { ...s, lessons: s.lessons.map(l => l.id === lessonId ? { ...l, title: newTitle } : l) } : s));
  };
  const updateLessonContent = (sectionId: string | number, lessonId: string | number, field: 'content' | 'video_url', value: string) => {
    setCurriculum(curriculum.map(s => s.id === sectionId ? { ...s, lessons: s.lessons.map(l => l.id === lessonId ? { ...l, [field]: value } : l) } : s));
  };
  const deleteLesson = (sectionId: string | number, lessonId: string | number) => {
    setCurriculum(curriculum.map(s => s.id === sectionId ? { ...s, lessons: s.lessons.filter(l => l.id !== lessonId) } : s));
    if (editingLesson?.lessonId === lessonId) setEditingLesson(null);
  };

  // --- Quiz Handlers ---
  const addQuiz = () => {
    setQuizzes([...quizzes, { id: Date.now(), title: `New Quiz ${quizzes.length + 1}`, questions: [] }]);
  };
  const updateQuizTitle = (quizId: string | number, newTitle: string) => {
    setQuizzes(quizzes.map(q => q.id === quizId ? { ...q, title: newTitle } : q));
  };
  const deleteQuiz = (quizId: string | number) => {
    setQuizzes(quizzes.filter(q => q.id !== quizId));
  };
  const addQuestion = (quizId: string | number) => {
    setQuizzes(quizzes.map(q => q.id === quizId ? { ...q, questions: [...q.questions, { id: Date.now(), question: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_answer: 'A' }] } : q));
  };
  const updateQuestion = (quizId: string | number, questionId: string | number, field: string, value: string) => {
    setQuizzes(quizzes.map(q => q.id === quizId ? { ...q, questions: q.questions.map(question => question.id === questionId ? { ...question, [field]: value } : question) } : q));
  };
  const deleteQuestion = (quizId: string | number, questionId: string | number) => {
    setQuizzes(quizzes.map(q => q.id === quizId ? { ...q, questions: q.questions.filter(question => question.id !== questionId) } : q));
  };

  // --- Image Handling ---
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setThumbnailFile(file);
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  // --- Form Submission ---
  const handlePublish = async () => {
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
      
      // Sending price (0 if free)
      formData.append('price', isFree ? '0' : price);
      
      formData.append('curriculum', JSON.stringify(curriculum));
      formData.append('quizzes', JSON.stringify(quizzes));

      if (thumbnailFile) {
        formData.append('thumbnail', thumbnailFile);
      }

      const response = await fetch('http://localhost:5001/api/courses', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      const responseText = await response.text();
      let result;
      try {
        result = JSON.parse(responseText);
      } catch (parseError) {
        console.error("Backend HTML instead of JSON:", responseText);
        throw new Error(`Backend Error ${response.status}: The server crashed.`);
      }

      if (!response.ok) {
        throw new Error(result.message || result.error || 'Failed to create course');
      }

      setSubmitStatus('success');
      
      // Redirect to dashboard after a short delay so they can see the success message
      setTimeout(() => {
        window.location.href = '/instructor/dashboard';
      }, 1500);

    } catch (error: any) {
      console.error('Submit Error:', error);
      setSubmitStatus('error');
      setErrorMessage(error.message || 'An error occurred while publishing.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
      
      {/* --- TOP ACTION BAR --- */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-8 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => window.location.href = '/instructor/dashboard'} 
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
              <span>Back to Courses</span>
              <span>•</span>
              <span className="text-amber-600 font-medium bg-amber-50 px-2 py-0.5 rounded text-xs">Draft</span>
            </div>
            <h1 className="text-xl font-bold line-clamp-1">Build Your Next Great Course</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={handlePublish}
            disabled={isSubmitting}
            className={`flex items-center gap-2 px-6 py-2 text-white rounded-lg font-bold transition-colors shadow-sm ${
              isSubmitting ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'
            }`}
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Globe className="h-4 w-4" />} 
            {isSubmitting ? 'Publishing...' : 'Publish Course'}
          </button>
        </div>
      </div>

      {/* --- STATUS MESSAGES --- */}
      {submitStatus === 'success' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-6">
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center gap-3">
            <CheckCircle className="h-5 w-5" />
            <p className="font-medium">Course created successfully! Redirecting to your dashboard...</p>
          </div>
        </div>
      )}

      {submitStatus === 'error' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-6">
          <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl flex items-center gap-3">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <p className="font-medium">{errorMessage}</p>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* --- LEFT SIDEBAR (Navigation) --- */}
        <div className="w-full lg:w-64 flex-shrink-0">
          <div className="sticky top-28 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 px-2">Course Setup</h2>
            <nav className="space-y-1">
              {[
                { id: 'basics', label: 'Basic Info', icon: Info },
                { id: 'curriculum', label: 'Curriculum', icon: LayoutList },
                { id: 'quiz', label: 'Quizzes', icon: HelpCircle },
                { id: 'pricing', label: 'Pricing', icon: IndianRupee },
                { id: 'settings', label: 'Settings', icon: Settings },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all text-sm ${
                    activeTab === tab.id 
                      ? 'bg-indigo-50 text-indigo-700' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <tab.icon className={`h-4 w-4 ${activeTab === tab.id ? 'text-indigo-600' : 'text-slate-400'}`} />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* --- MAIN CONTENT AREA --- */}
        <div className="flex-1">
          
          {/* TAB 1: BASIC INFO */}
          {activeTab === 'basics' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
                <h2 className="text-2xl font-bold mb-6 pb-4 border-b border-slate-100">Basic Information</h2>
                
                <div className="space-y-6">
                  {/* Course Title */}
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">Course Title <span className="text-rose-500">*</span></label>
                    <input 
                      type="text" 
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Complete Web Development Bootcamp" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Category & Level */}
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-900 mb-2">Category <span className="text-rose-500">*</span></label>
                      <select 
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:outline-none transition-colors cursor-pointer appearance-none"
                      >
                        <option value="">Select a category...</option>
                        <option value="Web Development">Web Development</option>
                        <option value="Data Science">Data Science</option>
                        <option value="Design">Design</option>
                        <option value="Marketing">Marketing</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-900 mb-2">Level <span className="text-rose-500">*</span></label>
                      <select 
                        value={level}
                        onChange={(e) => setLevel(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:outline-none transition-colors cursor-pointer appearance-none"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                        <option value="All Levels">All Levels</option>
                      </select>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">Detailed Description <span className="text-rose-500">*</span></label>
                    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                      <textarea 
                        rows={6}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="What will students learn in this course?" 
                        className="w-full px-4 py-3 focus:outline-none resize-none"
                      ></textarea>
                    </div>
                  </div>
                </div>
              </div>

              {/* Course Image Upload */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
                <h2 className="text-xl font-bold mb-4">Course Image</h2>
                <div className="flex flex-col sm:flex-row gap-6 items-start">
                  <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/jpeg, image/png, image/gif" className="hidden" />
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full sm:w-1/2 aspect-video bg-slate-100 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center text-slate-500 hover:bg-slate-50 hover:border-indigo-400 transition-colors cursor-pointer group overflow-hidden relative"
                  >
                    {thumbnailPreview ? (
                      <img src={thumbnailPreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <>
                        <UploadCloud className="h-10 w-10 text-slate-400 mb-3 group-hover:text-indigo-500 transition-colors" />
                        <p className="font-medium text-sm text-slate-700">Click to upload image</p>
                      </>
                    )}
                  </div>
                  <div className="flex-1 text-sm text-slate-600 space-y-3">
                    <p>Upload your course image here. It must meet our course image quality standards to be accepted.</p>
                    {thumbnailPreview && (
                      <button onClick={() => { setThumbnailFile(null); setThumbnailPreview(null); }} className="text-rose-500 font-medium hover:text-rose-600 mt-2 block">
                        Remove Image
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CURRICULUM */}
          {activeTab === 'curriculum' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
                <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
                  <h2 className="text-2xl font-bold">Curriculum Builder</h2>
                  <button onClick={addSection} className="flex items-center gap-2 text-indigo-600 font-bold hover:text-indigo-700 text-sm bg-indigo-50 px-3 py-1.5 rounded-lg">
                    <Plus className="h-4 w-4" /> Add Section
                  </button>
                </div>
                
                <div className="space-y-6">
                  {curriculum.map((section, sIdx) => (
                    <div key={section.id} className="border border-slate-200 bg-slate-50 rounded-xl overflow-hidden shadow-sm">
                      <div className="bg-white px-4 py-3 border-b border-slate-200 flex items-center justify-between group">
                        <div className="flex items-center gap-3 flex-1">
                          <span className="text-slate-900 font-bold text-sm">Section {sIdx + 1}:</span>
                          <input 
                            type="text" value={section.title} onChange={(e) => updateSectionTitle(section.id, e.target.value)}
                            className="flex-1 bg-transparent font-bold focus:outline-none focus:border-b-2 focus:border-indigo-600 py-1 transition-all"
                          />
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => deleteSection(section.id)} className="p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500 rounded transition-colors"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>

                      <div className="p-4 space-y-3">
                        {section.lessons.map((lesson, lIdx) => {
                          const isEditing = editingLesson?.sectionId === section.id && editingLesson?.lessonId === lesson.id;
                          return (
                            <div key={lesson.id} className="bg-white border border-slate-200 rounded-xl group hover:border-indigo-300 transition-colors shadow-sm overflow-hidden">
                              <div className="flex items-center gap-3 p-3">
                                <GripVertical className="h-4 w-4 text-slate-400 cursor-move" />
                                {lesson.type === 'video' ? <Video className="h-4 w-4 text-indigo-500" /> : <FileText className="h-4 w-4 text-amber-500" />}
                                <span className="text-slate-900 text-sm font-medium whitespace-nowrap">Lecture {lIdx + 1}:</span>
                                <input 
                                  type="text" value={lesson.title} onChange={(e) => updateLessonTitle(section.id, lesson.id, e.target.value)}
                                  className="flex-1 bg-transparent text-sm focus:outline-none focus:border-b border-indigo-300 transition-all min-w-0"
                                />
                                <div className="flex items-center gap-2">
                                  <button onClick={() => isEditing ? setEditingLesson(null) : setEditingLesson({ sectionId: section.id, lessonId: lesson.id })} className={`text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors ${isEditing ? 'bg-slate-200 text-slate-700' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'}`}>
                                    {isEditing ? 'Close' : 'Edit Content'}
                                    {isEditing ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                                  </button>
                                  <button onClick={() => deleteLesson(section.id, lesson.id)} className="p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500 rounded opacity-0 group-hover:opacity-100 transition-all"><Trash2 className="h-4 w-4" /></button>
                                </div>
                              </div>

                              {isEditing && (
                                <div className="bg-slate-50 border-t border-slate-200 p-4">
                                  <div className="space-y-4 max-w-3xl">
                                    <div>
                                      <label className="block text-xs font-bold text-slate-700 mb-1">Video URL (Optional)</label>
                                      <div className="flex relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Globe className="h-4 w-4 text-slate-400" /></div>
                                        <input 
                                          type="text" placeholder="https://youtube.com/..." value={lesson.video_url} onChange={(e) => updateLessonContent(section.id, lesson.id, 'video_url', e.target.value)}
                                          className="w-full text-sm pl-10 pr-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                                        />
                                      </div>
                                    </div>
                                    <div>
                                      <label className="block text-xs font-bold text-slate-700 mb-1">Lesson Text / Description</label>
                                      <textarea 
                                        rows={3} placeholder="Add reading material or notes..." value={lesson.content} onChange={(e) => updateLessonContent(section.id, lesson.id, 'content', e.target.value)}
                                        className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none transition-all"
                                      />
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                        <div className="mt-4 pt-2">
                          <button onClick={() => addLesson(section.id)} className="flex items-center gap-2 text-sm text-slate-500 font-bold hover:text-indigo-600 transition-colors">
                            <Plus className="h-4 w-4" /> Add Lecture
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {curriculum.length === 0 && (
                    <div className="text-center py-12 text-slate-500 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
                      <LayoutList className="h-10 w-10 mx-auto text-slate-300 mb-3" />
                      <p className="font-medium">Your curriculum is empty.</p>
                      <button onClick={addSection} className="text-indigo-600 font-bold mt-2 hover:underline">Click here to add your first section.</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: QUIZZES */}
          {activeTab === 'quiz' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
                <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
                  <h2 className="text-2xl font-bold">Quiz Builder</h2>
                  <button onClick={addQuiz} className="flex items-center gap-2 text-indigo-600 font-bold hover:text-indigo-700 text-sm bg-indigo-50 px-3 py-1.5 rounded-lg">
                    <Plus className="h-4 w-4" /> New Quiz
                  </button>
                </div>

                <div className="space-y-8">
                  {quizzes.map((quiz, qIdx) => (
                    <div key={quiz.id} className="border border-slate-200 bg-slate-50 rounded-xl overflow-hidden shadow-sm">
                      {/* Quiz Header */}
                      <div className="bg-white px-4 py-3 border-b border-slate-200 flex items-center justify-between group">
                        <div className="flex items-center gap-3 flex-1">
                          <span className="text-slate-900 font-bold text-sm">Quiz {qIdx + 1}:</span>
                          <input 
                            type="text" 
                            value={quiz.title} 
                            onChange={(e) => updateQuizTitle(quiz.id, e.target.value)}
                            placeholder="e.g. Module 1 Assessment"
                            className="font-bold text-slate-900 bg-transparent focus:outline-none focus:border-b-2 focus:border-indigo-600 py-1 w-full sm:w-1/2 transition-all" 
                          />
                        </div>
                        <button onClick={() => deleteQuiz(quiz.id)} className="p-1.5 text-slate-400 hover:text-rose-500 rounded transition-colors opacity-0 group-hover:opacity-100">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      
                      {/* Questions Area */}
                      <div className="p-4 sm:p-6 space-y-6">
                        {quiz.questions.map((question, idx) => (
                          <div key={question.id} className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 shadow-sm relative group">
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => deleteQuestion(quiz.id, question.id)} className="p-1.5 text-slate-400 hover:text-rose-500 rounded bg-slate-50">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                            
                            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5 pr-8">
                              <span className="font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg">Q{idx + 1}.</span>
                              <input 
                                type="text" 
                                value={question.question}
                                onChange={(e) => updateQuestion(quiz.id, question.id, 'question', e.target.value)}
                                placeholder="Enter your question here..." 
                                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors" 
                              />
                            </div>
                            
                            {/* Options */}
                            <div className="space-y-3 pl-0 sm:pl-12">
                              {['a', 'b', 'c', 'd'].map((opt) => {
                                const optionKey = `option_${opt}` as keyof QuizQuestion;
                                const upperOpt = opt.toUpperCase(); // Enforce uppercase A, B, C, D
                                const isCorrect = question.correct_answer === upperOpt; 
                                
                                return (
                                  <div className="flex items-center gap-3" key={opt}>
                                    <input 
                                      type="radio" 
                                      name={`correct_${question.id}`} 
                                      checked={isCorrect}
                                      onChange={() => updateQuestion(quiz.id, question.id, 'correct_answer', upperOpt)} // Sending 'A', 'B', 'C', or 'D'
                                      className="h-4 w-4 text-indigo-600 cursor-pointer focus:ring-indigo-500" 
                                    />
                                    <input 
                                      type="text" 
                                      value={question[optionKey] as string}
                                      onChange={(e) => updateQuestion(quiz.id, question.id, optionKey, e.target.value)}
                                      placeholder={`Option ${upperOpt}`} 
                                      className={`flex-1 text-sm border rounded px-3 py-2 focus:outline-none transition-colors ${
                                        isCorrect ? 'border-indigo-200 bg-indigo-50/50 focus:border-indigo-500 font-medium' : 'border-transparent hover:border-slate-200 focus:border-indigo-500 bg-white'
                                      }`} 
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}

                        <button onClick={() => addQuestion(quiz.id)} className="flex items-center justify-center gap-2 w-full py-4 border-2 border-dashed border-slate-300 text-slate-500 rounded-xl font-bold hover:bg-slate-50 hover:border-indigo-300 hover:text-indigo-600 transition-all">
                          <Plus className="h-5 w-5" /> Add Question
                        </button>
                      </div>
                    </div>
                  ))}

                  {quizzes.length === 0 && (
                    <div className="text-center py-12 text-slate-500 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
                      <HelpCircle className="h-10 w-10 mx-auto text-slate-300 mb-3" />
                      <p className="font-medium">No quizzes created yet.</p>
                      <button onClick={addQuiz} className="text-indigo-600 font-bold mt-2 hover:underline">Click here to build a quiz.</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PRICING */}
          {activeTab === 'pricing' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
                <h2 className="text-2xl font-bold mb-6 pb-4 border-b border-slate-100">Pricing Configuration</h2>
                
                <div className="space-y-6 max-w-xl">
                  <div className="grid grid-cols-2 gap-4">
                    <label className={`border-2 rounded-xl p-4 cursor-pointer relative transition-colors ${!isFree ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 hover:border-slate-300 bg-white'}`}>
                      <input 
                        type="radio" 
                        name="courseType" 
                        className="absolute top-4 right-4 text-indigo-600 focus:ring-indigo-500" 
                        checked={!isFree}
                        onChange={() => setIsFree(false)} 
                      />
                      <IndianRupee className={`h-6 w-6 mb-2 ${!isFree ? 'text-indigo-600' : 'text-slate-400'}`} />
                      <div className="font-bold text-slate-900">Paid Course</div>
                    </label>
                    
                    <label className={`border-2 rounded-xl p-4 cursor-pointer relative transition-colors ${isFree ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 hover:border-slate-300 bg-white'}`}>
                      <input 
                        type="radio" 
                        name="courseType" 
                        className="absolute top-4 right-4 text-indigo-600 focus:ring-indigo-500" 
                        checked={isFree}
                        onChange={() => {
                          setIsFree(true);
                          setPrice('0');
                        }} 
                      />
                      <Globe className={`h-6 w-6 mb-2 ${isFree ? 'text-indigo-600' : 'text-slate-400'}`} />
                      <div className="font-bold text-slate-900">Free Course</div>
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">Course Price (INR)</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <span className="text-slate-500 font-small"><IndianRupee className='h-4 w-4 '/></span>
                      </div>
                      <input 
                        type="number" 
                        value={isFree ? 0 : price} 
                        onChange={(e) => setPrice(e.target.value)} 
                        placeholder="1999" 
                        disabled={isFree}
                        className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none transition-colors text-lg font-bold ${
                          isFree 
                            ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed' 
                            : 'bg-slate-50 border-slate-200 text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-600'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500 text-center py-20">
               <Settings className="h-12 w-12 text-slate-300 mx-auto mb-4" />
               <h2 className="text-2xl font-bold mb-2">Course Settings</h2>
               <p className="text-slate-500">Configure enrollment limits, certificates, and unpublish options here.</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}