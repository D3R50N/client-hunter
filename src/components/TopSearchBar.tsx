'use client';

import React from 'react';
import { Briefcase, MapPin, Building2, Wallet, Search } from 'lucide-react';
import { DevCategory, PlatformId } from '@/lib/types';

interface TopSearchBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedPlatform: PlatformId | 'all';
  onSelectPlatform: (p: PlatformId | 'all') => void;
  selectedCategory: DevCategory;
  onSelectCategory: (c: DevCategory) => void;
  remoteOnly: boolean;
  onToggleRemote: (val: boolean) => void;
  onReset: () => void;
  onScan: () => void;
  isScanning: boolean;
}

export function TopSearchBar({
  searchQuery,
  onSearchChange,
  selectedPlatform,
  onSelectPlatform,
  selectedCategory,
  onSelectCategory,
  remoteOnly,
  onToggleRemote,
  onReset,
  onScan,
  isScanning,
}: TopSearchBarProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-3 flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
      {/* Segment 1: Keyword / Search */}
      <div className="flex-1 flex items-center gap-2.5 px-3 py-2 bg-[#F8F8FC] rounded-lg border border-slate-200/60">
        <Briefcase className="h-4 w-4 text-slate-500 shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Flutter, React, Node, API..."
          className="w-full bg-transparent text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
        />
      </div>

      {/* Segment 2: French Site */}
      <div className="lg:w-52 flex items-center gap-2 px-3 py-2 bg-[#F8F8FC] rounded-lg border border-slate-200/60">
        <MapPin className="h-4 w-4 text-slate-500 shrink-0" />
        <select
          value={selectedPlatform}
          onChange={(e) => onSelectPlatform(e.target.value as PlatformId | 'all')}
          className="w-full bg-transparent text-xs sm:text-sm text-slate-700 focus:outline-none cursor-pointer"
        >
          <option value="all">Tous les sites (France)</option>
          <option value="codeur">Codeur.com</option>
          <option value="freework">Freelance-Info</option>
          <option value="hellowork">HelloWork</option>
          <option value="meteojob">Meteojob</option>
          <option value="works404">404Works</option>
        </select>
      </div>

      {/* Segment 3: Remote / Work mode */}
      <div className="lg:w-44 flex items-center gap-2 px-3 py-2 bg-[#F8F8FC] rounded-lg border border-slate-200/60">
        <Building2 className="h-4 w-4 text-slate-500 shrink-0" />
        <select
          value={remoteOnly ? 'remote' : 'all'}
          onChange={(e) => onToggleRemote(e.target.value === 'remote')}
          className="w-full bg-transparent text-xs sm:text-sm text-slate-700 focus:outline-none cursor-pointer"
        >
          <option value="all">Télétravail &amp; Site</option>
          <option value="remote">Télétravail seul</option>
        </select>
      </div>

      {/* Segment 4: Category */}
      <div className="lg:w-48 flex items-center gap-2 px-3 py-2 bg-[#F8F8FC] rounded-lg border border-slate-200/60">
        <Wallet className="h-4 w-4 text-[#6344F5] shrink-0" />
        <select
          value={selectedCategory}
          onChange={(e) => onSelectCategory(e.target.value as DevCategory)}
          className="w-full bg-transparent text-xs sm:text-sm text-[#6344F5] font-medium focus:outline-none cursor-pointer"
        >
          <option value="all">Toutes spécialités</option>
          <option value="flutter">Mobile Flutter</option>
          <option value="mobile">Mobile App</option>
          <option value="web">Web Dev</option>
          <option value="api">API &amp; Backend</option>
        </select>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onReset}
          className="px-4 py-2 rounded-lg text-xs sm:text-sm font-medium text-slate-600 bg-[#F8F8FC] hover:bg-slate-200/70 transition"
        >
          Effacer
        </button>
        <button
          onClick={onScan}
          disabled={isScanning}
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-[#6344F5] hover:bg-[#5235D6] text-white transition"
        >
          <Search className="h-3.5 w-3.5" />
          <span>{isScanning ? 'Scan...' : 'Scanner'}</span>
        </button>
      </div>
    </div>
  );
}
