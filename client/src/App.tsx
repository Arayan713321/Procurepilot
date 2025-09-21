import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import RFPManagement from "@/pages/rfp-management";
import VendorManagement from "@/pages/vendor-management";
import AIAnalytics from "@/pages/ai-analytics";
import ContractAudit from "@/pages/contract-audit";
import DocumentLibrary from "@/pages/document-library";
import MainLayout from "@/components/layout/main-layout";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/rfp-management" component={RFPManagement} />
      <Route path="/vendor-management" component={VendorManagement} />
      <Route path="/ai-analytics" component={AIAnalytics} />
      <Route path="/contract-audit" component={ContractAudit} />
      <Route path="/document-library" component={DocumentLibrary} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <MainLayout>
          <Router />
        </MainLayout>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
