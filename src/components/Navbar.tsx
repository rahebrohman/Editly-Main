import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Bookmark, Clock, Image as ImageIcon, Sparkles } from 'lucide-react';

export function Navbar() {
  const navItems = [
    { to: '/', icon: Sparkles, label: 'Discover' },
    { to: '/bookmarks', icon: Bookmark, label: 'Bookmarks' },
    { to: '/recent', icon: Clock, label: 'Recent' },
  ];

  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-neutral-900 p-1.5 rounded-lg text-white group-hover:bg-blue-600 transition-colors">
              <ImageIcon className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-neutral-900">
              Editly
            </span>
          </Link>
          
          <div className="flex items-center gap-1 sm:gap-4">
            {navItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-neutral-100 text-neutral-900'
                      : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
