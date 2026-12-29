import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { GuestProvider } from "@/contexts/GuestContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import { HelmetProvider } from "react-helmet-async";
import ErrorBoundary from "@/components/ErrorBoundary";
import MobileNav from "@/components/layout/MobileNav";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { getRouteShell } from "@/routes/routeShell";
import InstallBanner from "@/components/InstallBanner";
import { AnimatePresence, motion } from "framer-motion";
import { lazy, Suspense, forwardRef } from "react";
import { Navigate } from "react-router-dom";
import PageLoader from "@/components/PageLoader";
import { AdminRoute } from "@/routes/route-guards";
import OfflineIndicator from "@/components/OfflineIndicator";
import { PredictionSlipProvider } from "@/contexts/PredictionSlipContext";

// Eager loads — critical path
import SuperLogikToday from "./pages/SuperLogikToday";
import Auth from "./pages/Auth";

// Lazy loads — public sportsbook
const MatchDetail = lazy(() => import("./pages/MatchDetail"));
const Matches = lazy(() => import("./pages/Matches"));
const RetiredRouteNotice = lazy(() => import("./pages/RetiredRouteNotice"));
const LegacyWalletClosure = lazy(() => import("./pages/LegacyWalletClosure"));
const Teams = lazy(() => import("./pages/Teams"));
const MyMatches = lazy(() => import("./pages/MyMatches"));
const Intelligence = lazy(() => import("./pages/Intelligence"));
const Players = lazy(() => import("./pages/Players"));
const Calendar = lazy(() => import("./pages/Calendar"));
const ClubDetail = lazy(() => import("./pages/ClubDetail"));
const MySlips = lazy(() => import("./pages/MySlips"));
const Performance = lazy(() => import("./pages/Performance"));
const Subscription = lazy(() => import("./pages/Subscription"));
const Rules = lazy(() => import("./pages/Rules"));


// Lazy loads — auth
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const OAuthConsent = lazy(() => import("./pages/OAuthConsent"));

// Lazy loads — player
const Profile = lazy(() => import("./pages/AccountProfile"));

// Lazy loads — admin
const AdminLayout = lazy(() => import("./components/admin/shell/AdminLayout"));
const AdminOverviewPage = lazy(() => import("./pages/admin/AdminOverviewPage"));
const AdminInboxPage = lazy(() => import("./pages/admin/AdminInboxPage"));
const AdminTodayPage = lazy(() => import("./pages/admin/AdminTodayPage"));
const AdminAnalyticsPage = lazy(() => import("./pages/admin/AdminAnalyticsPage"));
const AdminUsersPage = lazy(() => import("./pages/admin/AdminUsersPage"));
const AdminTreasuryPage = lazy(() => import("./pages/admin/AdminTreasuryPage"));
const AdminFraudPage = lazy(() => import("./pages/admin/AdminFraudPage"));
const AdminAuditPage = lazy(() => import("./pages/admin/AdminAuditPage"));
const AdminReconciliationPage = lazy(() => import("./pages/admin/AdminReconciliationPage"));
const AdminEventStreamPage = lazy(() => import("./pages/admin/AdminEventStreamPage"));
const AdminSourcesPage = lazy(() => import("./pages/admin/AdminSourcesPage"));
const AdminDisputesPage = lazy(() => import("./pages/admin/AdminDisputesPage"));
const AdminSettingsPage = lazy(() => import("./pages/admin/AdminSettingsPage"));
const AdminSettlementsPage = lazy(() => import("./pages/admin/AdminSettlementsPage"));
const AdminIntelligenceInsightsPage = lazy(() => import("./pages/admin/AdminIntelligenceInsightsPage"));
const AdminRiskSignalsPage = lazy(() => import("./pages/admin/AdminRiskSignalsPage"));
const AdminPromotionsPage = lazy(() => import("./pages/admin/AdminPromotionsPage"));
const AdminAutomationPage = lazy(() => import("./pages/admin/AdminAutomationPage"));

// Lazy loads — misc
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

const pageTransition = {
  duration: 0.2,
  ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
};

const AnimatedPage = forwardRef<HTMLDivElement, { children: React.ReactNode }>(({ children }, ref) => (
  <motion.div
    ref={ref}
    variants={pageVariants}
    initial="initial"
    animate="animate"
    exit="exit"
    transition={pageTransition}
  >
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        {children}
      </Suspense>
    </ErrorBoundary>
  </motion.div>
));
AnimatedPage.displayName = "AnimatedPage";

const AnimatedRoutes = () => {
  const location = useLocation();
  const { isAuthPage, isAdminPage, showPublicChrome } = getRouteShell(location.pathname);

  return (
    <div className={showPublicChrome ? "pitch-page public-app-shell flex min-h-screen flex-col" : "app-shell flex min-h-screen flex-col"}>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-md focus:bg-background focus:px-4 focus:py-3 focus:text-foreground">Skip to main content</a>
      {showPublicChrome && <Navbar />}
      <div id="main-content" tabIndex={-1} className="min-w-0 flex-1">
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* ========== PUBLIC FOOTBALL INTELLIGENCE ========== */}
          <Route path="/" element={<AnimatedPage><SuperLogikToday /></AnimatedPage>} />
          <Route path="/sports" element={<AnimatedPage><Matches /></AnimatedPage>} />
          <Route path="/sports/:competitionSlug" element={<AnimatedPage><Matches /></AnimatedPage>} />
          <Route path="/intelligence" element={<AnimatedPage><Intelligence /></AnimatedPage>} />
          <Route path="/intel" element={<Navigate to="/intelligence" replace />} />
          <Route path="/my-slips" element={<AnimatedPage><MySlips /></AnimatedPage>} />
          <Route path="/performance" element={<AnimatedPage><Performance /></AnimatedPage>} />
          <Route path="/subscription" element={<AnimatedPage><Subscription /></AnimatedPage>} />
          <Route path="/teams" element={<AnimatedPage><Teams /></AnimatedPage>} />
          <Route path="/my-matches" element={<AnimatedPage><MyMatches /></AnimatedPage>} />
          <Route path="/players" element={<AnimatedPage><Players /></AnimatedPage>} />
          <Route path="/calendar" element={<AnimatedPage><Calendar /></AnimatedPage>} />
          <Route path="/club/:slug" element={<AnimatedPage><ClubDetail /></AnimatedPage>} />
          <Route path="/match/:id" element={<AnimatedPage><MatchDetail /></AnimatedPage>} />
          <Route path="/crash" element={<AnimatedPage><RetiredRouteNotice title="Crash games are retired" description="Pop It is no longer part of the Betwise customer product. Existing unsettled records are retained for reconciliation and audit." /></AnimatedPage>} />
          <Route path="/casino" element={<AnimatedPage><RetiredRouteNotice title="Casino is not part of Betwise" description="Betwise is focused on football fixtures, Super Logik prediction intelligence and independently measured model performance." /></AnimatedPage>} />
          <Route path="/live" element={<Navigate to="/sports?view=live" replace />} />
          <Route path="/dashboard" element={<Navigate to="/" replace />} />
          <Route path="/activity" element={<AnimatedPage><RetiredRouteNotice title="Account activity is a legacy record" description="Transaction and wager activity is not represented by saved prediction drafts. Historical financial records remain preserved for reconciliation and audit." actionLabel="Open external wager records" actionTo="/my-slips#external-wagers" /></AnimatedPage>} />
          <Route path="/my-bets" element={<AnimatedPage><RetiredRouteNotice title="Internal wager history is a legacy record" description="Saved prediction drafts are not placed bets. Historical wager and settlement records remain retained separately; externally placed tickets can be recorded explicitly in My Slips." actionLabel="Open external wager records" actionTo="/my-slips#external-wagers" /></AnimatedPage>} />
          <Route path="/leaderboard" element={<Navigate to="/performance" replace />} />
          <Route path="/rules" element={<AnimatedPage><Rules /></AnimatedPage>} />
          <Route path="/markets" element={<Navigate to="/sports" replace />} />
          <Route path="/markets/:id" element={<Navigate to="/sports" replace />} />
          <Route path="/portfolio" element={<AnimatedPage><RetiredRouteNotice title="Portfolio is a legacy surface" description="The new Betwise product uses saved prediction drafts and independently verified model performance, not a wagering portfolio." actionLabel="Open prediction drafts" actionTo="/my-slips" /></AnimatedPage>} />
          <Route path="/watchlist" element={<Navigate to="/my-matches" replace />} />
          <Route path="/creator" element={<Navigate to="/sports" replace />} />
          <Route path="/sources" element={<Navigate to="/rules" replace />} />


          {/* ========== AUTH ========== */}
          <Route path="/auth" element={<AnimatedPage><Auth /></AnimatedPage>} />
          <Route path="/reset-password" element={<AnimatedPage><ResetPassword /></AnimatedPage>} />
          <Route path="/.lovable/oauth/consent" element={<AnimatedPage><OAuthConsent /></AnimatedPage>} />

          {/* ========== PLAYER ========== */}
          <Route path="/profile/:id" element={<AnimatedPage><Profile /></AnimatedPage>} />
          <Route path="/wallet" element={<AnimatedPage><LegacyWalletClosure /></AnimatedPage>} />

          {/* ========== ADMIN (v4 LDX: 6 domains) ========== */}
          <Route path="/admin" element={<AdminRoute><Suspense fallback={<PageLoader />}><AdminLayout /></Suspense></AdminRoute>}>
            <Route index element={<Suspense fallback={<PageLoader />}><AdminOverviewPage /></Suspense>} />

            {/* Workspace */}
            <Route path="inbox" element={<Suspense fallback={<PageLoader />}><AdminInboxPage /></Suspense>} />
            <Route path="today" element={<Suspense fallback={<PageLoader />}><AdminTodayPage /></Suspense>} />

            {/* Operations */}
            <Route path="operations/events" element={<Suspense fallback={<PageLoader />}><AdminEventStreamPage /></Suspense>} />

            {/* Markets */}
            <Route path="markets/*" element={<Navigate to="/admin/finance/settlements" replace />} />
            <Route path="markets" element={<Navigate to="/admin/finance/settlements" replace />} />
            <Route path="markets/sources" element={<Suspense fallback={<PageLoader />}><AdminSourcesPage /></Suspense>} />

            {/* Finance */}
            <Route path="finance/treasury" element={<Suspense fallback={<PageLoader />}><AdminTreasuryPage /></Suspense>} />
            <Route path="finance/settlements" element={<Suspense fallback={<PageLoader />}><AdminSettlementsPage /></Suspense>} />
            <Route path="finance/reconciliation" element={<Suspense fallback={<PageLoader />}><AdminReconciliationPage /></Suspense>} />

            {/* Intelligence */}
            <Route path="intelligence/insights" element={<Suspense fallback={<PageLoader />}><AdminIntelligenceInsightsPage /></Suspense>} />
            <Route path="intelligence/sources" element={<Suspense fallback={<PageLoader />}><AdminSourcesPage /></Suspense>} />
            <Route path="intelligence/risk" element={<Suspense fallback={<PageLoader />}><AdminRiskSignalsPage /></Suspense>} />

            {/* Governance */}
            <Route path="governance/users" element={<Suspense fallback={<PageLoader />}><AdminUsersPage /></Suspense>} />
            <Route path="governance/promotions" element={<Suspense fallback={<PageLoader />}><AdminPromotionsPage /></Suspense>} />
            <Route path="governance/disputes" element={<Suspense fallback={<PageLoader />}><AdminDisputesPage /></Suspense>} />
            <Route path="governance/fraud" element={<Suspense fallback={<PageLoader />}><AdminFraudPage /></Suspense>} />

            {/* Audit */}
            <Route path="audit/logs" element={<Suspense fallback={<PageLoader />}><AdminAuditPage /></Suspense>} />
            <Route path="audit/system" element={<Suspense fallback={<PageLoader />}><AdminAnalyticsPage /></Suspense>} />
            <Route path="audit/automation" element={<Suspense fallback={<PageLoader />}><AdminAutomationPage /></Suspense>} />
            <Route path="audit/settings" element={<Suspense fallback={<PageLoader />}><AdminSettingsPage /></Suspense>} />
          </Route>

          {/* Legacy admin redirects (preserve old bookmarks) */}
          <Route path="/admin/treasury" element={<Navigate to="/admin/finance/treasury" replace />} />
          <Route path="/admin/reconciliation" element={<Navigate to="/admin/finance/reconciliation" replace />} />
          <Route path="/admin/fraud" element={<Navigate to="/admin/governance/fraud" replace />} />
          <Route path="/admin/risk/fraud" element={<Navigate to="/admin/governance/fraud" replace />} />
          <Route path="/admin/risk/disputes" element={<Navigate to="/admin/governance/disputes" replace />} />
          <Route path="/admin/risk/users" element={<Navigate to="/admin/governance/users" replace />} />
          <Route path="/admin/users" element={<Navigate to="/admin/governance/users" replace />} />
          <Route path="/admin/resolution" element={<Navigate to="/admin/finance/settlements" replace />} />
          <Route path="/admin/liquidity" element={<Navigate to="/admin/finance/treasury" replace />} />
          <Route path="/admin/audit" element={<Navigate to="/admin/audit/logs" replace />} />
          <Route path="/admin/system/audit" element={<Navigate to="/admin/audit/logs" replace />} />
          <Route path="/admin/analytics" element={<Navigate to="/admin/audit/system" replace />} />
          <Route path="/admin/system/analytics" element={<Navigate to="/admin/audit/system" replace />} />
          <Route path="/admin/system/settings" element={<Navigate to="/admin/audit/settings" replace />} />
          <Route path="/admin/events" element={<Navigate to="/admin/operations/events" replace />} />


          {/* ========== LEGACY REDIRECTS (kept for inbound links / shares) ========== */}
          <Route path="/trending" element={<Navigate to="/sports" replace />} />
          <Route path="/closing-soon" element={<Navigate to="/sports" replace />} />
          <Route path="/resolved" element={<Navigate to="/sports" replace />} />
          <Route path="/categories/:slug" element={<Navigate to="/sports" replace />} />
          <Route path="/faq" element={<Navigate to="/rules" replace />} />
          <Route path="/about" element={<Navigate to="/rules" replace />} />
          <Route path="/challenges" element={<Navigate to="/leaderboard" replace />} />

          <Route path="*" element={<AnimatedPage><NotFound /></AnimatedPage>} />
        </Routes>
      </AnimatePresence>
      </div>
      {showPublicChrome && <Footer />}
      {!isAuthPage && !isAdminPage && <MobileNav />}
      <InstallBanner />
    </div>
  );
};

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <AuthProvider>
              <GuestProvider>
                <PredictionSlipProvider>
                  <OfflineIndicator />
                  <AnimatedRoutes />
                </PredictionSlipProvider>
              </GuestProvider>
            </AuthProvider>

          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;