'use client';

import React from 'react';
import { JobOffer, JobStatus } from '@/lib/types';
import {
  Bookmark,
  MapPin,
  Banknote,
  Smartphone,
  Code2,
  Server,
  Globe,
  Layers,
  Lock,
} from 'lucide-react';

interface JobCardProps {
  job: JobOffer;
  featured?: boolean;
  viewMode?: 'grid' | 'list';
  onStatusChange: (id: string, newStatus: JobStatus) => void;
  onSelect: (job: JobOffer) => void;
}

export function JobCard({
  job,
  featured = false,
  viewMode = 'grid',
  onStatusChange,
  onSelect,
}: JobCardProps) {
  const isApplied = job.status === 'applied';
  const isBookmarked = job.status === 'bookmarked';

  const handleApplyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (job.status !== 'applied') {
      onStatusChange(job.id, 'applied');
    }
    window.open(job.url, '_blank', 'noopener,noreferrer');
  };

  const handleBookmarkToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    onStatusChange(job.id, isBookmarked ? 'new' : 'bookmarked');
  };

  const getCategoryIcon = () => {
    switch (job.category) {
      case 'flutter':
      case 'mobile':
        return Smartphone;
      case 'api':
        return Server;
      case 'web':
        return Code2;
      default:
        return Layers;
    }
  };

  const getIconBoxStyle = () => {
    if (featured) return 'bg-white/20 text-white';
    switch (job.platform) {
      case 'codeur':
        return 'bg-amber-50 text-amber-600';
      case 'freework':
        return 'bg-cyan-50 text-cyan-600';
      case 'hellowork':
        return 'bg-rose-50 text-rose-600';
      case 'meteojob':
        return 'bg-violet-50 text-violet-600';
      case 'works404':
        return 'bg-emerald-50 text-emerald-600';
      default:
        return 'bg-[#F2EFFE] text-[#6344F5]';
    }
  };

  const Icon = getCategoryIcon();

  // Keep up to 3 compact pills matching the reference design
  const pills: string[] = [job.categoryLabel, job.platformLabel];
  if (job.isRemote) pills.push('Remote');
  else if (job.requiresSubscription) pills.push('Abo. requis');

  return (
    <div
      onClick={() => onSelect(job)}
      className={`rounded-xl p-4 transition cursor-pointer flex ${
        viewMode === 'list'
          ? 'flex-col sm:flex-row sm:items-center justify-between gap-4'
          : 'flex-col justify-between'
      } ${
        featured
          ? 'bg-[#6344F5] text-white border border-[#6344F5]'
          : 'bg-white text-slate-900 border border-slate-200/80 hover:border-[#6344F5]/40'
      }`}
    >
      <div className={viewMode === 'list' ? 'flex-1 min-w-0' : ''}>
        {/* Top Row: Icon + Title/Company + Bookmark */}
        <div className="flex items-start justify-between gap-2.5 mb-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${getIconBoxStyle()}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3
                className={`text-sm font-semibold leading-snug line-clamp-1 ${
                  featured ? 'text-white' : 'text-slate-900'
                }`}
              >
                {job.title}
              </h3>
              <p
                className={`text-xs truncate mt-0.5 ${
                  featured ? 'text-white/80' : 'text-slate-500'
                }`}
              >
                {job.company}
              </p>
            </div>
          </div>

          <button
            onClick={handleBookmarkToggle}
            title={isBookmarked ? 'Retirer' : 'Sauvegarder'}
            className={`p-1 rounded-md transition shrink-0 ${
              featured
                ? 'text-white/80 hover:text-white'
                : isBookmarked
                ? 'text-[#6344F5]'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* 3 Pills Row */}
        <div className="flex items-center gap-1.5 flex-wrap mb-3.5">
          {pills.slice(0, 3).map((pill, i) => (
            <span
              key={i}
              className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                featured
                  ? 'bg-white/20 text-white'
                  : 'bg-[#F3F4F8] text-slate-600'
              }`}
            >
              {pill}
            </span>
          ))}
          {job.requiresSubscription && !pills.includes('Abo. requis') && (
            <span
              title="Abonnement Codeur requis"
              className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium ${
                featured
                  ? 'bg-white/20 text-white'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              <Lock className="h-2.5 w-2.5" />
              Abo
            </span>
          )}
        </div>

        {/* Meta Info Lines */}
        <div className="space-y-1.5 mb-4">
          <div className="flex items-center gap-2 text-xs">
            <Banknote
              className={`h-3.5 w-3.5 shrink-0 ${
                featured ? 'text-white/80' : 'text-slate-400'
              }`}
            />
            <span
              className={`font-medium truncate ${
                featured ? 'text-white' : 'text-[#6344F5]'
              }`}
            >
              {job.budget || 'Selon profil / devis'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <MapPin
              className={`h-3.5 w-3.5 shrink-0 ${
                featured ? 'text-white/80' : 'text-slate-400'
              }`}
            />
            <span
              className={`truncate ${
                featured ? 'text-white/90' : 'text-slate-600'
              }`}
            >
              {job.location || 'France'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] pt-0.5">
            <span className={featured ? 'text-white/80' : 'text-slate-500'}>
              {job.relativeDate || 'Récent'}
            </span>
            {job.applicantsCount !== undefined && (
              <>
                <span className={featured ? 'text-white/60' : 'text-slate-400'}>·</span>
                <span
                  className={`font-medium ${
                    featured ? 'text-white underline' : 'text-[#6344F5]'
                  }`}
                >
                  {job.applicantsCount} {job.applicantsCount > 1 ? 'candidats' : 'candidat'}
                </span>
              </>
            )}
            {isApplied && (
              <>
                <span className={featured ? 'text-white/60' : 'text-slate-400'}>·</span>
                <span className={featured ? 'text-white font-semibold' : 'text-emerald-600 font-semibold'}>
                  Postulé
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Footer: 2 Equal Buttons */}
      <div
        className={`grid grid-cols-2 gap-2.5 ${
          viewMode === 'list' ? 'sm:w-56 shrink-0' : 'w-full'
        }`}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelect(job);
          }}
          className={`py-2 px-3 rounded-lg text-xs font-medium transition text-center ${
            featured
              ? 'bg-white/20 hover:bg-white/30 text-white'
              : 'bg-[#F3F4F8] hover:bg-slate-200/80 text-slate-700'
          }`}
        >
          Détails
        </button>

        <button
          onClick={handleApplyClick}
          className={`py-2 px-3 rounded-lg text-xs font-semibold transition text-center ${
            featured
              ? 'bg-white hover:bg-slate-50 text-[#6344F5]'
              : 'bg-[#6344F5] hover:bg-[#5235D6] text-white'
          }`}
        >
          Postuler
        </button>
      </div>
    </div>
  );
}
