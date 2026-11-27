'use client';

import React, { useState } from 'react';
import { ChevronUp, ChevronDown, Check } from 'lucide-react';
import { DevCategory, JobStatus, PlatformId } from '@/lib/types';

interface SidebarFiltersProps {
  sortBy: 'date' | 'budget' | 'applicants';
  onSortChange: (sort: 'date' | 'budget' | 'applicants') => void;
  selectedCategory: DevCategory;
  onSelectCategory: (cat: DevCategory) => void;
  selectedPlatform: PlatformId | 'all';
  onSelectPlatform: (p: PlatformId | 'all') => void;
  selectedStatus: JobStatus | 'all';
  onSelectStatus: (s: JobStatus | 'all') => void;
  remoteOnly: boolean;
  onToggleRemote: (val: boolean) => void;
  noSubOnly: boolean;
  onToggleNoSub: (val: boolean) => void;
  onReset: () => void;
}

function GreenCheckbox({
  checked,
  label,
  onClick,
}: {
  checked: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-2.5 py-1 text-left group"
    >
      <span
        className={`h-4 w-4 rounded flex items-center justify-center border transition shrink-0 ${
          checked
            ? 'bg-[#22C55E] border-[#22C55E] text-white'
            : 'bg-white border-slate-300 group-hover:border-slate-400'
        }`}
      >
        {checked && <Check className="h-3 w-3 stroke-[3]" />}
      </span>
      <span
        className={`text-xs transition ${
          checked ? 'font-semibold text-slate-900' : 'text-slate-600 group-hover:text-slate-900'
        }`}
      >
        {label}
      </span>
    </button>
  );
}

function AccordionSection({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t border-slate-100 pt-3 pb-1">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-xs font-semibold text-slate-800 mb-2"
      >
        <span>{title}</span>
        {open ? (
          <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
        )}
      </button>
      {open && <div className="space-y-1">{children}</div>}
    </div>
  );
}

export function SidebarFilters({
  sortBy,
  onSortChange,
  selectedCategory,
  onSelectCategory,
  selectedPlatform,
  onSelectPlatform,
  selectedStatus,
  onSelectStatus,
  remoteOnly,
  onToggleRemote,
  noSubOnly,
  onToggleNoSub,
  onReset,
}: SidebarFiltersProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <aside className="order-2 lg:order-1 w-full lg:w-60 shrink-0 space-y-3 lg:sticky lg:top-0 lg:self-start lg:max-h-full lg:overflow-y-auto scrollbar-none">
      <div className="flex items-center justify-between px-1">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="flex items-center gap-1.5 text-sm font-bold text-slate-900 lg:pointer-events-none"
        >
          <span>Filtres</span>
          <span className="lg:hidden text-slate-500">
            {mobileOpen ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </span>
        </button>
        <button
          onClick={onReset}
          className="text-xs font-medium text-[#6344F5] hover:underline"
        >
          Tout effacer
        </button>
      </div>

      <div
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } lg:block bg-white rounded-xl border border-slate-200/80 p-4 space-y-3`}
      >
        {/* Sort By */}
        <div className="pb-1">
          <div className="text-xs font-semibold text-slate-800 mb-2">
            Trier par
          </div>
          <div className="space-y-1">
            <GreenCheckbox
              checked={sortBy === 'date'}
              label="Plus récentes"
              onClick={() => onSortChange('date')}
            />
            <GreenCheckbox
              checked={sortBy === 'applicants'}
              label="Moins de candidats"
              onClick={() => onSortChange('applicants')}
            />
            <GreenCheckbox
              checked={sortBy === 'budget'}
              label="Budget / TJM"
              onClick={() => onSortChange('budget')}
            />
          </div>
        </div>

        {/* Spécialité */}
        <AccordionSection title="Spécialité">
          <GreenCheckbox
            checked={selectedCategory === 'all'}
            label="Toutes"
            onClick={() => onSelectCategory('all')}
          />
          <GreenCheckbox
            checked={selectedCategory === 'flutter'}
            label="Mobile Flutter"
            onClick={() => onSelectCategory('flutter')}
          />
          <GreenCheckbox
            checked={selectedCategory === 'mobile'}
            label="Mobile App"
            onClick={() => onSelectCategory('mobile')}
          />
          <GreenCheckbox
            checked={selectedCategory === 'web'}
            label="Développement Web"
            onClick={() => onSelectCategory('web')}
          />
          <GreenCheckbox
            checked={selectedCategory === 'api'}
            label="API & Backend"
            onClick={() => onSelectCategory('api')}
          />
        </AccordionSection>

        {/* Sites */}
        <AccordionSection title="Sites">
          <GreenCheckbox
            checked={selectedPlatform === 'all'}
            label="Tous les sites"
            onClick={() => onSelectPlatform('all')}
          />
          <GreenCheckbox
            checked={selectedPlatform === 'codeur'}
            label="Codeur.com"
            onClick={() => onSelectPlatform('codeur')}
          />
          <GreenCheckbox
            checked={selectedPlatform === 'freework'}
            label="Freelance-Info"
            onClick={() => onSelectPlatform('freework')}
          />
          <GreenCheckbox
            checked={selectedPlatform === 'hellowork'}
            label="HelloWork"
            onClick={() => onSelectPlatform('hellowork')}
          />
          <GreenCheckbox
            checked={selectedPlatform === 'meteojob'}
            label="Meteojob"
            onClick={() => onSelectPlatform('meteojob')}
          />
          <GreenCheckbox
            checked={selectedPlatform === 'works404'}
            label="404Works"
            onClick={() => onSelectPlatform('works404')}
          />
        </AccordionSection>

        {/* Statut & Mode */}
        <AccordionSection title="Statut &amp; Accès">
          <GreenCheckbox
            checked={selectedStatus === 'all'}
            label="Toutes les offres"
            onClick={() => onSelectStatus('all')}
          />
          <GreenCheckbox
            checked={selectedStatus === 'new'}
            label="Nouvelles"
            onClick={() => onSelectStatus('new')}
          />
          <GreenCheckbox
            checked={selectedStatus === 'bookmarked'}
            label="Favoris"
            onClick={() => onSelectStatus('bookmarked')}
          />
          <GreenCheckbox
            checked={selectedStatus === 'applied'}
            label="Postulées"
            onClick={() => onSelectStatus('applied')}
          />
          <GreenCheckbox
            checked={remoteOnly}
            label="Télétravail seul"
            onClick={() => onToggleRemote(!remoteOnly)}
          />
          <GreenCheckbox
            checked={noSubOnly}
            label="Sans abonnement"
            onClick={() => onToggleNoSub(!noSubOnly)}
          />
        </AccordionSection>
      </div>
    </aside>
  );
}
