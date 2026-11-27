"use client";

import React, { useState } from "react";
import { DashboardStats, PlatformId, DevCategory } from "@/lib/types";
import { ExternalUserInfo } from "@/lib/verifyKey";
import {
  User,
  ChevronRight,
  Globe,
  Code2,
  Smartphone,
  Server,
  Layers,
  Briefcase,
  Check,
  KeyRound,
} from "lucide-react";

interface RightSidebarProps {
  stats: DashboardStats;
  onSelectPlatform: (p: PlatformId | "all") => void;
  onSelectCategory: (c: DevCategory) => void;
  preferredCategories: DevCategory[];
  onPreferredCategoriesChange: (cats: DevCategory[]) => void;
  userInfo: ExternalUserInfo | null;
  onOpenApiKeyModal: () => void;
}

const LS_PREF_CATS_KEY = "jobfind_pref_categories";

export function loadPreferredCategories(): DevCategory[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LS_PREF_CATS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

function savePreferredCategories(cats: DevCategory[]) {
  try {
    localStorage.setItem(LS_PREF_CATS_KEY, JSON.stringify(cats));
  } catch {}
}

const ALL_CATEGORIES: {
  id: DevCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "flutter", label: "Mobile Flutter", icon: Smartphone },
  { id: "mobile", label: "Mobile App", icon: Smartphone },
  { id: "web", label: "Web Dev", icon: Code2 },
  { id: "api", label: "API & Backend", icon: Server },
];

export function RightSidebar({
  stats,
  onSelectPlatform,
  onSelectCategory,
  preferredCategories,
  onPreferredCategoriesChange,
  userInfo,
  onOpenApiKeyModal,
}: RightSidebarProps) {
  const [editing, setEditing] = useState(false);

  const toggleCategory = (cat: DevCategory) => {
    const updated = preferredCategories.includes(cat)
      ? preferredCategories.filter((c) => c !== cat)
      : [...preferredCategories, cat];
    savePreferredCategories(updated);
    onPreferredCategoriesChange(updated);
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
      id: "codeur",
      name: "Codeur.com",
      subtitle: "Projets Freelance",
      count: stats.platformCounts.codeur || 0,
      icon: Code2,
      iconBg: "bg-amber-50 text-amber-600",
    },
    {
      id: "freework",
      name: "Freelance-Info",
      subtitle: "Missions IT & TJM",
      count: stats.platformCounts.freework || 0,
      icon: Briefcase,
      iconBg: "bg-cyan-50 text-cyan-600",
    },
    {
      id: "hellowork",
      name: "HelloWork",
      subtitle: "Emplois & Contrats",
      count: stats.platformCounts.hellowork || 0,
      icon: Globe,
      iconBg: "bg-rose-50 text-rose-600",
    },
    {
      id: "meteojob",
      name: "Meteojob",
      subtitle: "Offres Tech",
      count: stats.platformCounts.meteojob || 0,
      icon: Server,
      iconBg: "bg-violet-50 text-violet-600",
    },
    {
      id: "works404",
      name: "404Works",
      subtitle: "Missions Web & App",
      count: stats.platformCounts.works404 || 0,
      icon: Layers,
      iconBg: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <aside className="order-1 lg:order-3 w-full lg:w-64 xl:w-72 shrink-0 space-y-4 lg:sticky lg:top-0 lg:self-start lg:max-h-full lg:overflow-y-auto scrollbar-none">
      {/* Profile card */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Profil</h2>
          <button
            onClick={() => setEditing((v) => !v)}
            className="text-[11px] text-slate-500 hover:text-[#6344F5] transition font-medium"
          >
            {editing ? "Fermer" : "Modifier"}
          </button>
        </div>

        {/* Avatar */}
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-[#F2EFFE] text-[#6344F5] flex items-center justify-center shrink-0">
            <User className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-bold text-slate-900 truncate">
              {userInfo?.name || "Client Hunter"}
            </div>
            {userInfo?.email && (
              <div className="text-[11px] text-slate-400 truncate">
                {userInfo.email}
              </div>
            )}
            <div className="flex items-center gap-2 mt-1.5">
              {userInfo?.eligible && userInfo?.tool === "CLIENT_HUNTER" ? (
                <span className="inline-block px-2.5 py-0.5 rounded text-[11px] font-medium bg-[#E8F8EE] text-[#16A34A]">
                  Autorisé
                </span>
              ) : (
                <span className="inline-block px-2.5 py-0.5 rounded text-[11px] font-medium bg-red-50 text-red-600">
                  Non autorisé
                </span>
              )}
              <button
                onClick={onOpenApiKeyModal}
                title="Configurer la clé API"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 hover:bg-[#F2EFFE] text-slate-600 hover:text-[#6344F5] transition"
              >
                <KeyRound className="h-3 w-3" />
                Clé API
              </button>
            </div>
          </div>
        </div>

        {/* Category picker (edit mode) */}
        {editing ? (
          <div>
            <h3 className="text-xs font-bold text-[#6344F5] mb-2">
              Catégories préférées
            </h3>
            <p className="text-[11px] text-slate-400 mb-2.5">
              Les offres correspondantes seront mises en avant en violet.
            </p>
            <div className="space-y-1.5">
              {ALL_CATEGORIES.map(({ id, label, icon: Icon }) => {
                const active = preferredCategories.includes(id);
                return (
                  <button
                    key={id}
                    onClick={() => toggleCategory(id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition ${
                      active
                        ? "bg-[#F2EFFE] border-[#6344F5] text-[#6344F5]"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:border-[#6344F5]/40"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Normal mode: specialty counts */
          <div>
            <h3 className="text-xs font-bold text-[#6344F5] mb-2.5">
              Offres par Spécialité
            </h3>
            <div className="space-y-2.5">
              {[
                {
                  cat: "flutter" as DevCategory,
                  label: "Mobile Flutter",
                  sub: "Prioritaire",
                  count: stats.flutterJobs,
                  icon: Smartphone,
                  colors: "bg-[#F2EFFE] text-[#6344F5]",
                },
                {
                  cat: "web" as DevCategory,
                  label: "Web Dev",
                  sub: "Frontend & Full",
                  count: stats.webJobs,
                  icon: Code2,
                  colors: "bg-emerald-50 text-emerald-600",
                },
                {
                  cat: "api" as DevCategory,
                  label: "API & Backend",
                  sub: "REST, Node…",
                  count: stats.apiJobs,
                  icon: Server,
                  colors: "bg-amber-50 text-amber-600",
                },
              ].map(({ cat, label, sub, count, icon: Icon, colors }) => (
                <button
                  key={cat}
                  onClick={() => onSelectCategory(cat)}
                  className="w-full flex items-center justify-between text-xs hover:bg-slate-50 rounded-lg px-1 py-0.5 transition"
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`h-7 w-7 rounded-md flex items-center justify-center ${colors}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="text-left">
                      <div className="font-semibold text-slate-800">
                        {label}
                      </div>
                      <div className="text-[11px] text-slate-400">{sub}</div>
                    </div>
                  </div>
                  <span className="font-semibold text-slate-700">{count}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sources card */}
      <div className="hidden lg:block bg-white rounded-xl border border-slate-200/80 p-5 space-y-3.5">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Sites</h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Cliquez pour filtrer les offres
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
                  <div
                    className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${p.iconBg}`}
                  >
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
