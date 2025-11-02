import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import Home from "@/pages/home";
import OpportunitiesPage from "@/pages/Opportunities";
import MessagesPage from "@/pages/Messages";
import Account from "@/pages/Account";
import Recognition from "@/pages/Recognition";
import CreateOpportunity from "@/pages/CreateOpportunity";
import RepOnboarding from "@/pages/RepOnboarding";
import RepProfilePage from "@/pages/RepProfilePage";
import RepProfileEditor from "@/pages/RepProfileEditor";
import OrgProfilePage from "@/pages/OrgProfilePage";
import OrgProfileEditor from "@/pages/OrgProfileEditor";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/opportunities" component={OpportunitiesPage} />
      <Route path="/messages" component={MessagesPage} />
      <Route path="/account" component={Account} />
      <Route path="/recognition" component={Recognition} />
      <Route path="/create-opportunity" component={CreateOpportunity} />
      <Route path="/onboarding" component={RepOnboarding} />
      <Route path="/profile/edit" component={RepProfileEditor} />
      <Route path="/profile/:userId" component={RepProfilePage} />
      <Route path="/org/edit" component={OrgProfileEditor} />
      <Route path="/org/:userId" component={OrgProfilePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
