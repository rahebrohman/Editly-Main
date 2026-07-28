import React, { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import { Prompt, CategoriesData } from '../types';
import { PromptCard } from '../components/PromptCard';

export function Home() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [categoriesData, setCategoriesData] = useState<CategoriesData | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Pagination
  const [visibleCount, setVisibleCount] = useState(12);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [promptsRes, catsRes] = await Promise.all([
          fetch('/data/prompts.json'),
          fetch('/data/categories.json')
        ]);
        const promptsData = await promptsRes.json();
        const catsData = await catsRes.json();
        
        // Sort prompts by createdAt descending
        promptsData.sort((a: Prompt, b: Prompt) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        
        setPrompts(promptsData);
        setCategoriesData(catsData);
      } catch (error) {
        console.error('Failed to fetch data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredPrompts = prompts.filter(prompt => {
    const matchesSearch = 
      prompt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prompt.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
      prompt.category.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory ? prompt.category.includes(selectedCategory) : true;
    const matchesTag = selectedTag ? prompt.tags.includes(selectedTag) : true;

    return matchesSearch && matchesCategory && matchesTag;
  });

  const featuredPrompts = filteredPrompts.filter(p => p.featured);
  const regularPrompts = filteredPrompts.filter(p => !p.featured);

  const displayPrompts = [
    ...featuredPrompts,
    ...regularPrompts
  ];

  const loadMore = () => setVisibleCount(prev => prev + 12);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-8">
          <div className="h-12 bg-neutral-200 rounded-xl max-w-md w-full"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="aspect-[4/5] bg-neutral-200 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">Prompt Library</h1>
          <p className="text-neutral-500 mt-1">Discover, copy, and create stunning AI edits.</p>
        </div>
        
        <div className="relative max-w-md w-full md:w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-neutral-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2.5 border border-neutral-200 rounded-xl leading-5 bg-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-shadow sm:text-sm"
            placeholder="Search prompts, categories, tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Filters */}
      {categoriesData && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 items-center">
            <Filter className="w-4 h-4 text-neutral-400 mr-2" />
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === null ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }`}
            >
              All
            </button>
            {categoriesData.categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === cat ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-neutral-400 py-1.5 mr-2">Tags:</span>
            <button
              onClick={() => setSelectedTag(null)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                selectedTag === null ? 'bg-blue-100 text-blue-700' : 'bg-neutral-50 text-neutral-500 hover:bg-neutral-100'
              }`}
            >
              Any
            </button>
            {categoriesData.tags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  selectedTag === tag ? 'bg-blue-100 text-blue-700' : 'bg-neutral-50 text-neutral-500 hover:bg-neutral-100'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {displayPrompts.length === 0 ? (
        <div className="text-center py-20 bg-neutral-50 rounded-2xl border border-neutral-100 mt-8">
          <h3 className="text-lg font-medium text-neutral-900">No prompts found</h3>
          <p className="text-neutral-500 mt-1">Try adjusting your search or filters.</p>
          <button 
            onClick={() => { setSearchQuery(''); setSelectedCategory(null); setSelectedTag(null); }}
            className="mt-4 px-4 py-2 bg-white border border-neutral-200 rounded-lg text-sm font-medium hover:bg-neutral-50 transition-colors"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayPrompts.slice(0, visibleCount).map(prompt => (
              <PromptCard key={prompt.id} prompt={prompt} />
            ))}
          </div>
          
          {visibleCount < displayPrompts.length && (
            <div className="flex justify-center pt-8">
              <button
                onClick={loadMore}
                className="px-6 py-3 bg-white border border-neutral-200 rounded-xl text-sm font-medium hover:bg-neutral-50 transition-colors shadow-sm"
              >
                Load More
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
