import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { UserProvider } from "./contexts/UserContext";
import { SubscriptionPopupProvider } from "./contexts/SubscriptionPopupContext";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Footer } from "@/components/Footer";
import Layout from "@/components/Layout";
import ChromeBallCursor from "@/components/ChromeBallCursor";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import VideoLibrary from "@/pages/VideoLibrary";
import GlobalVideoLibrary from "@/pages/GlobalVideoLibrary";
import BrandKit from "@/pages/BrandKit";
import ProductInventory from "@/pages/ProductInventory";
import Analytics from "@/pages/Analytics";
import Affiliates from "@/pages/Affiliates";
import EmbedGenerator from "@/pages/EmbedGenerator";
import Subscription from "@/pages/Subscription";
import MediaLibrary from "@/pages/MediaLibrary";
import Mission from "@/pages/Mission";
import SocialImpact from "@/pages/SocialImpact";
import Sustainability from "@/pages/Sustainability";
import CharityDonations from "@/pages/CharityDonations";
import Distribution from "@/pages/Distribution";
import SubscriptionSelector from "@/pages/SubscriptionSelector";
import NotFound from "@/pages/not-found";
import UserProfile from "@/pages/UserProfile";
import ProfileEdit from "@/pages/ProfileEdit";
import ProfileSettings from "@/pages/ProfileSettings";
import CRMAnalytics from "@/pages/CRMAnalytics";
import AccountCreation from "@/pages/AccountCreation";
import About from "@/pages/About";
import Careers from "@/pages/Careers";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import Legal from "@/pages/Legal";
import MissionImpact from "@/pages/MissionImpact";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Layout>
            <Route path="/" component={Dashboard} />
            <Route path="/videos" component={VideoLibrary} />
            <Route path="/global-videos" component={GlobalVideoLibrary} />
            <Route path="/brand-kit" component={BrandKit} />
            <Route path="/products" component={ProductInventory} />
            <Route path="/analytics" component={Analytics} />
            <Route path="/affiliates" component={Affiliates} />
            <Route path="/embed" component={EmbedGenerator} />
            <Route path="/subscription" component={SubscriptionSelector} />
            <Route path="/subscription/brand">{() => <Subscription userType="brand" />}</Route>
            <Route path="/subscription/creator">{() => <Subscription userType="creator" />}</Route>
            <Route path="/subscription/publisher">{() => <Subscription userType="publisher" />}</Route>
            <Route path="/media-library" component={MediaLibrary} />
            <Route path="/mission" component={Mission} />
            <Route path="/mission-impact" component={MissionImpact} />
            <Route path="/social-impact" component={SocialImpact} />
            <Route path="/sustainability" component={Sustainability} />
            <Route path="/charity-donations" component={CharityDonations} />
            <Route path="/distribution" component={Distribution} />
            <Route path="/profile" component={UserProfile} />
            <Route path="/profile/edit" component={ProfileEdit} />
            <Route path="/profile/settings" component={ProfileSettings} />
            <Route path="/crm-analytics" component={CRMAnalytics} />
            <Route path="/account/create" component={AccountCreation} />
            <Route path="/about" component={About} />
            <Route path="/careers" component={Careers} />
            <Route path="/privacy-policy" component={PrivacyPolicy} />
            <Route path="/legal" component={Legal} />
            <Route component={NotFound} />
          </Layout>
        </>
      )}
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <UserProvider>
        <SubscriptionPopupProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
            <ChromeBallCursor />
          </TooltipProvider>
        </SubscriptionPopupProvider>
      </UserProvider>
    </QueryClientProvider>
  );
}

export default App;
