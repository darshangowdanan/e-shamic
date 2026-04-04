"use client";
import React, { useState, useEffect } from 'react';
import { Search, Filter, Star, Clock, BookOpen, ChevronDown, ChevronLeft, ChevronRight, X, LayoutGrid, List, Loader2 } from 'lucide-react';

interface Course {
  id: number;
  title: string;
  instructor: string;
  rating: number;
  reviews: string;
  duration: string;
  lessons: number;
  price: string;
  category: string;
  level: string;
  image: string;
}

export default function CourseListingPage() {
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [viewMode, setViewMode]                       = useState<'grid' | 'list'>('grid');
  const [courses, setCourses]                         = useState<Course[]>([]);
  const [isLoading, setIsLoading]                     = useState(true);
  const [searchQuery, setSearchQuery]                 = useState('');
  const [selectedCategories, setSelectedCategories]   = useState<string[]>([]);
  const [selectedLevels, setSelectedLevels]           = useState<string[]>([]);
  const [priceFilter, setPriceFilter]                 = useState<'all' | 'paid' | 'free'>('all');
  const [sortBy, setSortBy]                           = useState('Most Popular');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch('http://localhost:5001/api/courses');
        const result = await response.json();
        if (response.ok) {
          const mappedCourses = result.data.map((c: Record<string, unknown>) => ({
            id: c.id,
            title: c.title,
            category: c.category || 'Uncategorized',
            level: c.level || 'All Levels',
            image: c.thumbnail
              ? (String(c.thumbnail).startsWith('http') ? c.thumbnail : `http://localhost:5001${c.thumbnail}`)
              : 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=600&h=400',
            price: c.price && Number(c.price) > 0 ? `₹${c.price}` : 'Free',
            instructor: c.instructor_name || 'Expert Instructor',
            rating: c.rating || 4.5,
            reviews: '1.2k',
            duration: '12h 30m',
            lessons: 24,
          }));
          setCourses(mappedCourses);
        }
      } catch (error) {
        console.error('Error fetching courses:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const handleCategoryChange = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  };

  const handleLevelChange = (level: string) => {
    setSelectedLevels(prev =>
      prev.includes(level) ? prev.filter(l => l !== level) : [...prev, level]
    );
  };

  const filteredAndSortedCourses = courses
    .filter(course => {
      const matchesSearch   = course.title.toLowerCase().includes(searchQuery.toLowerCase()) || course.instructor.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(course.category);
      const matchesLevel    = selectedLevels.length === 0 || selectedLevels.includes(course.level);
      const isFree          = course.price === 'Free';
      const matchesPrice    = priceFilter === 'all' || (priceFilter === 'free' && isFree) || (priceFilter === 'paid' && !isFree);
      return matchesSearch && matchesCategory && matchesLevel && matchesPrice;
    })
    .sort((a, b) => {
      if (sortBy === 'Highest Rated') return b.rating - a.rating;
      if (sortBy === 'Price: Low to High') {
        const priceA = a.price === 'Free' ? 0 : parseFloat(a.price.replace('₹', ''));
        const priceB = b.price === 'Free' ? 0 : parseFloat(b.price.replace('₹', ''));
        return priceA - priceB;
      }
      return 0;
    });

  const categoryOptions = ['Web Development', 'Data Science', 'Mobile Dev', 'Design', 'Marketing', 'Finance'];
  const levelOptions    = ['Beginner', 'Intermediate', 'Advanced'];

  const FilterSidebar = () => (
    <div className="space-y-8">

      {/* Categories */}
      <div>
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center justify-between">
          Categories <ChevronDown className="h-3.5 w-3.5" />
        </h3>
        <div className="space-y-2.5">
          {categoryOptions.map((cat) => (
            <label key={cat} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedCategories.includes(cat)}
                onChange={() => handleCategoryChange(cat)}
                className="h-4 w-4 rounded border-white/20 bg-white/5 text-violet-600 focus:ring-violet-500 focus:ring-offset-0 cursor-pointer"
              />
              <span className="text-sm text-slate-400 group-hover:text-white transition-colors">{cat}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Level */}
      <div className="pt-6 border-t border-white/10">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center justify-between">
          Level <ChevronDown className="h-3.5 w-3.5" />
        </h3>
        <div className="space-y-2.5">
          {levelOptions.map((level) => (
            <label key={level} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedLevels.includes(level)}
                onChange={() => handleLevelChange(level)}
                className="h-4 w-4 rounded border-white/20 bg-white/5 text-violet-600 focus:ring-violet-500 focus:ring-offset-0 cursor-pointer"
              />
              <span className="text-sm text-slate-400 group-hover:text-white transition-colors">{level}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price */}
      <div className="pt-6 border-t border-white/10">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center justify-between">
          Price <ChevronDown className="h-3.5 w-3.5" />
        </h3>
        <div className="space-y-2.5">
          {(['all', 'paid', 'free'] as const).map((p) => (
            <label key={p} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="radio"
                name="price"
                checked={priceFilter === p}
                onChange={() => setPriceFilter(p)}
                className="h-4 w-4 border-white/20 bg-white/5 text-violet-600 focus:ring-violet-500 focus:ring-offset-0 cursor-pointer"
              />
              <span className="text-sm text-slate-400 group-hover:text-white transition-colors capitalize">{p === 'all' ? 'All' : p.charAt(0).toUpperCase() + p.slice(1)}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-950 text-white pb-24">

      {/* Ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-violet-600/8 rounded-full blur-[140px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[300px] bg-violet-800/6 rounded-full blur-[100px]" />
      </div>

      {/* ── PAGE HEADER ── */}
      <div className="relative z-10 bg-neutral-900 border-b border-white/10">
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.025] pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)`,
            backgroundSize: '48px 48px',
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-semibold px-3 py-1.5 rounded-full uppercase tracking-widest mb-4">
                ✦ All Courses
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-3 tracking-tight">Browse Courses</h1>
              <p className="text-slate-400 max-w-xl text-sm leading-relaxed">
                Discover thousands of online courses from top experts. Learn new skills to advance your career.
              </p>
            </div>

            {/* Search */}
            <div className="w-full md:w-96 relative group flex-shrink-0">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-violet-400 transition-colors pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="What do you want to learn?"
                className="w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/10 transition-all duration-200"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── MAIN ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* ── DESKTOP SIDEBAR ── */}
          <div className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-24 bg-neutral-900 border border-white/10 rounded-2xl p-6">
              <h2 className="text-sm font-bold text-white mb-6 flex items-center gap-2">
                <Filter className="h-4 w-4 text-violet-400" /> Filters
              </h2>
              <FilterSidebar />
            </div>
          </div>

          {/* ── COURSES AREA ── */}
          <div className="flex-1 min-w-0">

            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6 bg-neutral-900 border border-white/10 px-4 py-3 rounded-2xl">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setIsMobileFiltersOpen(true)}
                  className="lg:hidden flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 text-sm font-medium transition-all"
                >
                  <Filter className="h-4 w-4" /> Filters
                </button>
                <span className="text-sm text-slate-500 font-medium">
                  <span className="text-white font-bold">{filteredAndSortedCourses.length}</span> results
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 hidden sm:inline uppercase tracking-widest">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-white/5 border border-white/10 text-slate-300 text-sm py-2 pl-3 pr-8 rounded-xl outline-none focus:border-violet-500/50 cursor-pointer"
                  >
                    <option className="bg-neutral-900">Most Popular</option>
                    <option className="bg-neutral-900">Highest Rated</option>
                    <option className="bg-neutral-900">Newest</option>
                    <option className="bg-neutral-900">Price: Low to High</option>
                  </select>
                </div>

                {/* View toggle */}
                <div className="hidden sm:flex bg-white/5 border border-white/10 p-1 rounded-xl">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-500 hover:text-white'}`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded-lg transition-all ${viewMode === 'list' ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-500 hover:text-white'}`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Loading */}
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-32 text-slate-500">
                <Loader2 className="h-10 w-10 animate-spin text-violet-500 mb-4" />
                <p className="text-sm font-medium">Loading courses...</p>
              </div>

            ) : filteredAndSortedCourses.length > 0 ? (
              <div className={`grid gap-5 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'}`}>
                {filteredAndSortedCourses.map((course) => (
                  <a href={`/courses/${course.id}`} key={course.id} className="block group h-full">
                    <div className={`bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden hover:border-white/20 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/40 transition-all duration-300 flex h-full ${viewMode === 'grid' ? 'flex-col' : 'flex-col sm:flex-row'}`}>

                      {/* Image */}
                      <div className={`relative overflow-hidden bg-neutral-800 flex-shrink-0 ${viewMode === 'grid' ? 'h-48 w-full' : 'h-48 sm:h-auto sm:w-64'}`}>
                        <img
                          src={course.image}
                          alt={course.title}
                          className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-white border border-white/10">
                          {course.category}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-5 flex flex-col flex-grow">
                        <div className="flex items-center gap-1.5 mb-3 bg-amber-500/10 w-max px-2.5 py-1 rounded-lg">
                          <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                          <span className="font-bold text-sm text-white">{course.rating}</span>
                          <span className="text-amber-400/60 text-xs">({course.reviews})</span>
                        </div>

                        <h3 className={`font-bold text-white group-hover:text-violet-400 transition-colors mb-1 leading-snug ${viewMode === 'grid' ? 'text-base line-clamp-2' : 'text-lg'}`}>
                          {course.title}
                        </h3>
                        <p className="text-slate-500 text-xs mb-4 flex-grow">By {course.instructor}</p>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-5 mt-auto">
                          <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1.5 rounded-lg">
                            <Clock className="h-3.5 w-3.5" /> {course.duration}
                          </span>
                          <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1.5 rounded-lg">
                            <BookOpen className="h-3.5 w-3.5" /> {course.lessons} Lessons
                          </span>
                          <span className="bg-violet-500/10 text-violet-400 px-2.5 py-1.5 rounded-lg font-medium">
                            {course.level}
                          </span>
                        </div>

                        <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between mt-auto">
                          <span className={`font-extrabold text-xl ${course.price === 'Free' ? 'text-emerald-400' : 'text-white'}`}>
                            {course.price}
                          </span>
                          <span className="text-violet-400 text-sm font-semibold opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                            View Course →
                          </span>
                        </div>
                      </div>
                    </div>
                  </a>
                ))}
              </div>

            ) : (
              /* Empty State */
              <div className="text-center py-32 bg-neutral-900 border border-white/10 rounded-2xl">
                <Search className="h-10 w-10 text-slate-600 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-white mb-2">No courses found</h3>
                <p className="text-slate-500 text-sm mb-6">Try adjusting your filters or search query.</p>
                <button
                  onClick={() => { setSearchQuery(''); setSelectedCategories([]); setSelectedLevels([]); setPriceFilter('all'); }}
                  className="text-violet-400 hover:text-violet-300 font-semibold text-sm transition-colors"
                >
                  Clear all filters
                </button>
              </div>
            )}

            {/* Pagination */}
            {!isLoading && filteredAndSortedCourses.length > 0 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button className="p-2 bg-white/5 border border-white/10 rounded-xl text-slate-500 hover:bg-white/10 hover:text-white disabled:opacity-30 transition-all" disabled>
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button className="w-10 h-10 flex items-center justify-center bg-violet-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-violet-500/20">
                  1
                </button>
                <button className="w-10 h-10 flex items-center justify-center bg-white/5 border border-white/10 text-slate-400 rounded-xl font-medium text-sm hover:bg-white/10 hover:text-white transition-all">
                  2
                </button>
                <button className="p-2 bg-white/5 border border-white/10 rounded-xl text-slate-500 hover:bg-white/10 hover:text-white transition-all">
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── MOBILE FILTERS MODAL ── */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMobileFiltersOpen(false)} />
          <div className="relative ml-auto w-full max-w-xs bg-neutral-900 border-l border-white/10 h-full shadow-2xl flex flex-col">

            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h2 className="text-base font-bold text-white">Filters</h2>
              <button onClick={() => setIsMobileFiltersOpen(false)} className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <FilterSidebar />
            </div>

            <div className="p-4 border-t border-white/10 flex gap-3">
              <button
                onClick={() => { setSelectedCategories([]); setSelectedLevels([]); setPriceFilter('all'); }}
                className="w-1/3 bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white py-3 rounded-xl text-sm font-semibold transition-all"
              >
                Clear
              </button>
              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="w-2/3 bg-violet-600 hover:bg-violet-500 text-white py-3 rounded-xl text-sm font-semibold transition-all hover:shadow-lg hover:shadow-violet-500/30"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}