import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, MessageSquare, Video, Camera, Calendar, 
  FileText, BookOpen, Timer, Bot, Menu, X, Brain
} from 'lucide-react';
import { useStudyContext } from '../context/StudyContext';
import { cn } from '../lib/utils';
import AICompanion from './AICompanion';

const navItems = [
  { path: '/', label: 'Overview', icon: LayoutDashboard },
  { path: '/chat', label: 'AI Tutor', icon: MessageSquare },
  { path: '/video', label: 'Live Session', icon: Video },
  { path: '/homework', label: 'Photo Solver', icon: Camera },
  { path: '/analysis', label: 'Neural Analysis', icon: Brain },
  { path: '/planner', label: 'Itinerary', icon: Calendar },
  { path: '/practice', label: 'Assessments', icon: FileText },
  { path: '/notes', label: 'Archives', icon: BookOpen },
  { path: '/focus', label: 'Deep Work', icon: Timer },
  { path: '/buddy', label: 'Companion', icon: Bot },
];

export default function Layout() {
  const { profile } = useStudyContext();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen bg-luxury-bg text-luxury-ink font-sans overflow-hidden selection:bg-luxury-ink selection:text-luxury-bg">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-20 border-b border-luxury-border bg-white/80 backdrop-blur-xl z-50 flex items-center justify-between px-8">
        <h1 className="font-serif text-2xl font-semibold tracking-tight">L'Académie</h1>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 -mr-2 text-luxury-ink">
          {isMobileMenuOpen ? <X size={24} strokeWidth={1.5} /> : <Menu size={24} strokeWidth={1.5} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={cn(
        "fixed md:static inset-y-0 left-0 z-40 w-72 2xl:w-80 bg-white border-r border-luxury-border flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:translate-x-0",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Logo */}
        <div className="p-10 border-b border-luxury-border flex items-center justify-center h-32 md:h-40 shrink-0">
          <div className="text-center">
            <h1 className="font-serif text-3xl md:text-4xl tracking-tighter font-bold">L'Académie</h1>
            <p className="micro-label mt-2 opacity-60">Elite AI Systems</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-10 px-8 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsMobileMenuOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-4 px-4 py-3.5 transition-all duration-300 font-display text-[11px] uppercase tracking-[0.2em] font-bold group",
                  isActive 
                    ? "text-luxury-ink translate-x-1" 
                    : "text-luxury-muted hover:text-luxury-ink hover:translate-x-1"
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon size={16} strokeWidth={isActive ? 2 : 1.5} className={cn(
                    "shrink-0 transition-transform group-hover:scale-110",
                    isActive ? "text-luxury-ink" : "text-luxury-muted"
                  )} />
                  {item.label}
                  {isActive && (
                    <div className="ml-auto w-1 h-1 rounded-full bg-luxury-ink" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Profile */}
        <div className="p-8 border-t border-luxury-border shrink-0 bg-luxury-bg/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full border border-luxury-ink/10 flex items-center justify-center text-luxury-ink font-serif text-xl bg-white shadow-sm">
              {profile.name.charAt(0)}
            </div>
            <div>
              <p className="font-display text-[11px] uppercase tracking-widest font-bold text-luxury-ink">{profile.name}</p>
              <p className="font-serif text-xs text-luxury-muted italic mt-0.5">Level {profile.level} Elite</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pt-20 md:pt-0 relative bg-[#FAFAFA]">
        {/* Mobile overlay */}
        {isMobileMenuOpen && (
          <div 
            className="md:hidden fixed inset-0 bg-black/40 backdrop-blur-md z-30"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
        <div className="min-h-full p-8 md:p-16 lg:p-20 2xl:p-32 max-w-[1800px] mx-auto">
          <Outlet />
        </div>
        <AICompanion />
      </main>
    </div>
  );
}
