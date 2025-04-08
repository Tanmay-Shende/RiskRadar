import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";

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
import NotFound from "@/pages/not-found";
import DashboardLayout from "@/components/dashboard/layout";

function Router() {
  return (
    <DashboardLayout>
      <Switch>
        <Route path="/" component={Dashboard}/>
        <Route path="/transactions" component={Transactions}/>
        <Route path="/transactions/:id" component={TransactionDetail}/>
        <Route path="/rules" component={RulesEngine}/>
        <Route path="/alerts" component={Alerts}/>
        <Route path="/analytics" component={Analytics}/>
        <Route path="/cases" component={Cases}/>
        <Route path="/reports" component={Reports}/>
        <Route path="/settings" component={Settings}/>
        <Route path="/risk-graph" component={RiskGraph}/>
        <Route path="/workflow" component={Workflow}/>
        <Route component={NotFound} />
      </Switch>
    </DashboardLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
