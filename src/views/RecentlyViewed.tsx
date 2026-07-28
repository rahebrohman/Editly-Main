import React, { useState, useEffect } from 'react';
import { Prompt } from '../types';
import { PromptCard } from '../components/PromptCard';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Clock, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '../components/Toast';

export function RecentlyViewed() {
  const [recent, setRecent] = useLocalStorage<string[]>('editly_recent', []);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    const fetchPrompts = async () => {
      try {
        const res = await fetch('/data/prompts.json');
        const data: Prompt[] = await res.json();
        
        // Preserve order from recent array
        const recentPrompts = recent
          .map(id => data.find(p => p.id === id))
          .filter((p): p is Prompt => p !== undefined);
          
        setPrompts(recentPrompts);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPrompts();
  }, [recent]);

  const clearHistory = () => {
    setRecent([]);
    addToast('History cleared');
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center text-neutral-500">
        Loading...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="bg-neutral-100 p-2.5 rounded-xl">
            <Clock className="w-6 h-6 text-neutral-900" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">Recently Viewed</h1>
            <p className="text-neutral-500 mt-1">Pick up right where you left off.</p>
          </div>
        </div>
        
        {prompts.length > 0 && (
          <button 
            onClick={clearHistory}
            className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Clear History
          </button>
        )}
      </div>

      {prompts.length === 0 ? (
        <div className="text-center py-24 bg-neutral-50 rounded-2xl border border-neutral-100 mt-8">
          <Clock className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-neutral-900 mb-2">No history</h3>
          <p className="text-neutral-500 mb-6">You haven't viewed any prompts recently.</p>
          <Link to="/" className="px-6 py-3 bg-neutral-900 text-white rounded-xl font-medium hover:bg-neutral-800 transition-colors">
            Start Exploring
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
