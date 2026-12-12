import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth, useClerk, useUser } from '@clerk/clerk-react';
import { apiClient } from '../api/client';
import {
  workspaceApi,
  type Workspace,
  type WorkspaceRole,
  type Business,
  type CreateBusinessPayload,
} from '../api/workspaceApi';
import { businessApi } from '../api/businessApi';

export interface ActiveCrawl {
  businessId: string;
  connectionId: string;
  runId?: string;
  startedAt: number;
}

export interface CrawlStatusMessage {
  businessId: string;
  type: 'success' | 'error';
  text: string;
}

export interface BusinessContextType {
  // Auth state
  isAuthenticated: boolean;
  isAuthLoaded: boolean;
  userProfile: {
    id: string;
    auth_provider_id: string;
    email: string;
    name: string | null;
  } | null;
  logout: () => Promise<void>;

  // Workspaces
  workspaces: Array<Workspace & { role: WorkspaceRole }>;
  activeWorkspace: (Workspace & { role: WorkspaceRole }) | null;
  activeRole: WorkspaceRole;
  setActiveWorkspace: (workspace: Workspace & { role: WorkspaceRole }) => Promise<void>;
  createWorkspace: (name: string) => Promise<Workspace>;

  // Businesses
  businesses: Business[];
  activeBusiness: Business | null;
  setActiveBusiness: (business: Business) => void;
  createBusiness: (payload: CreateBusinessPayload) => Promise<Business>;
  refreshBusinesses: () => Promise<void>;

  // Background Crawl State
  activeCrawl: ActiveCrawl | null;
  crawlElapsed: number;
  lastCrawlMessage: CrawlStatusMessage | null;
  startCrawl: (businessId: string, connectionId: string) => Promise<void>;
  clearCrawlMessage: () => void;

  // Loading & Onboarding
  isLoading: boolean;
  needsOnboarding: boolean;
  setNeedsOnboarding: (needed: boolean) => void;
  refreshAll: () => Promise<void>;
}

const BusinessContext = createContext<BusinessContextType | undefined>(undefined);

// Core Data Hook shared between Clerk & Dev mode
function useBusinessDataLogic(
  authLoaded: boolean,
  signedIn: boolean,
  clerkGetToken?: () => Promise<string | null>,
  clerkUser?: any
) {
  const clerkEmail =
    clerkUser?.primaryEmailAddress?.emailAddress ||
    clerkUser?.emailAddresses?.[0]?.emailAddress ||
    null;

  const clerkDisplayName =
    clerkUser?.fullName ||
    [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(' ') ||
    clerkUser?.username ||
    (clerkEmail ? clerkEmail.split('@')[0] : null);

  const [userProfile, setUserProfile] = useState<BusinessContextType['userProfile']>(() => {
    if (clerkUser) {
      return {
        id: clerkUser.id,
        auth_provider_id: clerkUser.id,
        email: clerkEmail || '',
        name: clerkDisplayName,
      };
    }
    return null;
  });
  const [workspaces, setWorkspaces] = useState<Array<Workspace & { role: WorkspaceRole }>>([]);
  const [activeWorkspace, setActiveWorkspaceState] = useState<(Workspace & { role: WorkspaceRole }) | null>(null);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [activeBusiness, setActiveBusinessState] = useState<Business | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [activeCrawl, setActiveCrawl] = useState<ActiveCrawl | null>(null);
  const [crawlElapsed, setCrawlElapsed] = useState(0);
  const [lastCrawlMessage, setLastCrawlMessage] = useState<CrawlStatusMessage | null>(null);

  // Set token & user info providers on apiClient
  useEffect(() => {
    if (clerkGetToken) {
      apiClient.setTokenProvider(async () => {
        try {
          return await clerkGetToken();
        } catch {
          return null;
        }
      });
    } else {
      apiClient.setTokenProvider(() => null);
    }

    if (clerkEmail || clerkDisplayName) {
      apiClient.setUserInfoProvider(() => ({
        email: clerkEmail,
        name: clerkDisplayName,
      }));
    } else {
      apiClient.setUserInfoProvider(() => null);
    }
  }, [clerkGetToken, clerkEmail, clerkDisplayName]);

  // Immediately synchronize Clerk user details whenever clerkUser updates
  useEffect(() => {
    if (signedIn && clerkUser) {
      setUserProfile((prev) => ({
        id: prev?.id || clerkUser.id,
        auth_provider_id: prev?.auth_provider_id || clerkUser.id,
        email: clerkEmail || prev?.email || '',
        name: clerkDisplayName || prev?.name || null,
      }));
    }
  }, [signedIn, clerkUser, clerkEmail, clerkDisplayName]);

  // Synchronize workspace context with apiClient
  useEffect(() => {
    if (activeWorkspace) {
      apiClient.setWorkspaceId(activeWorkspace.id);
    }
  }, [activeWorkspace]);

  // Load auth profile, workspaces and businesses
  const loadProfileAndData = useCallback(async () => {
    if (!signedIn) {
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      const [profile, allBusinesses] = await Promise.all([
        workspaceApi.getAuthProfile().catch(() => ({ user: null, workspaces: [] })),
        businessApi.getAllBusinesses().catch(() => []),
      ]);

      const mergedUser = {
        id: profile.user?.id || clerkUser?.id || 'user',
        auth_provider_id: profile.user?.auth_provider_id || clerkUser?.id || '',
        email: clerkEmail || (profile.user?.email && !profile.user.email.includes('@clerk.repscan.dev') ? profile.user.email : clerkEmail || 'user@example.com'),
        name: clerkDisplayName || profile.user?.name || null,
      };

      setUserProfile(mergedUser);
      setWorkspaces(profile.workspaces || []);
      setBusinesses(allBusinesses || []);

      if (allBusinesses && allBusinesses.length > 0) {
        const savedBizId = localStorage.getItem('repscan_active_business_id');
        const matchedBiz =
          allBusinesses.find((b) => b.id === savedBizId) || allBusinesses[0];
        setActiveBusinessState(matchedBiz);
      } else {
        setActiveBusinessState(null);
      }
      setNeedsOnboarding(false);
    } catch (err) {
      console.warn('RepScan auth profile loading note:', err);
      setNeedsOnboarding(false);
    } finally {
      setIsLoading(false);
    }
  }, [signedIn]);

  useEffect(() => {
    if (authLoaded) {
      if (signedIn) {
        loadProfileAndData();
      } else {
        setIsLoading(false);
        setUserProfile(null);
        setWorkspaces([]);
        setActiveWorkspaceState(null);
        setBusinesses([]);
        setActiveBusinessState(null);
      }
    }
  }, [authLoaded, signedIn, loadProfileAndData]);

  // Handle switching active workspace
  const setActiveWorkspace = useCallback(async (workspace: Workspace & { role: WorkspaceRole }) => {
    setActiveWorkspaceState(workspace);
    localStorage.setItem('repscan_active_workspace_id', workspace.id);
    apiClient.setWorkspaceId(workspace.id);

    try {
      setIsLoading(true);
      const wsBusinesses = await workspaceApi.listWorkspaceBusinesses(workspace.id);
      setBusinesses(wsBusinesses || []);
      if (wsBusinesses && wsBusinesses.length > 0) {
        setActiveBusinessState(wsBusinesses[0]);
        localStorage.setItem('repscan_active_business_id', wsBusinesses[0].id);
        setNeedsOnboarding(false);
      } else {
        setActiveBusinessState(null);
        setNeedsOnboarding(true);
      }
    } catch (err) {
      console.error('Failed to load businesses for switched workspace:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Handle switching active business
  const setActiveBusiness = useCallback((business: Business) => {
    setActiveBusinessState(business);
    localStorage.setItem('repscan_active_business_id', business.id);
  }, []);

  // Create new workspace
  const createWorkspace = useCallback(async (name: string) => {
    const newWs = await workspaceApi.createWorkspace({ name });
    const fullWs = { ...newWs, role: 'owner' as WorkspaceRole };
    setWorkspaces((prev) => [...prev, fullWs]);
    await setActiveWorkspace(fullWs);
    return newWs;
  }, [setActiveWorkspace]);

  // Create new business directly
  const createBusiness = useCallback(async (payload: CreateBusinessPayload) => {
    const newBiz = await businessApi.createBusiness(payload);
    setBusinesses((prev) => [newBiz, ...prev]);
    setActiveBusinessState(newBiz);
    localStorage.setItem('repscan_active_business_id', newBiz.id);
    setNeedsOnboarding(false);
    return newBiz;
  }, []);

  // Refresh businesses
  const refreshBusinesses = useCallback(async () => {
    try {
      const allBusinesses = await businessApi.getAllBusinesses();
      setBusinesses(allBusinesses || []);
      if (allBusinesses && allBusinesses.length > 0) {
        setActiveBusinessState((prev) => {
          if (!prev) return allBusinesses[0];
          const found = allBusinesses.find((b) => b.id === prev.id);
          return found || allBusinesses[0];
        });
      } else {
        setActiveBusinessState(null);
      }
    } catch (err) {
      console.warn('Failed to refresh businesses:', err);
    }
  }, []);

  const clearCrawlMessage = useCallback(() => {
    setLastCrawlMessage(null);
  }, []);

  // Start a background crawl for a platform connection
  const startCrawl = useCallback(async (businessId: string, connectionId: string) => {
    setLastCrawlMessage(null);
    try {
      const res = await businessApi.triggerScrape(businessId, connectionId);
      if (res.records_fetched !== undefined) {
        const inserted = res.records_inserted ?? 0;
        const fetched = res.records_fetched ?? 0;
        setLastCrawlMessage({
          businessId,
          type: 'success',
          text: `Crawl complete — ${inserted} new review${inserted === 1 ? '' : 's'} saved (${fetched} fetched).`,
        });
        await refreshBusinesses();
        return;
      }

      setActiveCrawl({
        businessId,
        connectionId,
        runId: res.run_id || res.runId,
        startedAt: Date.now(),
      });
    } catch (err: any) {
      const message = err?.message || 'Error triggering crawler';
      if (message.toLowerCase().includes('already in progress')) {
        try {
          const status = await businessApi.getIngestionStatus(businessId, connectionId);
          if (status.is_running) {
            const startedAt = status.latest_scrape?.started_at
              ? new Date(status.latest_scrape.started_at).getTime()
              : Date.now();
            setActiveCrawl({
              businessId,
              connectionId,
              runId: status.latest_scrape?.id,
              startedAt,
            });
            return;
          }
        } catch {
          // Fall through to error message
        }
      }
      setLastCrawlMessage({
        businessId,
        type: 'error',
        text: `Crawl failed: ${message}`,
      });
    }
  }, [refreshBusinesses]);

  // Resume tracking any active crawl on business switch or page reload
  useEffect(() => {
    if (!signedIn || !activeBusiness?.id) return;
    let cancelled = false;
    const bizId = activeBusiness.id;

    businessApi
      .listPlatforms(bizId)
      .then(async (conns) => {
        for (const conn of conns) {
          if (cancelled) return;
          if (conn.platform === 'google' || conn.platform === 'google_maps') {
            try {
              const status = await businessApi.getIngestionStatus(bizId, conn.id);
              if (!cancelled && status.is_running) {
                const startedAt = status.latest_scrape?.started_at
                  ? new Date(status.latest_scrape.started_at).getTime()
                  : Date.now();
                setActiveCrawl({
                  businessId: bizId,
                  connectionId: conn.id,
                  runId: status.latest_scrape?.id,
                  startedAt,
                });
                return;
              }
            } catch {
              // Ignore per-connection status check failure
            }
          }
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [signedIn, activeBusiness?.id]);

  // Elapsed seconds ticker while crawl is active
  useEffect(() => {
    if (!activeCrawl) {
      setCrawlElapsed(0);
      return;
    }
    const updateElapsed = () => {
      setCrawlElapsed(Math.max(0, Math.floor((Date.now() - activeCrawl.startedAt) / 1000)));
    };
    updateElapsed();
    const timer = window.setInterval(updateElapsed, 1000);
    return () => window.clearInterval(timer);
  }, [activeCrawl]);

  // Global background polling while crawl is active (persists across route changes)
  useEffect(() => {
    if (!activeCrawl) return;
    let cancelled = false;

    const pollStatus = async () => {
      try {
        const status = await businessApi.getIngestionStatus(
          activeCrawl.businessId,
          activeCrawl.connectionId
        );
        if (cancelled) return;

        if (!status.is_running) {
          const latest = status.latest_scrape;
          const isSameRun =
            !activeCrawl.runId || !latest || latest.id === activeCrawl.runId;

          if (!isSameRun) return;

          setActiveCrawl(null);
          if (latest?.status === 'failed') {
            setLastCrawlMessage({
              businessId: activeCrawl.businessId,
              type: 'error',
              text: `Crawl failed: ${latest.error_message || 'Crawler encountered an error'}`,
            });
          } else {
            const inserted = latest?.records_inserted ?? 0;
            const fetched = latest?.records_fetched ?? 0;
            setLastCrawlMessage({
              businessId: activeCrawl.businessId,
              type: 'success',
              text: `Crawl complete — ${inserted} new review${inserted === 1 ? '' : 's'} saved (${fetched} fetched).`,
            });
            await refreshBusinesses();
          }
        }
      } catch {
        // Keep polling transiently if a single check fails
      }
    };

    const interval = window.setInterval(pollStatus, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [activeCrawl, refreshBusinesses]);

  const activeRole: WorkspaceRole = activeWorkspace?.role || 'owner';

  return {
    isAuthenticated: signedIn,
    isAuthLoaded: authLoaded,
    userProfile,
    workspaces,
    activeWorkspace,
    activeRole,
    setActiveWorkspace,
    createWorkspace,
    businesses,
    activeBusiness,
    setActiveBusiness,
    createBusiness,
    refreshBusinesses,
    activeCrawl,
    crawlElapsed,
    lastCrawlMessage,
    startCrawl,
    clearCrawlMessage,
    isLoading,
    needsOnboarding,
    setNeedsOnboarding,
    refreshAll: loadProfileAndData,
  };
}

// 1. Clerk-enabled provider (only rendered within ClerkProvider)
export const ClerkBusinessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const clerkAuth = useAuth();
  const { user: clerkUser } = useUser();
  const { signOut } = useClerk();
  const data = useBusinessDataLogic(
    clerkAuth.isLoaded,
    Boolean(clerkAuth.isSignedIn),
    () => clerkAuth.getToken(),
    clerkUser
  );

  const handleLogout = async () => {
    try {
      await signOut({ redirectUrl: '/' });
    } catch {
      window.location.href = '/';
    }
  };

  return (
    <BusinessContext.Provider value={{ ...data, logout: handleLogout }}>
      {children}
    </BusinessContext.Provider>
  );
};

// 2. Dev-mode fallback provider (rendered when Clerk publishable key is not set yet)
export const DevBusinessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const data = useBusinessDataLogic(true, false, undefined);
  const handleLogout = async () => {
    window.location.href = '/';
  };
  return (
    <BusinessContext.Provider value={{ ...data, logout: handleLogout }}>
      {children}
    </BusinessContext.Provider>
  );
};

export const useBusiness = () => {
  const context = useContext(BusinessContext);
  if (!context) {
    throw new Error('useBusiness must be used within a BusinessProvider');
  }
  return context;
};
