'use client';

import React, { useState, useEffect, useRef } from 'react';
import { DashboardStats, PlatformId, DevCategory } from '@/lib/types';
import {
  User,
  ChevronRight,
  Globe,
  Code2,
  Smartphone,
  Server,
  Layers,
  Briefcase,
  Plus,
  X,
} from 'lucide-react';

interface RightSidebarProps {
  stats: DashboardStats;
  onSelectPlatform: (p: PlatformId | 'all') => void;
  onSelectCategory: (c: DevCategory) => void;
}

const LS_SKILLS_KEY = 'jobfind_skills';

function loadSkills(): string[] {
  if (typeof window === 'undefined') return ['Flutter', 'Dart', 'React', 'Node.js', 'TypeScript'];
  try {
    const raw = localStorage.getItem(LS_SKILLS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return ['Flutter', 'Dart', 'React', 'Node.js', 'TypeScript'];
}

function saveSkills(skills: string[]) {
  try {
    localStorage.setItem(LS_SKILLS_KEY, JSON.stringify(skills));
  } catch {}
}

export function RightSidebar({ stats, onSelectPlatform, onSelectCategory }: RightSidebarProps) {
  const [skills, setSkills] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSkills(loadSkills());
  }, []);

  const addSkill = () => {
    const val = inputValue.trim();
    if (!val || skills.includes(val)) return;
    const updated = [...skills, val];
    setSkills(updated);
    saveSkills(updated);
    setInputValue('');
  };

  const removeSkill = (skill: string) => {
    const updated = skills.filter((s) => s !== skill);
    setSkills(updated);
    saveSkills(updated);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') addSkill();
    if (e.key === 'Escape') {
      setEditing(false);
      setInputValue('');
    }
  };

  const platforms: Array<{
    id: PlatformId;
    name: string;
    subtitle: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
    iconBg: string;
  }> = [
    {
      id: 'codeur',
      name: 'Codeur.com',
      subtitle: 'Projets Freelance FR',
      count: stats.platformCounts.codeur || 0,
      icon: Code2,
      iconBg: 'bg-amber-50 text-amber-600',
    },
    {
      id: 'freework',
      name: 'Freelance-Info',
      subtitle: 'Missions IT & TJM',
      count: stats.platformCounts.freework || 0,
      icon: Briefcase,
      iconBg: 'bg-cyan-50 text-cyan-600',
    },
    {
      id: 'hellowork',
      name: 'HelloWork',
      subtitle: 'Emplois & Contrats Dev',
      count: stats.platformCounts.hellowork || 0,
      icon: Globe,
      iconBg: 'bg-rose-50 text-rose-600',
    },
    {
      id: 'meteojob',
      name: 'Meteojob',
      subtitle: 'Offres Tech',
      count: stats.platformCounts.meteojob || 0,
      icon: Server,
      iconBg: 'bg-violet-50 text-violet-600',
    },
    {
      id: 'works404',
      name: '404Works',
      subtitle: 'Missions Web & App',
      count: stats.platformCounts.works404 || 0,
      icon: Layers,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <aside className="w-full xl:w-72 shrink-0 space-y-4">
      {/* Profile & Skills card */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Profil &amp; Compétences</h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-[#F2EFFE] text-[#6344F5] flex items-center justify-center shrink-0">
            <User className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900 truncate">Développeur DevScout</div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
              <span className="inline-flex items-center gap-1">
                <Smartphone className="h-3 w-3" />
                Flutter &amp; Web
              </span>
            </div>
            <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded text-[11px] font-medium bg-[#E8F8EE] text-[#16A34A]">
              Disponible
            </span>
          </div>
        </div>

        {/* Editable skills */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-[#6344F5]">Mes compétences</h3>
            <button
              onClick={() => {
                setEditing((v) => !v);
                if (!editing) setTimeout(() => inputRef.current?.focus(), 50);
              }}
              className="text-[11px] text-slate-500 hover:text-[#6344F5] transition font-medium"
            >
              {editing ? 'Fermer' : 'Modifier'}
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#F3F4F8] text-[11px] font-medium text-slate-600 group"
              >
                {skill}
                {editing && (
                  <button
                    onClick={() => removeSkill(skill)}
                    className="ml-0.5 text-slate-400 hover:text-red-500 transition"
                    aria-label={`Supprimer ${skill}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </span>
            ))}

            {editing && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-300 bg-slate-50 text-[11px]">
                <input
                  ref={inputRef}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ajouter..."
                  className="w-20 bg-transparent outline-none text-slate-700 placeholder:text-slate-400"
                />
                <button
                  onClick={addSkill}
                  className="text-[#6344F5] hover:text-[#5235D6] transition"
                  aria-label="Ajouter compétence"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </span>
            )}

            {skills.length === 0 && !editing && (
              <span className="text-[11px] text-slate-400">Aucune compétence. Cliquez sur Modifier.</span>
            )}
          </div>
        </div>

        {/* Résumé par spécialité */}
        <div>
          <h3 className="text-xs font-bold text-[#6344F5] mb-2.5">Offres par Spécialité</h3>
          <div className="space-y-2.5">
            <button
              onClick={() => onSelectCategory('flutter')}
              className="w-full flex items-center justify-between text-xs hover:bg-slate-50 rounded-lg px-1 py-0.5 transition"
            >
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 rounded-md bg-[#F2EFFE] text-[#6344F5] flex items-center justify-center">
                  <Smartphone className="h-3.5 w-3.5" />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-slate-800">Mobile Flutter</div>
                  <div className="text-[11px] text-slate-400">Prioritaire</div>
                </div>
              </div>
              <span className="font-semibold text-slate-700">{stats.flutterJobs}</span>
            </button>

            <button
              onClick={() => onSelectCategory('web')}
              className="w-full flex items-center justify-between text-xs hover:bg-slate-50 rounded-lg px-1 py-0.5 transition"
            >
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Code2 className="h-3.5 w-3.5" />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-slate-800">Web Dev</div>
                  <div className="text-[11px] text-slate-400">Frontend &amp; Fullstack</div>
                </div>
              </div>
              <span className="font-semibold text-slate-700">{stats.webJobs}</span>
            </button>

            <button
              onClick={() => onSelectCategory('api')}
              className="w-full flex items-center justify-between text-xs hover:bg-slate-50 rounded-lg px-1 py-0.5 transition"
            >
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 rounded-md bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Server className="h-3.5 w-3.5" />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-slate-800">API &amp; Backend</div>
                  <div className="text-[11px] text-slate-400">REST, Node, Python</div>
                </div>
              </div>
              <span className="font-semibold text-slate-700">{stats.apiJobs}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sources card */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-3.5">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Sites</h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Cliquez sur une source pour filtrer les offres
          </p>
        </div>

        <div className="space-y-2.5">
          {platforms.map((p) => {
            const Icon = p.icon;
            return (
              <button
                key={p.id}
                onClick={() => onSelectPlatform(p.id)}
                className="w-full flex items-center justify-between gap-2.5 p-1.5 -mx-1.5 rounded-lg hover:bg-slate-50 transition text-left group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${p.iconBg}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-800 group-hover:text-[#6344F5] truncate">
                      {p.name}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {p.count} offres · {p.subtitle}
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-[#6344F5] shrink-0" />
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
