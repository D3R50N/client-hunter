'use client';

import React from 'react';
import {
  Briefcase,
  Home,
  Search,
  Building2,
  ClipboardCheck,
  Bookmark,
  RefreshCw,
  Bell,
  User,
} from 'lucide-react';
import { JobStatus } from '@/lib/types';

interface HeaderProps {
  onScan: () => void;
  isScanning: boolean;
  lastScanAt: string | null;
  activeTab: 'jobs' | 'applied' | 'bookmarked';
  onSelectTab: (tab: 'jobs' | 'applied' | 'bookmarked') => void;
  onStatusFilter: (status: JobStatus | 'all') => void;
  newCount: number;
}

export function Header({
  onScan,
  isScanning,
  lastScanAt,
  activeTab,
  onSelectTab,
  onStatusFilter,
  newCount,
}: HeaderProps) {
  const formatLastScan = (dateStr: string | null) => {
    if (!dateStr) return 'Jamais';
    return new Date(dateStr).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const navItems: Array<{
    id: 'jobs' | 'bookmarked' | 'applied';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    status: JobStatus | 'all';
  }> = [
    { id: 'jobs', label: 'Offres', icon: Search, status: 'all' },
    { id: 'bookmarked', label: 'Favoris', icon: Bookmark, status: 'bookmarked' },
    { id: 'applied', label: 'Candidatures', icon: ClipboardCheck, status: 'applied' },
  ];

  return (
    <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="h-9 w-9 rounded-lg bg-[#6344F5] flex items-center justify-center text-white">
            <Briefcase className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold text-[#6344F5] tracking-tight">
            TalentDev
          </span>
        </div>

        {/* Center: Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          <button
            onClick={() => {
              onSelectTab('jobs');
              onStatusFilter('all');
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition"
          >
            <Home className="h-4 w-4" />
            <span>Accueil</span>
          </button>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  onStatusFilter(item.status);
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#F2EFFE] text-[#6344F5]'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-500">
            <Building2 className="h-4 w-4" />
            <span>5 Sites FR</span>
          </div>
        </nav>

        {/* Right: Scan button & Profile */}
        <div className="flex items-center gap-3">
          <button
            onClick={onScan}
            disabled={isScanning}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
              isScanning
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-[#6344F5] hover:bg-[#5235D6] text-white'
            }`}
          >
            <RefreshCw className={`h-4 w-4 ${isScanning ? 'animate-spin' : ''}`} />
            <span>{isScanning ? 'Scan en cours...' : 'Lancer le scan'}</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
            <div
              className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              title={`Dernier scan : ${formatLastScan(lastScanAt)}`}
            >
              <Bell className="h-4 w-4" />
              {newCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#6344F5]" />
              )}
            </div>
            <div className="flex items-center gap-2 pl-1">
              <div className="h-8 w-8 rounded-full bg-[#F2EFFE] text-[#6344F5] flex items-center justify-center">
                <User className="h-4 w-4" />
              </div>
              <span className="text-xs font-medium text-slate-700 hidden lg:inline">
                Scan : {formatLastScan(lastScanAt)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
