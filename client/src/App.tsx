import { Switch, Route, useLocation, Redirect } from "wouter";
import { useState, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { ChatAssistantProvider } from "@/components/chatbot/chat-context";
import { ThemeProvider } from "@/components/theme/theme-context";

import Dashboard from "@/pages/dashboard";
import Transactions from "@/pages/transactions";
import TransactionDetail from "@/pages/transaction-detail";
import RulesEngine from "@/pages/rules-engine";
import Alerts from "@/pages/alerts";
import Analytics from "@/pages/analytics";
import Cases from "@/pages/cases";
import Reports from "@/pages/reports";
import Settings from "@/pages/settings";
import RiskGraph from "@/pages/risk-graph";
import Workflow from "@/pages/workflow";
import AutoRiskProtect from "@/pages/auto-risk";
import KPIDashboard from "@/pages/kpi-dashboard";
import KPIAnalytics from "@/pages/kpi-analytics";
import KPIAnalyticsDraggable from "@/pages/kpi-analytics-draggable";
import KPIDashboardEnhanced from "@/pages/kpi-dashboard-enhanced";
import DecisionService from "@/pages/decision-service";
import DecisionStrategies from "@/pages/decision-strategies";
import DecisionAnalytics from "@/pages/decision-analytics";
import StrategyViewer from "@/pages/strategy-viewer";
import ManageStrategy from "@/pages/manage-strategy";
import WorkflowOrchestration from "@/pages/workflow-orchestration";

import Login from "@/pages/login";
import NotFound from "@/pages/not-found";
import DashboardLayout from "@/components/dashboard/layout";

// Auth & mode context
export type AppMode = 'test' | 'live';

function ProtectedRoute({ component: Component, ...rest }: any) {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  
  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }
  
  return <Component {...rest} />;
}

function Router() {
  const [location] = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [appMode, setAppMode] = useState<AppMode>('test');
  
  useEffect(() => {
    const authenticated = localStorage.getItem('isAuthenticated') === 'true';
    setIsAuthenticated(authenticated);
    
    const mode = localStorage.getItem('appMode') as AppMode || 'test';
    setAppMode(mode);
  }, [location]);
  
  // Redirect to login if not authenticated
  if (location !== '/login' && !isAuthenticated) {
    return <Redirect to="/login" />;
  }
  
  // If authenticated and on login page, redirect to dashboard
  if (location === '/login' && isAuthenticated) {
    return <Redirect to="/" />;
  }

  // Login route outside of DashboardLayout
  if (location === '/login') {
    return <Login />;
  }
  
  // All other routes inside DashboardLayout
  return (
    <DashboardLayout appMode={appMode}>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/transactions" component={Transactions} />
        <Route path="/transactions/:id" component={TransactionDetail} />
        <Route path="/rules" component={RulesEngine} />
        <Route path="/alerts" component={Alerts} />
        <Route path="/analytics" component={Analytics} />
        <Route path="/cases" component={Cases} />
        <Route path="/reports" component={Reports} />
        <Route path="/settings" component={Settings} />
        <Route path="/risk-graph" component={RiskGraph} />
        <Route path="/workflow" component={Workflow} />
        <Route path="/auto-risk" component={AutoRiskProtect} />
        <Route path="/kpi-dashboard" component={KPIDashboardEnhanced} />
        <Route path="/kpi-analytics" component={KPIAnalyticsDraggable} />
        <Route path="/decision-service" component={DecisionService} />
        <Route path="/decision-strategies" component={DecisionStrategies} />
        <Route path="/decision-analytics" component={DecisionAnalytics} />
        <Route path="/strategy-viewer" component={StrategyViewer} />
        <Route path="/manage-strategy" component={ManageStrategy} />
        <Route path="/workflow-orchestration" component={WorkflowOrchestration} />

        <Route component={NotFound} />
      </Switch>
    </DashboardLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ChatAssistantProvider>
          <Router />
          <Toaster />
        </ChatAssistantProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
