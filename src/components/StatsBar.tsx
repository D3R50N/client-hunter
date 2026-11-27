'use client';

import React from 'react';
import { DashboardStats, DevCategory } from '@/lib/types';
import { Layers, Smartphone, Globe, Server, Send, Sparkles } from 'lucide-react';

interface StatsBarProps {
  stats: DashboardStats;
  currentCategory: DevCategory;
  onSelectCategory: (cat: DevCategory) => void;
}

export function StatsBar({
  stats,
  currentCategory,
  onSelectCategory,
}: StatsBarProps) {
  const cards: Array<{
    id: DevCategory;
    label: string;
    sublabel: string;
    value: number;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
    activeBorder: string;
    highlight?: boolean;
  }> = [
    {
      id: 'all',
      label: 'Toutes les offres',
      sublabel: 'Sites français',
      value: stats.totalJobs,
      icon: Layers,
      color: 'text-slate-700',
      activeBorder: 'border-slate-800 bg-slate-50',
    },
    {
      id: 'flutter',
      label: 'Mobile Flutter',
      sublabel: 'Flutter & Dart',
      value: stats.flutterJobs,
      icon: Sparkles,
      color: 'text-blue-600',
      activeBorder: 'border-blue-600 bg-blue-50/60 ring-1 ring-blue-600',
      highlight: true,
    },
    {
      id: 'mobile',
      label: 'Applications Mobile',
      sublabel: 'iOS, Android, React Native',
      value: stats.mobileJobs,
      icon: Smartphone,
      color: 'text-indigo-600',
      activeBorder: 'border-indigo-600 bg-indigo-50/60',
    },
    {
      id: 'web',
      label: 'Développement Web',
      sublabel: 'React, Next.js, Fullstack',
      value: stats.webJobs,
      icon: Globe,
      color: 'text-emerald-600',
      activeBorder: 'border-emerald-600 bg-emerald-50/60',
    },
    {
      id: 'api',
      label: 'API & Backend',
      sublabel: 'Node, Nest, Python, REST',
      value: stats.apiJobs,
      icon: Server,
      color: 'text-purple-600',
      activeBorder: 'border-purple-600 bg-purple-50/60',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = currentCategory === card.id;

        return (
          <button
            key={card.id}
            onClick={() => onSelectCategory(card.id)}
            className={`p-4 rounded-xl border text-left transition bg-white hover:border-slate-400 relative overflow-hidden ${
              isActive ? card.activeBorder : 'border-slate-200'
            }`}
          >
            {card.highlight && (
              <span className="absolute top-0 right-0 px-2 py-0.5 bg-blue-600 text-[10px] font-bold text-white rounded-bl-lg">
                Priorité
              </span>
            )}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-600">
                {card.label}
              </span>
              <Icon className={`h-4 w-4 ${card.color}`} />
            </div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight">
              {card.value}
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5 truncate">
              {card.sublabel}
            </p>
          </button>
        );
      })}
    </div>
  );
}
