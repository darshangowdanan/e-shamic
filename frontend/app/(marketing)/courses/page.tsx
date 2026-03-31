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
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // --- DATA STATES ---
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- FILTER STATES ---
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedLevels, setSelectedLevels] = useState<string[]>([]);
  const [priceFilter, setPriceFilter] = useState<'all' | 'paid' | 'free'>('all');
  const [sortBy, setSortBy] = useState('Most Popular');

  // --- FETCH COURSES FROM BACKEND ---
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch('http://localhost:5001/api/courses');
        const result = await response.json();
        
        if (response.ok) {
          // Map backend data to match the UI expectations
          const mappedCourses = result.data.map((c: any) => ({
            id: c.id,
            title: c.title,
            category: c.category || 'Uncategorized',
            level: c.level || 'All Levels',
            // Format image URL properly
            image: c.thumbnail 
              ? (c.thumbnail.startsWith('http') ? c.thumbnail : `http://localhost:5001${c.thumbnail}`)
              : 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=600&h=400',
            // Formatting price to match the UI logic (₹89.99 or Free)
            price: c.price && Number(c.price) > 0 ? `₹${c.price}` : 'Free',
            
            // --- Fallbacks for fields not yet in your database ---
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

  // --- FILTER LOGIC ---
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
      // 1. Search Filter
      const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            course.instructor.toLowerCase().includes(searchQuery.toLowerCase());
      
      // 2. Category Filter
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(course.category);
      
      // 3. Level Filter
      const matchesLevel = selectedLevels.length === 0 || selectedLevels.includes(course.level);
      
      // 4. Price Filter
      const isFree = course.price === 'Free';
      const matchesPrice = priceFilter === 'all' || 
                           (priceFilter === 'free' && isFree) || 
                           (priceFilter === 'paid' && !isFree);

      return matchesSearch && matchesCategory && matchesLevel && matchesPrice;
    })
    .sort((a, b) => {
      if (sortBy === 'Highest Rated') return b.rating - a.rating;
      if (sortBy === 'Price: Low to High') {
        const priceA = a.price === 'Free' ? 0 : parseFloat(a.price.replace('₹', ''));
        const priceB = b.price === 'Free' ? 0 : parseFloat(b.price.replace('₹', ''));
        return priceA - priceB;
      }
      return 0; // Default sorting (Most Popular / Newest)
    });

  // Filter Options Arrays
  const categoryOptions = ['Web Development', 'Data Science', 'Mobile Dev', 'Design', 'Marketing', 'Finance'];
  const levelOptions = ['Beginner', 'Intermediate', 'Advanced'];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
      
      {/* Page Header */}
      <div className="bg-white border-b border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">Browse Courses</h1>
              <p className="text-lg text-slate-600 max-w-2xl">Discover thousands of online courses from top experts. Learn new skills to advance your career.</p>
            </div>
            {/* Main Search Bar */}
            <div className="w-full md:w-96 relative">
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="What do you want to learn?" 
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all shadow-sm"
              />
              <Search className="absolute left-4 top-4 h-6 w-6 text-slate-400" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* --- SIDEBAR FILTERS (Desktop) --- */}
          <div className="hidden lg:block w-1/4 flex-shrink-0">
            <div className="sticky top-24 space-y-8">
              
              {/* Filter Category: Topic */}
              <div>
                <h3 className="text-lg font-bold mb-4 flex items-center justify-between">
                  Categories <ChevronDown className="h-4 w-4 text-slate-500" />
                </h3>
                <div className="space-y-3">
                  {categoryOptions.map((cat) => (
                    <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        checked={selectedCategories.includes(cat)}
                        onChange={() => handleCategoryChange(cat)}
                        className="h-5 w-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer" 
                      />
                      <span className="text-slate-600 group-hover:text-slate-900">{cat}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Filter Category: Level */}
              <div className="pt-6 border-t border-slate-200">
                <h3 className="text-lg font-bold mb-4 flex items-center justify-between">
                  Level <ChevronDown className="h-4 w-4 text-slate-500" />
                </h3>
                <div className="space-y-3">
                  {levelOptions.map((level) => (
                    <label key={level} className="flex items-center gap-3 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        checked={selectedLevels.includes(level)}
                        onChange={() => handleLevelChange(level)}
                        className="h-5 w-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer" 
                      />
                      <span className="text-slate-600 group-hover:text-slate-900">{level}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Filter Category: Price */}
              <div className="pt-6 border-t border-slate-200">
                <h3 className="text-lg font-bold mb-4 flex items-center justify-between">
                  Price <ChevronDown className="h-4 w-4 text-slate-500" />
                </h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="radio" 
                      name="price" 
                      checked={priceFilter === 'all'}
                      onChange={() => setPriceFilter('all')}
                      className="h-5 w-5 border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer" 
                    />
                    <span className="text-slate-600 group-hover:text-slate-900">All</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="radio" 
                      name="price" 
                      checked={priceFilter === 'paid'}
                      onChange={() => setPriceFilter('paid')}
                      className="h-5 w-5 border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer" 
                    />
                    <span className="text-slate-600 group-hover:text-slate-900">Paid</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="radio" 
                      name="price" 
                      checked={priceFilter === 'free'}
                      onChange={() => setPriceFilter('free')}
                      className="h-5 w-5 border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer" 
                    />
                    <span className="text-slate-600 group-hover:text-slate-900">Free</span>
                  </label>
                </div>
              </div>

            </div>
          </div>

          {/* --- MAIN CONTENT AREA --- */}
          <div className="w-full lg:w-3/4">
            
            {/* Toolbar (Mobile Filters, Sort, View Toggle) */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setIsMobileFiltersOpen(true)}
                  className="lg:hidden flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
                >
                  <Filter className="h-4 w-4" /> Filters
                </button>
                <span className="text-slate-500 font-medium">{filteredAndSortedCourses.length} results</span>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500 hidden sm:inline">Sort by:</span>
                  <select 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="border-none bg-slate-50 py-2 pl-3 pr-8 rounded-lg text-slate-700 font-medium focus:ring-2 focus:ring-indigo-600 cursor-pointer"
                  >
                    <option>Most Popular</option>
                    <option>Highest Rated</option>
                    <option>Newest</option>
                    <option>Price: Low to High</option>
                  </select>
                </div>
                
                {/* View Toggles (Grid vs List) */}
                <div className="hidden sm:flex bg-slate-100 p-1 rounded-lg">
                  <button 
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <LayoutGrid className="h-5 w-5" />
                  </button>
                  <button 
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <List className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Course Grid / Loading State */}
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-24 text-slate-500">
                <Loader2 className="h-10 w-10 animate-spin text-indigo-600 mb-4" />
                <p className="font-medium">Loading courses...</p>
              </div>
            ) : filteredAndSortedCourses.length > 0 ? (
              <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'}`}>
                {filteredAndSortedCourses.map((course) => (
                  <a href={`/courses/${course.id}`} key={course.id} className="block group h-full cursor-pointer">
                    <div className={`bg-white rounded-3xl overflow-hidden border border-slate-200 hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all duration-300 flex h-full ${viewMode === 'grid' ? 'flex-col' : 'flex-col sm:flex-row'}`}>
                      {/* Card Image */}
                      <div className={`relative overflow-hidden bg-slate-200 ${viewMode === 'grid' ? 'h-48 w-full' : 'h-48 sm:h-full sm:min-h-[200px] sm:w-64 flex-shrink-0'}`}>
                        <img src={course.image} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold text-slate-900 shadow-sm">
                          {course.category}
                        </div>
                      </div>
                      
                      {/* Card Content */}
                      <div className="p-6 flex flex-col flex-grow">
                        <div className="flex items-center gap-1.5 text-amber-500 mb-3 bg-amber-50 w-max px-2 py-1 rounded-md">
                          <Star className="h-4 w-4 fill-current" />
                          <span className="font-bold text-sm text-slate-900">{course.rating}</span>
                          <span className="text-amber-600/70 text-sm">({course.reviews})</span>
                        </div>
                        
                        <h3 className={`font-bold text-slate-900 group-hover:text-indigo-600 transition-colors mb-2 leading-tight ${viewMode === 'grid' ? 'text-xl line-clamp-2' : 'text-2xl'}`}>
                          {course.title}
                        </h3>
                        <p className="text-slate-500 text-sm mb-5 flex-grow font-medium">By {course.instructor}</p>
                        
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500 mb-6 mt-auto font-medium">
                          <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md"><Clock className="h-4 w-4 text-slate-400" /> {course.duration}</div>
                          <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md"><BookOpen className="h-4 w-4 text-slate-400" /> {course.lessons} Lessons</div>
                          <div className="flex items-center gap-1.5 bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md">{course.level}</div>
                        </div>
                        
                        <div className="pt-5 border-t border-slate-100 flex items-center justify-between mt-auto">
                          <span className={`font-extrabold text-2xl ${course.price === 'Free' ? 'text-emerald-600' : 'text-slate-900'}`}>{course.price}</span>
                          <span className="text-indigo-600 font-bold text-sm opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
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
              <div className="text-center py-24 bg-white rounded-3xl border border-slate-200">
                <Search className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-900 mb-2">No courses found</h3>
                <p className="text-slate-500">Try adjusting your filters or search query.</p>
                <button 
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategories([]);
                    setSelectedLevels([]);
                    setPriceFilter('all');
                  }}
                  className="mt-6 text-indigo-600 font-bold hover:text-indigo-700"
                >
                  Clear all filters
                </button>
              </div>
            )}

            {/* Pagination */}
            {!isLoading && filteredAndSortedCourses.length > 0 && (
              <div className="mt-12 flex items-center justify-center gap-2">
                <button className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 disabled:opacity-50" disabled>
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button className="w-10 h-10 flex items-center justify-center bg-indigo-600 text-white rounded-lg font-bold shadow-md shadow-indigo-200">1</button>
                <button className="w-10 h-10 flex items-center justify-center border border-slate-200 text-slate-600 rounded-lg font-medium hover:bg-slate-50">2</button>
                <button className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50">
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* --- MOBILE FILTERS MODAL --- */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsMobileFiltersOpen(false)}></div>
          <div className="relative ml-auto w-full max-w-xs bg-white h-full shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-bold">Filters</h2>
              <button onClick={() => setIsMobileFiltersOpen(false)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-full">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              
              <div>
                <h3 className="font-bold mb-4">Categories</h3>
                <div className="space-y-3">
                  {categoryOptions.map((cat) => (
                    <label key={cat} className="flex items-center gap-3">
                      <input 
                        type="checkbox" 
                        checked={selectedCategories.includes(cat)}
                        onChange={() => handleCategoryChange(cat)}
                        className="h-5 w-5 rounded border-slate-300 text-indigo-600" 
                      />
                      <span className="text-slate-600">{cat}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-bold mb-4">Level</h3>
                <div className="space-y-3">
                  {levelOptions.map((level) => (
                    <label key={level} className="flex items-center gap-3">
                      <input 
                        type="checkbox" 
                        checked={selectedLevels.includes(level)}
                        onChange={() => handleLevelChange(level)}
                        className="h-5 w-5 rounded border-slate-300 text-indigo-600" 
                      />
                      <span className="text-slate-600">{level}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-bold mb-4">Price</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3">
                    <input type="radio" name="priceMobile" checked={priceFilter === 'all'} onChange={() => setPriceFilter('all')} className="h-5 w-5 border-slate-300 text-indigo-600" />
                    <span className="text-slate-600">All</span>
                  </label>
                  <label className="flex items-center gap-3">
                    <input type="radio" name="priceMobile" checked={priceFilter === 'paid'} onChange={() => setPriceFilter('paid')} className="h-5 w-5 border-slate-300 text-indigo-600" />
                    <span className="text-slate-600">Paid</span>
                  </label>
                  <label className="flex items-center gap-3">
                    <input type="radio" name="priceMobile" checked={priceFilter === 'free'} onChange={() => setPriceFilter('free')} className="h-5 w-5 border-slate-300 text-indigo-600" />
                    <span className="text-slate-600">Free</span>
                  </label>
                </div>
              </div>

            </div>
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex gap-4">
              <button 
                onClick={() => {
                  setSelectedCategories([]);
                  setSelectedLevels([]);
                  setPriceFilter('all');
                }} 
                className="w-1/3 bg-white border border-slate-300 text-slate-700 py-3 rounded-lg font-bold"
              >
                Clear
              </button>
              <button onClick={() => setIsMobileFiltersOpen(false)} className="w-2/3 bg-indigo-600 text-white py-3 rounded-lg font-bold">
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}