import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Sparkles, Image as ImageIcon } from 'lucide-react';
import { Prompt } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useToast } from './Toast';

export function PromptCard({ prompt, ...props }: { prompt: Prompt; [key: string]: any }) {
  const [bookmarks, setBookmarks] = useLocalStorage<string[]>('editly_bookmarks', []);
  const [isHovered, setIsHovered] = useState(false);
  const { addToast } = useToast();

  const isBookmarked = bookmarks.includes(prompt.id);

  const toggleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isBookmarked) {
      setBookmarks(bookmarks.filter((id) => id !== prompt.id));
      addToast('Removed from bookmarks');
    } else {
      setBookmarks([...bookmarks, prompt.id]);
      addToast('Added to bookmarks');
    }
  };

  return (
    <Link 
      to={`/prompt/${prompt.id}`} 
      className="group block relative overflow-hidden rounded-2xl bg-white border border-neutral-200 shadow-sm hover:shadow-md transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-neutral-100">
        <img
          src={isHovered ? prompt.afterImage : prompt.beforeImage}
          alt={prompt.title}
          loading="lazy"
          className="w-full h-full object-cover transition-opacity duration-300"
        />
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {prompt.featured && (
            <span className="inline-flex items-center gap-1 bg-yellow-400/90 text-yellow-950 px-2 py-1 rounded-md text-xs font-bold backdrop-blur-sm shadow-sm">
              <Sparkles className="w-3 h-3" />
              Featured
            </span>
          )}
          <span className="inline-flex items-center gap-1 bg-black/60 text-white px-2 py-1 rounded-md text-xs font-medium backdrop-blur-sm">
            {isHovered ? 'After' : 'Before'}
          </span>
        </div>

        {/* Action Button */}
        <button
          onClick={toggleBookmark}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-colors shadow-sm ${
            isBookmarked 
              ? 'bg-neutral-900 text-white' 
              : 'bg-white/80 text-neutral-600 hover:bg-white hover:text-neutral-900'
          }`}
          aria-label="Toggle Bookmark"
        >
          <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="p-4">
        <div className="flex flex-wrap gap-1 mb-2">
          {prompt.category.map((c) => (
            <span key={c} className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded-sm">
              {c}
            </span>
          ))}
        </div>
        <h3 className="font-semibold text-neutral-900 leading-tight mb-1 group-hover:text-blue-600 transition-colors line-clamp-1">
          {prompt.title}
        </h3>
        <p className="text-sm text-neutral-500 line-clamp-2">
          {prompt.prompt}
        </p>
      </div>
    </Link>
  );
}
