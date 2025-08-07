import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import VideoLibrary from "@/pages/VideoLibrary";
import ProductInventory from "@/pages/ProductInventory";
import Analytics from "@/pages/Analytics";
import Affiliates from "@/pages/Affiliates";
import EmbedGenerator from "@/pages/EmbedGenerator";
import Subscription from "@/pages/Subscription";
import MediaLibrary from "@/pages/MediaLibrary";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/videos" component={VideoLibrary} />
        <Route path="/products" component={ProductInventory} />
        <Route path="/analytics" component={Analytics} />
        <Route path="/affiliates" component={Affiliates} />
        <Route path="/embed" component={EmbedGenerator} />
        <Route path="/subscription/brand">{() => <Subscription userType="brand" />}</Route>
        <Route path="/subscription/creator">{() => <Subscription userType="creator" />}</Route>
        <Route path="/media-library" component={MediaLibrary} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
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
