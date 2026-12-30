import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { useEffect } from "react";
import { toast } from "sonner";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { loginErrorMessage } from "./const";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LandingPage, LoginPage, SecurityStepPage } from "./pages/EntryFlow";
import PortalNext from "./pages/Portal.next";

// A versão consolidada do Portal é a experiência padrão. A implementação
// anterior permanece no repositório como referência, mas não exige parâmetro
// de URL ou estado de sessão para acessar os módulos mais recentes.
function PortalVersion() {
  return <PortalNext />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/seguranca" component={SecurityStepPage} />
      <Route path="/dashboard" component={PortalVersion} />
      <Route path="/products" component={PortalVersion} />
      <Route path="/products/:id" component={PortalVersion} />
      <Route path="/customers" component={PortalVersion} />
      <Route path="/customers/:id/files" component={PortalVersion} />
      <Route path="/deployments" component={PortalVersion} />
      <Route path="/monitoring" component={PortalVersion} />
      <Route path="/support" component={PortalVersion} />
      <Route path="/settings/users" component={PortalVersion} />
      <Route path="/active-clients" component={PortalVersion} />
      <Route path="/active-clients/:productId" component={PortalVersion} />
      <Route path="/active-clients/:productId/:customerId/:deploymentId/:section" component={PortalVersion} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  useEffect(() => {
    const message = loginErrorMessage();
    if (message) toast.error(message);
  }, []);
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
