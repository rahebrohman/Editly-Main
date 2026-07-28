import React, { useState, useEffect } from 'react';
import { Prompt } from '../types';
import { PromptCard } from '../components/PromptCard';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Bookmarks() {
  const [bookmarks] = useLocalStorage<string[]>('editly_bookmarks', []);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrompts = async () => {
      try {
        const res = await fetch('/data/prompts.json');
        const data: Prompt[] = await res.json();
        const savedPrompts = data.filter(p => bookmarks.includes(p.id));
        setPrompts(savedPrompts);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPrompts();
  }, [bookmarks]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center text-neutral-500">
        Loading...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-neutral-100 p-2.5 rounded-xl">
          <Bookmark className="w-6 h-6 text-neutral-900" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">Saved Prompts</h1>
          <p className="text-neutral-500 mt-1">Your collection of favorite editing prompts.</p>
        </div>
      </div>

      {prompts.length === 0 ? (
        <div className="text-center py-24 bg-neutral-50 rounded-2xl border border-neutral-100 mt-8">
          <Bookmark className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-neutral-900 mb-2">No bookmarks yet</h3>
          <p className="text-neutral-500 mb-6">Discover amazing prompts and save them for later.</p>
          <Link to="/" className="px-6 py-3 bg-neutral-900 text-white rounded-xl font-medium hover:bg-neutral-800 transition-colors">
            Explore Prompts
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {prompts.map(prompt => (
            <PromptCard key={prompt.id} prompt={prompt} />
          ))}
        </div>
      )}
    </div>
  );
}
