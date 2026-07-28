import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Copy, Download, Share2, ArrowLeft, Bookmark } from 'lucide-react';
import { Prompt } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useToast } from '../components/Toast';
import { BeforeAfter } from '../components/BeforeAfter';
import { PromptCard } from '../components/PromptCard';

export function PromptDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [related, setRelated] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  
  const [bookmarks, setBookmarks] = useLocalStorage<string[]>('editly_bookmarks', []);
  const [recent, setRecent] = useLocalStorage<string[]>('editly_recent', []);
  const { addToast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await fetch('/data/prompts.json');
        const data: Prompt[] = await res.json();
        const found = data.find(p => p.id === id);
        
        if (found) {
          setPrompt(found);
          setError(false);
          
          // Track recently viewed
          setRecent(prev => {
            const filtered = prev.filter(pid => pid !== found.id);
            return [found.id, ...filtered].slice(0, 30);
          });

          // Find related (matching category or tag)
          const relatedPrompts = data.filter(p => 
            p.id !== found.id && 
            (p.category.some(c => found.category.includes(c)) || p.tags.some(t => found.tags.includes(t)))
          ).slice(0, 4);
          setRelated(relatedPrompts);
        } else {
          setError(true);
        }
      } catch (err) {
        console.error(err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    window.scrollTo(0, 0);
  }, [id, setRecent]);

  const isBookmarked = prompt ? bookmarks.includes(prompt.id) : false;

  const toggleBookmark = () => {
    if (!prompt) return;
    if (isBookmarked) {
      setBookmarks(bookmarks.filter((bid) => bid !== prompt.id));
      addToast('Removed from bookmarks');
    } else {
      setBookmarks([...bookmarks, prompt.id]);
      addToast('Added to bookmarks');
    }
  };

  const copyPrompt = () => {
    if (!prompt) return;
    navigator.clipboard.writeText(prompt.prompt);
    addToast('Prompt copied to clipboard!');
  };

  const shareLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: prompt?.title,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Share canceled or failed', err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      addToast('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse">
        <div className="h-8 bg-neutral-200 rounded w-1/3 mb-8"></div>
        <div className="aspect-video bg-neutral-200 rounded-2xl mb-8"></div>
        <div className="space-y-4">
          <div className="h-4 bg-neutral-200 rounded w-full"></div>
          <div className="h-4 bg-neutral-200 rounded w-5/6"></div>
        </div>
      </div>
    );
  }

  if (error || !prompt) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-neutral-900 mb-2">Prompt not found</h2>
        <p className="text-neutral-500 mb-6">The prompt you are looking for doesn't exist or has been removed.</p>
        <button onClick={() => navigate('/')} className="px-6 py-3 bg-neutral-900 text-white rounded-xl font-medium hover:bg-neutral-800 transition-colors">
          Return Home
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-500">
      <button onClick={() => navigate(-1)} className="flex items-center text-neutral-500 hover:text-neutral-900 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </button>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="flex flex-wrap gap-2 mb-3">
            {prompt.category.map((c) => (
              <span key={c} className="text-xs font-bold uppercase tracking-wider text-neutral-500 bg-neutral-100 px-2.5 py-1 rounded-sm">
                {c}
              </span>
            ))}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-neutral-900 tracking-tight">{prompt.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={shareLink}
            className="p-2.5 bg-white border border-neutral-200 text-neutral-600 rounded-xl hover:bg-neutral-50 transition-colors"
            title="Share"
          >
            <Share2 className="w-5 h-5" />
          </button>
          <button 
            onClick={toggleBookmark}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-colors ${
              isBookmarked 
                ? 'bg-neutral-900 border-neutral-900 text-white' 
                : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            <Bookmark className="w-5 h-5" fill={isBookmarked ? 'currentColor' : 'none'} />
            <span className="font-medium">{isBookmarked ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>

      {/* Hero Visual */}
      <div className="mb-12">
        <BeforeAfter before={prompt.beforeImage} after={prompt.afterImage} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
        <div className="md:col-span-2 space-y-10">
          {/* Instructions */}
          <section>
            <h2 className="text-xl font-bold text-neutral-900 mb-4">Instructions</h2>
            <ol className="space-y-4 counter-reset-step">
              {prompt.instructions.map((instruction, idx) => (
                <li key={idx} className="flex gap-4 items-start">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
                    {idx + 1}
                  </span>
                  <span className="text-neutral-700 leading-relaxed pt-1">
                    {instruction}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {/* The Prompt Text */}
          <section>
            <h2 className="text-xl font-bold text-neutral-900 mb-4">AI Prompt</h2>
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl -z-10"></div>
              <div className="bg-white/60 backdrop-blur-sm border border-blue-100 p-6 rounded-2xl shadow-sm">
                <p className="text-neutral-800 font-medium text-lg leading-relaxed mb-6 font-serif">
                  "{prompt.prompt}"
                </p>
                <button 
                  onClick={copyPrompt}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-neutral-900 text-white rounded-xl font-medium hover:bg-neutral-800 transition-colors shadow-sm"
                >
                  <Copy className="w-5 h-5" />
                  Copy Prompt
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          {/* References */}
          {prompt.references.length > 0 && (
            <section className="bg-neutral-50 border border-neutral-100 rounded-2xl p-6">
              <h3 className="font-bold text-neutral-900 mb-4">Reference Materials</h3>
              <ul className="space-y-3">
                {prompt.references.map((ref, idx) => (
                  <li key={idx}>
                    <a 
                      href={ref.download} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between p-3 bg-white border border-neutral-200 rounded-xl hover:border-blue-300 hover:shadow-sm transition-all"
                    >
                      <div>
                        <p className="font-medium text-sm text-neutral-900 group-hover:text-blue-600 transition-colors">{ref.name}</p>
                        <p className="text-xs text-neutral-500 capitalize">{ref.type}</p>
                      </div>
                      <Download className="w-4 h-4 text-neutral-400 group-hover:text-blue-600 transition-colors" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Tags */}
          <section>
            <h3 className="font-bold text-neutral-900 mb-4">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {prompt.tags.map(t => (
                <Link key={t} to={`/?tag=${t}`} className="px-3 py-1.5 bg-neutral-100 text-neutral-600 text-sm rounded-lg hover:bg-neutral-200 transition-colors">
                  #{t}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Related Prompts */}
      {related.length > 0 && (
        <section className="mt-20 pt-12 border-t border-neutral-200">
          <h2 className="text-2xl font-bold text-neutral-900 mb-6">You might also like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map(r => (
              <PromptCard key={r.id} prompt={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
