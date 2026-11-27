'use client';

import React, { useState, useEffect } from 'react';
import { KeyRound, ShieldAlert, X, Loader2 } from 'lucide-react';

interface ApiKeyModalProps {
  isOpen: boolean;
  mode: 'prompt' | 'blocked';
  errorMessage: string | null;
  initialKey?: string;
  isVerifying: boolean;
  onSubmit: (apiKey: string) => void;
  onSwitchToPrompt: () => void;
  onClose: () => void;
}

export function ApiKeyModal({
  isOpen,
  mode,
  errorMessage,
  initialKey = '',
  isVerifying,
  onSubmit,
  onSwitchToPrompt,
  onClose,
}: ApiKeyModalProps) {
  const [apiKey, setApiKey] = useState(initialKey);

  useEffect(() => {
    setApiKey(initialKey);
  }, [initialKey, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim() || isVerifying) return;
    onSubmit(apiKey.trim());
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                mode === 'blocked'
                  ? 'bg-red-50 text-red-600'
                  : 'bg-[#F2EFFE] text-[#6344F5]'
              }`}
            >
              {mode === 'blocked' ? (
                <ShieldAlert className="h-5 w-5" />
              ) : (
                <KeyRound className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {mode === 'blocked' ? 'Accès refusé' : 'Clé API requise'}
              </h2>
              <p className="text-xs text-slate-500">
                {mode === 'blocked'
                  ? 'Client Hunter — Vérification devia.school'
                  : 'Connectez votre clé API devia.school'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isVerifying}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            aria-label="Fermer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {mode === 'blocked' ? (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 leading-relaxed">
              {errorMessage || "Vous n'avez pas accès à l'outil Client Hunter."}
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 transition"
              >
                Fermer
              </button>
              <button
                type="button"
                onClick={onSwitchToPrompt}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#6344F5] hover:bg-[#5235D6] transition"
              >
                Changer de clé API
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="api-key-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Clé API Client Hunter
              </label>
              <input
                id="api-key-input"
                type="text"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="dvs_ce_..."
                autoFocus
                disabled={isVerifying}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#6344F5] font-mono"
              />
              <p className="text-[11px] text-slate-400">
                La clé est sauvegardée localement dans votre navigateur.
              </p>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {errorMessage}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={isVerifying}
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 transition"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={!apiKey.trim() || isVerifying}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#6344F5] hover:bg-[#5235D6] disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                {isVerifying && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{isVerifying ? 'Vérification...' : 'Valider et scanner'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
