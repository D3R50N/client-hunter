'use client';

import React from 'react';
import { PlatformId, DevCategory, JobStatus } from '@/lib/types';
import { Filter, Globe, ArrowUpDown, Sparkles, Smartphone, Code, Server } from 'lucide-react';

interface JobFiltersProps {
  selectedPlatform: PlatformId | 'all';
  onSelectPlatform: (p: PlatformId | 'all') => void;
  selectedCategory: DevCategory;
  onSelectCategory: (c: DevCategory) => void;
  selectedStatus: JobStatus | 'all';
  onSelectStatus: (s: JobStatus | 'all') => void;
  remoteOnly: boolean;
  onToggleRemote: () => void;
  sortBy: 'date' | 'budget';
  onSortChange: (sort: 'date' | 'budget') => void;
  totalFiltered: number;
}

export function JobFilters({
  selectedPlatform,
  onSelectPlatform,
  selectedCategory,
  onSelectCategory,
  selectedStatus,
  onSelectStatus,
  remoteOnly,
  onToggleRemote,
  sortBy,
  onSortChange,
  totalFiltered,
}: JobFiltersProps) {
  const categories: Array<{ id: DevCategory; label: string; icon?: React.ComponentType<{ className?: string }> }> = [
    { id: 'all', label: 'Toutes catégories' },
    { id: 'flutter', label: 'Mobile Flutter', icon: Sparkles },
    { id: 'mobile', label: 'Mobile App', icon: Smartphone },
    { id: 'web', label: 'Développement Web', icon: Code },
    { id: 'api', label: 'API & Backend', icon: Server },
  ];

  const platforms: Array<{ id: PlatformId | 'all'; label: string }> = [
    { id: 'all', label: 'Tous les sites français' },
    { id: 'codeur', label: 'Codeur.com' },
    { id: 'freework', label: 'Freelance-Info' },
    { id: 'hellowork', label: 'HelloWork' },
    { id: 'meteojob', label: 'Meteojob' },
    { id: 'works404', label: '404Works' },
  ];

  const statuses: Array<{ id: JobStatus | 'all'; label: string }> = [
    { id: 'all', label: 'Tous les statuts' },
    { id: 'new', label: 'Nouvelles' },
    { id: 'bookmarked', label: 'Favoris' },
    { id: 'applied', label: 'Postulées' },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3.5">
      {/* Category selector row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-xs font-semibold text-slate-500 mr-1 shrink-0">
          Spécialité :
        </span>
        {categories.map((c) => {
          const Icon = c.icon;
          const isActive = selectedCategory === c.id;
          return (
            <button
              key={c.id}
              onClick={() => onSelectCategory(c.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                isActive
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {Icon && <Icon className="h-3.5 w-3.5" />}
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>

      {/* Platform & Status filter row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-slate-500 mr-1">
            Source FR :
          </span>
          {platforms.map((p) => {
            const isActive = selectedPlatform === p.id;
            return (
              <button
                key={p.id}
                onClick={() => onSelectPlatform(p.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition ${
                  isActive
                    ? 'bg-slate-800 text-white border-slate-800'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {p.label}
              </button>
            );
          })}

          <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block" />

          {statuses.map((s) => {
            const isActive = selectedStatus === s.id;
            return (
              <button
                key={s.id}
                onClick={() => onSelectStatus(s.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition ${
                  isActive
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        {/* Remote & Sorting */}
        <div className="flex items-center justify-between md:justify-end gap-2.5">
          <button
            onClick={onToggleRemote}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition ${
              remoteOnly
                ? 'bg-purple-50 text-purple-700 border-purple-300'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Globe className="h-3 w-3" />
            <span>Télétravail</span>
          </button>

          <div className="flex items-center gap-1 text-xs text-slate-600">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as 'date' | 'budget')}
              className="bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
            >
              <option value="date">Plus récentes</option>
              <option value="budget">Budget / TJM</option>
            </select>
          </div>
        </div>
      </div>

      <div className="text-xs text-slate-500 pt-1 flex items-center justify-between">
        <span>
          <strong className="text-slate-800">{totalFiltered}</strong> offres de projets trouvées sur sites français
        </span>
      </div>
    </div>
  );
}
