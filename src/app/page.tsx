'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { JobOffer, PlatformId, DevCategory, DashboardStats, JobStatus } from '@/lib/types';
import { Header } from '@/components/Header';
import { TopSearchBar } from '@/components/TopSearchBar';
import { SidebarFilters } from '@/components/SidebarFilters';
import { JobCard } from '@/components/JobCard';
import { RightSidebar, loadPreferredCategories } from '@/components/RightSidebar';
import { JobDetailModal } from '@/components/JobDetailModal';
import { ApiKeyModal } from '@/components/ApiKeyModal';
import {
  lsGetJobs,
  lsUpsertJobs,
  lsUpdateJobStatus,
  lsGetLastScanAt,
  lsSetLastScanAt,
  lsGetApiKey,
  lsSetApiKey,
  lsGetUserInfo,
  lsSetUserInfo,
} from '@/lib/clientStore';
import { verifyExternalApiKey, ExternalUserInfo } from '@/lib/verifyKey';
import {
  RefreshCw,
  Code2,
  CheckCircle2,
  AlertCircle,
  LayoutGrid,
  List,
} from 'lucide-react';

export default function DashboardPage() {
  const [jobs, setJobs] = useState<JobOffer[]>([]);
  const [preferredCategories, setPreferredCategories] = useState<DevCategory[]>([]);
  const [userInfo, setUserInfo] = useState<ExternalUserInfo | null>(null);
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false);
  const [apiKeyModalMode, setApiKeyModalMode] = useState<'prompt' | 'blocked'>('prompt');
  const [apiKeyError, setApiKeyError] = useState<string | null>(null);
  const [isVerifyingKey, setIsVerifyingKey] = useState(false);
  const [pendingScanAfterKey, setPendingScanAfterKey] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalJobs: 0,
    newJobs: 0,
    flutterJobs: 0,
    mobileJobs: 0,
    webJobs: 0,
    apiJobs: 0,
    appliedJobs: 0,
    bookmarkedJobs: 0,
    remoteJobs: 0,
    lastScanAt: null,
    platformCounts: {
      codeur: 0,
      freework: 0,
      hellowork: 0,
      meteojob: 0,
      works404: 0,
    },
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [scanNotification, setScanNotification] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Navigation & View state
  const [activeTab, setActiveTab] = useState<'jobs' | 'applied' | 'bookmarked'>('jobs');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Filters & State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<DevCategory>('all');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<JobStatus | 'all'>('all');
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [noSubOnly, setNoSubOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'budget' | 'applicants'>('date');

  // Selected job for modal
  const [selectedJob, setSelectedJob] = useState<JobOffer | null>(null);

  const computeStats = useCallback((jobList: JobOffer[]): DashboardStats => {
    const platformCounts: Record<PlatformId, number> = {
      codeur: 0, freework: 0, hellowork: 0, meteojob: 0, works404: 0,
    };
    let newJobs = 0, flutterJobs = 0, mobileJobs = 0, webJobs = 0;
    let apiJobs = 0, appliedJobs = 0, bookmarkedJobs = 0, remoteJobs = 0;
    for (const job of jobList) {
      if (job.platform in platformCounts) platformCounts[job.platform as PlatformId]++;
      if (job.category === 'flutter') flutterJobs++;
      if (job.category === 'mobile') mobileJobs++;
      if (job.category === 'web') webJobs++;
      if (job.category === 'api') apiJobs++;
      if (job.status === 'new') newJobs++;
      if (job.status === 'applied') appliedJobs++;
      if (job.status === 'bookmarked') bookmarkedJobs++;
      if (job.isRemote) remoteJobs++;
    }
    return {
      totalJobs: jobList.length, newJobs, flutterJobs, mobileJobs, webJobs,
      apiJobs, appliedJobs, bookmarkedJobs, remoteJobs, lastScanAt: lsGetLastScanAt(), platformCounts,
    };
  }, []);

  const loadFromLocalStorage = useCallback(() => {
    const stored = lsGetJobs();
    setJobs(stored);
    setStats(computeStats(stored));
  }, [computeStats]);

  useEffect(() => {
    setIsLoading(true);
    loadFromLocalStorage();
    setPreferredCategories(loadPreferredCategories());
    setUserInfo(lsGetUserInfo());
    setIsLoading(false);
  }, [loadFromLocalStorage]);

  const executeScan = async () => {
    setIsScanning(true);
    setScanNotification(null);
    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      });

      if (!res.ok) throw new Error('Erreur lors du scan');

      const data = await res.json();

      lsSetLastScanAt(new Date().toISOString());

      // Sync fresh jobs into localStorage
      if (data.jobs && Array.isArray(data.jobs)) {
        const { added } = lsUpsertJobs(data.jobs);
        loadFromLocalStorage();
        setScanNotification({
          type: 'success',
          message: `Scan terminé sur 5 sites : ${data.jobs.length} offres récentes (+${added} nouvelles)`,
        });
      } else {
        setScanNotification({
          type: 'success',
          message: `Scan terminé sur 5 sites : ${data.totalScraped ?? 0} offres récentes (+${data.totalNew ?? 0} nouvelles)`,
        });
        loadFromLocalStorage();
      }

      setTimeout(() => setScanNotification(null), 5000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erreur réseau';
      setScanNotification({ type: 'error', message: `Échec du scan : ${msg}` });
    } finally {
      setIsScanning(false);
    }
  };

  const handleTriggerScan = async () => {
    const storedKey = lsGetApiKey();
    if (!storedKey) {
      setApiKeyError(null);
      setApiKeyModalMode('prompt');
      setPendingScanAfterKey(true);
      setApiKeyModalOpen(true);
      return;
    }

    setIsScanning(true);
    const verification = await verifyExternalApiKey(storedKey);
    if (!verification.ok || !verification.user) {
      const fallbackUser: ExternalUserInfo = verification.user || {
        name: userInfo?.name || 'Client Hunter',
        email: '',
        tool: '',
        eligible: false,
      };
      lsSetUserInfo(fallbackUser);
      setUserInfo(fallbackUser);
      setIsScanning(false);
      setApiKeyError(verification.error || "Accès refusé à Client Hunter.");
      setApiKeyModalMode('blocked');
      setPendingScanAfterKey(false);
      setApiKeyModalOpen(true);
      return;
    }

    lsSetUserInfo(verification.user);
    setUserInfo(verification.user);
    await executeScan();
  };

  const handleApiKeySubmit = async (enteredKey: string) => {
    setIsVerifyingKey(true);
    setApiKeyError(null);
    lsSetApiKey(enteredKey);

    const verification = await verifyExternalApiKey(enteredKey);
    setIsVerifyingKey(false);

    if (!verification.ok || !verification.user) {
      const fallbackUser: ExternalUserInfo = verification.user || {
        name: userInfo?.name || 'Client Hunter',
        email: '',
        tool: '',
        eligible: false,
      };
      lsSetUserInfo(fallbackUser);
      setUserInfo(fallbackUser);
      setApiKeyError(verification.error || "Accès refusé à Client Hunter.");
      setApiKeyModalMode('blocked');
      return;
    }

    lsSetUserInfo(verification.user);
    setUserInfo(verification.user);
    setApiKeyModalOpen(false);

    if (pendingScanAfterKey) {
      setPendingScanAfterKey(false);
      await executeScan();
    }
  };

  const handleStatusChange = (id: string, newStatus: JobStatus) => {
    // Update localStorage immediately
    lsUpdateJobStatus(id, newStatus);
    // Update local React state
    setJobs((prev) => {
      const updated = prev.map((j) => (j.id === id ? { ...j, status: newStatus } : j));
      setStats(computeStats(updated));
      return updated;
    });
    if (selectedJob && selectedJob.id === id) {
      setSelectedJob((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedPlatform('all');
    setSelectedStatus('all');
    setActiveTab('jobs');
    setRemoteOnly(false);
    setNoSubOnly(false);
    setSortBy('date');
  };

  const filteredJobs = useMemo(() => {
    let result = [...jobs];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.description.toLowerCase().includes(q) ||
          j.skills.some((s) => s.toLowerCase().includes(q))
      );
    }

    if (selectedCategory !== 'all') {
      result = result.filter((j) => j.category === selectedCategory);
    }

    if (selectedPlatform !== 'all') {
      result = result.filter((j) => j.platform === selectedPlatform);
    }

    if (selectedStatus !== 'all') {
      result = result.filter((j) => j.status === selectedStatus);
    }

    if (remoteOnly) {
      result = result.filter((j) => j.isRemote);
    }

    if (noSubOnly) {
      result = result.filter((j) => !j.requiresSubscription);
    }

    if (sortBy === 'date') {
      result.sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
    } else if (sortBy === 'budget') {
      result.sort((a, b) => {
        const hasA = a.budget && a.budget !== 'Selon devis' ? 1 : 0;
        const hasB = b.budget && b.budget !== 'Selon devis' ? 1 : 0;
        return hasB - hasA;
      });
    } else if (sortBy === 'applicants') {
      result.sort(
        (a, b) => (a.applicantsCount ?? 999) - (b.applicantsCount ?? 999)
      );
    }

    return result;
  }, [
    jobs,
    searchQuery,
    selectedCategory,
    selectedPlatform,
    selectedStatus,
    remoteOnly,
    noSubOnly,
    sortBy,
  ]);

  const categoryLabelMap: Record<DevCategory, string> = {
    all: 'Flutter, Web & API',
    flutter: 'Mobile Flutter',
    mobile: 'Mobile App',
    web: 'Développement Web',
    api: 'API & Backend',
  };

  return (
    <div className="min-h-screen lg:h-screen bg-[#F6F6FB] flex flex-col text-slate-900 lg:overflow-hidden">
      <Header
        onScan={handleTriggerScan}
        isScanning={isScanning}
        lastScanAt={stats.lastScanAt}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onStatusFilter={setSelectedStatus}
        newCount={stats.newJobs}
        onOpenApiKeyModal={() => {
          setApiKeyError(null);
          setApiKeyModalMode('prompt');
          setPendingScanAfterKey(false);
          setApiKeyModalOpen(true);
        }}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col gap-5 lg:min-h-0 lg:overflow-hidden">
        {/* Notification Banner */}
        {scanNotification && (
          <div
            className={`p-3.5 rounded-xl border flex items-center gap-3 text-sm ${
              scanNotification.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-800 border-red-200'
            }`}
          >
            {scanNotification.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
            )}
            <span className="font-medium">{scanNotification.message}</span>
          </div>
        )}

        {/* Top Horizontal Search & Filter Bar */}
        <TopSearchBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedPlatform={selectedPlatform}
          onSelectPlatform={setSelectedPlatform}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          remoteOnly={remoteOnly}
          onToggleRemote={setRemoteOnly}
          onReset={handleResetFilters}
          onScan={handleTriggerScan}
          isScanning={isScanning}
        />

        {/* 3-Column Dashboard Layout */}
        <div className="flex flex-col lg:flex-row items-start gap-5 lg:flex-1 lg:min-h-0 lg:overflow-hidden">
          {/* Left Filters Sidebar */}
          <SidebarFilters
            sortBy={sortBy}
            onSortChange={setSortBy}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            selectedPlatform={selectedPlatform}
            onSelectPlatform={setSelectedPlatform}
            selectedStatus={selectedStatus}
            onSelectStatus={setSelectedStatus}
            remoteOnly={remoteOnly}
            onToggleRemote={setRemoteOnly}
            noSubOnly={noSubOnly}
            onToggleNoSub={setNoSubOnly}
            onReset={handleResetFilters}
          />

          {/* Center Results Area */}
          <section className="order-3 lg:order-2 flex-1 min-w-0 w-full space-y-4 lg:overflow-y-auto lg:h-full lg:pr-1">
            {/* Sub-header: Showing Result + Sort + Grid/List toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-sm text-slate-600">
                Résultats :{' '}
                <span className="font-bold text-[#6344F5]">
                  {filteredJobs.length}
                </span>{' '}
                Offres :{' '}
                <span className="font-semibold text-[#6344F5]">
                  {categoryLabelMap[selectedCategory]}
                </span>{' '}
                sur les <span className="font-semibold text-[#6344F5]">sites</span>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as 'date' | 'budget' | 'applicants')
                  }
                  className="bg-white border border-slate-200/80 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:border-[#6344F5]"
                >
                  <option value="date">Plus récentes</option>
                  <option value="applicants">Moins de candidats</option>
                  <option value="budget">Budget / TJM</option>
                </select>

                <div className="flex items-center bg-white border border-slate-200/80 rounded-lg p-0.5">
                  <button
                    onClick={() => setViewMode('grid')}
                    title="Vue grille"
                    className={`p-1.5 rounded-md transition ${
                      viewMode === 'grid'
                        ? 'bg-[#6344F5] text-white'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    title="Vue liste"
                    className={`p-1.5 rounded-md transition ${
                      viewMode === 'list'
                        ? 'bg-[#6344F5] text-white'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Cards Grid / List */}
            {isLoading ? (
              <div className="py-20 bg-white rounded-xl border border-slate-200/80 flex flex-col items-center justify-center text-slate-400">
                <RefreshCw className="h-7 w-7 animate-spin mb-3 text-[#6344F5]" />
                <p className="text-sm">Chargement des offres...</p>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="py-16 bg-white border border-slate-200/80 rounded-xl text-center p-8 space-y-4">
                <div className="h-12 w-12 rounded-full bg-[#F2EFFE] flex items-center justify-center mx-auto text-[#6344F5]">
                  <Code2 className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-800">
                    Aucune offre trouvée
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Lancez un scan pour récupérer les dernières offres sur
                    Codeur.com, Freelance-Info, HelloWork, Meteojob et 404Works.
                  </p>
                </div>
                <button
                  onClick={handleTriggerScan}
                  disabled={isScanning}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#6344F5] hover:bg-[#5235D6] text-white transition"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${isScanning ? 'animate-spin' : ''}`}
                  />
                  <span>Lancer le scan</span>
                </button>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'
                    : 'flex flex-col gap-3'
                }
              >
                {filteredJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    featured={preferredCategories.includes(job.category)}
                    viewMode={viewMode}
                    onStatusChange={handleStatusChange}
                    onSelect={setSelectedJob}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Right Sidebar */}
          <RightSidebar
            stats={stats}
            onSelectPlatform={setSelectedPlatform}
            onSelectCategory={setSelectedCategory}
            preferredCategories={preferredCategories}
            onPreferredCategoriesChange={setPreferredCategories}
            userInfo={userInfo}
            onOpenApiKeyModal={() => {
              setApiKeyError(null);
              setApiKeyModalMode('prompt');
              setPendingScanAfterKey(false);
              setApiKeyModalOpen(true);
            }}
          />
        </div>
      </main>

      {/* Full Description Modal */}
      <JobDetailModal
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
        onStatusChange={handleStatusChange}
      />

      {/* API Key & Access Modal */}
      <ApiKeyModal
        isOpen={apiKeyModalOpen}
        mode={apiKeyModalMode}
        errorMessage={apiKeyError}
        initialKey={lsGetApiKey() || ''}
        isVerifying={isVerifyingKey}
        onSubmit={handleApiKeySubmit}
        onSwitchToPrompt={() => {
          setApiKeyError(null);
          setApiKeyModalMode('prompt');
          setPendingScanAfterKey(true);
        }}
        onClose={() => {
          setApiKeyModalOpen(false);
          setPendingScanAfterKey(false);
        }}
      />
    </div>
  );
}
