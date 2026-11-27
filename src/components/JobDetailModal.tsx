'use client';

import React from 'react';
import { JobOffer, JobStatus } from '@/lib/types';
import {
  X,
  ExternalLink,
  Bookmark,
  CheckCircle,
  Building2,
  MapPin,
  Calendar,
  Banknote,
  Globe,
  Share2,
  Users,
  Lock,
} from 'lucide-react';

interface JobDetailModalProps {
  job: JobOffer | null;
  onClose: () => void;
  onStatusChange: (id: string, newStatus: JobStatus) => void;
}

export function JobDetailModal({
  job,
  onClose,
  onStatusChange,
}: JobDetailModalProps) {
  if (!job) return null;

  const isApplied = job.status === 'applied';
  const isBookmarked = job.status === 'bookmarked';

  const handleApply = () => {
    if (!isApplied) {
      onStatusChange(job.id, 'applied');
    }
    window.open(job.url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(job.url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-start justify-between gap-4 bg-slate-50">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-800 border border-blue-200">
                {job.platformLabel}
              </span>
              {job.isRemote && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200">
                  <Globe className="h-3 w-3" />
                  Remote
                </span>
              )}
              {isApplied && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-300">
                  <CheckCircle className="h-3 w-3" />
                  Postulé
                </span>
              )}
              {job.requiresSubscription && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
                  <Lock className="h-3 w-3" />
                  Abonnement Codeur requis
                </span>
              )}
            </div>

            <h2 className="text-xl font-bold text-slate-900 leading-snug">
              {job.title}
            </h2>

            <div className="flex items-center gap-4 text-xs text-slate-600 mt-2 flex-wrap">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                {job.company}
              </span>

              {job.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {job.location}
                </span>
              )}

              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                {new Date(job.publishedAt).toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>

              {job.applicantsCount !== undefined && (
                <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                  <Users className="h-3.5 w-3.5 text-slate-400" />
                  {job.applicantsCount} {job.applicantsCount > 1 ? 'offres déposées' : 'offre déposée'}
                </span>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm text-slate-700">
          {job.budget && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200">
              <Banknote className="h-5 w-5 text-emerald-600 shrink-0" />
              <div>
                <div className="text-xs font-medium text-emerald-700">
                  Budget / Rémunération
                </div>
                <div className="text-base font-bold">{job.budget}</div>
              </div>
            </div>
          )}

          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Compétences requises
            </h4>
            <div className="flex flex-wrap gap-2">
              {job.skills.map((skill, index) => (
                <span
                  key={index}
                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Description de l&apos;offre
            </h4>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 whitespace-pre-line leading-relaxed text-slate-800 font-sans">
              {job.description}
            </div>
          </div>

          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900 flex items-center justify-between">
            <span>Source originale : {job.url}</span>
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline shrink-0 ml-3"
            >
              <Share2 className="h-3 w-3" />
              Copier le lien
            </button>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                onStatusChange(job.id, isBookmarked ? 'new' : 'bookmarked')
              }
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition ${
                isBookmarked
                  ? 'bg-amber-50 border-amber-300 text-amber-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              <span>{isBookmarked ? 'Favori' : 'Sauvegarder'}</span>
            </button>

            <button
              onClick={() =>
                onStatusChange(job.id, isApplied ? 'new' : 'applied')
              }
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition ${
                isApplied
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <CheckCircle className="h-3.5 w-3.5" />
              <span>{isApplied ? 'Marqué postulé' : 'Marquer comme postulé'}</span>
            </button>
          </div>

          <button
            onClick={handleApply}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#6344F5] hover:bg-[#5235D6] text-white transition"
          >
            <span>Postuler sur le site</span>
            <ExternalLink className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
