import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import EpkManager from "@/pages/epk-manager";
import Venues from "@/pages/venues";
import Calendar from "@/pages/calendar";
import EmailAutomation from "@/pages/email-automation";
import Analytics from "@/pages/analytics";
import Contacts from "@/pages/contacts";
import MediaLibrary from "@/pages/media-library";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/epk" component={EpkManager} />
          <Route path="/venues" component={Venues} />
          <Route path="/calendar" component={Calendar} />
          <Route path="/email" component={EmailAutomation} />
          <Route path="/analytics" component={Analytics} />
          <Route path="/contacts" component={Contacts} />
          <Route path="/media" component={MediaLibrary} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
