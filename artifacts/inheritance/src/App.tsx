import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/components/auth-context";
import { AnimatePresence } from "framer-motion";
import { Nav } from "@/components/nav";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Onboarding from "@/pages/onboarding";
import PendingPage from "@/pages/pending";
import Home from "@/pages/home";
import Tree from "@/pages/tree";
import Settings from "@/pages/settings";
import ElderPage from "@/pages/elder";
import InterviewPage from "@/pages/interview";
import PortraitPage from "@/pages/portrait";
import AskPage from "@/pages/ask";
import VaultPage from "@/pages/vault";
import ClipsPage from "@/pages/clips";
import GriefPage from "@/pages/grief";
import JournalPage from "@/pages/journal";
import LettersPage from "@/pages/letters";
import MemoryPage from "@/pages/memory";
import JoinPage from "@/pages/join";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function ProtectedRoute({
  component: Component,
  path,
}: {
  component: React.ComponentType;
  path: string;
}) {
  const { user, isLoading } = useAuth();
  const extendedUser = user as (typeof user & { memberConfirmed?: boolean }) | null;

  if (isLoading)
    return <div className="min-h-screen bg-background" />;
  if (!user) return <Redirect to="/login" />;

  // Routes that don't need family or confirmation
  const noFamilyAllowed = ["/onboarding", "/join"];
  if (noFamilyAllowed.includes(path)) return <Component />;

  // No family yet — send to onboarding
  if (!user.familyId) return <Redirect to="/onboarding" />;

  // Has family but not yet confirmed — show pending screen (except settings)
  const skipConfirmCheck = ["/settings"];
  if (extendedUser?.memberConfirmed === false && !skipConfirmCheck.includes(path)) {
    return <PendingPage />;
  }

  return <Component />;
}

function Router() {
  return (
    <AnimatePresence mode="wait">
      <Switch>
        <Route path="/login" component={Login} />
        <Route
          path="/join"
          component={() => <ProtectedRoute component={JoinPage} path="/join" />}
        />
        <Route
          path="/onboarding"
          component={() => (
            <ProtectedRoute component={Onboarding} path="/onboarding" />
          )}
        />
        <Route
          path="/"
          component={() => <ProtectedRoute component={Home} path="/" />}
        />
        <Route
          path="/elder/:elderId"
          component={() => (
            <ProtectedRoute component={ElderPage} path="/elder/:elderId" />
          )}
        />
        <Route
          path="/interview/:elderId"
          component={() => (
            <ProtectedRoute
              component={InterviewPage}
              path="/interview/:elderId"
            />
          )}
        />
        <Route
          path="/portrait/:elderId"
          component={() => (
            <ProtectedRoute
              component={PortraitPage}
              path="/portrait/:elderId"
            />
          )}
        />
        <Route
          path="/ask/:elderId"
          component={() => (
            <ProtectedRoute component={AskPage} path="/ask/:elderId" />
          )}
        />
        <Route
          path="/vault/:elderId"
          component={() => (
            <ProtectedRoute component={VaultPage} path="/vault/:elderId" />
          )}
        />
        <Route
          path="/grief/:elderId"
          component={() => (
            <ProtectedRoute component={GriefPage} path="/grief/:elderId" />
          )}
        />
        <Route
          path="/memory"
          component={() => <ProtectedRoute component={MemoryPage} path="/memory" />}
        />
        <Route
          path="/clips"
          component={() => <ProtectedRoute component={ClipsPage} path="/clips" />}
        />
        <Route
          path="/journal"
          component={() => (
            <ProtectedRoute component={JournalPage} path="/journal" />
          )}
        />
        <Route
          path="/letters"
          component={() => (
            <ProtectedRoute component={LettersPage} path="/letters" />
          )}
        />
        <Route
          path="/tree"
          component={() => <ProtectedRoute component={Tree} path="/tree" />}
        />
        <Route
          path="/settings"
          component={() => (
            <ProtectedRoute component={Settings} path="/settings" />
          )}
        />
        <Route component={NotFound} />
      </Switch>
    </AnimatePresence>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
            <Nav />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
