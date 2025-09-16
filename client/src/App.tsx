import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { UserProvider } from "./contexts/UserContext";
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
import MediaLibrary from "@/pages/MediaLibrary";
import Mission from "@/pages/Mission";
import Sustainability from "@/pages/Sustainability";
import CharityDonations from "@/pages/CharityDonations";
import Distribution from "@/pages/Distribution";
import NotFound from "@/pages/not-found";
import UserProfile from "@/pages/UserProfile";
import ProfileEdit from "@/pages/ProfileEdit";
import ProfileSettings from "@/pages/ProfileSettings";
import CRMAnalytics from "@/pages/CRMAnalytics";
import AccountCreation from "@/pages/AccountCreation";
import About from "@/pages/About";
import Careers from "@/pages/Careers";
import CRM from "@/pages/CRM";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import Legal from "@/pages/Legal";
import MissionImpact from "@/pages/MissionImpact";
import EmbeddedVideo from "@/pages/EmbeddedVideo";
import VideoEditor from "@/pages/VideoEditor";
import ObjectRecognitionTool from "@/components/ObjectRecognitionTool";


// Authentication guard component to protect routes
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white" data-testid="auth-loading">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to landing page if not authenticated
  if (!isAuthenticated) {
    // Use window.location.replace to prevent back button issues
    window.location.replace('/');
    return (
      <div className="min-h-screen flex items-center justify-center bg-white" data-testid="auth-redirect">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  // User is authenticated, show the protected content
  return <>{children}</>;
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* Public route - Landing page with login form */}
      <Route path="/" component={Landing} />
      
      {/* All other routes are protected and require authentication */}
      <Route path="/dashboard">
        <ProtectedRoute>
          <Layout>
            <Dashboard />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/videos">
        <ProtectedRoute>
          <Layout>
            <VideoLibrary />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/global-videos">
        <ProtectedRoute>
          <Layout>
            <GlobalVideoLibrary />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/brand-kit">
        <ProtectedRoute>
          <Layout>
            <BrandKit />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/products">
        <ProtectedRoute>
          <Layout>
            <ProductInventory />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/video-editor">
        <ProtectedRoute>
          <Layout>
            <VideoEditor />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/object-recognition-tool">
        <ProtectedRoute>
          <Layout>
            <ObjectRecognitionTool />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/analytics">
        <ProtectedRoute>
          <Layout>
            <Analytics />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/affiliates">
        <ProtectedRoute>
          <Layout>
            <Affiliates />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/embed">
        <ProtectedRoute>
          <Layout>
            <EmbedGenerator />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/media-library">
        <ProtectedRoute>
          <Layout>
            <MediaLibrary />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/mission">
        <ProtectedRoute>
          <Layout>
            <Mission />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/mission-impact">
        <ProtectedRoute>
          <Layout>
            <MissionImpact />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      
      <Route path="/sustainability">
        <ProtectedRoute>
          <Layout>
            <Sustainability />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/charity-donations">
        <ProtectedRoute>
          <Layout>
            <CharityDonations />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/distribution">
        <ProtectedRoute>
          <Layout>
            <Distribution />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/profile">
        <ProtectedRoute>
          <Layout>
            <UserProfile />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/profile/edit">
        <ProtectedRoute>
          <Layout>
            <ProfileEdit />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/profile/settings">
        <ProtectedRoute>
          <Layout>
            <ProfileSettings />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/crm-analytics">
        <ProtectedRoute>
          <Layout>
            <CRMAnalytics />
          </Layout>
        </ProtectedRoute>
      </Route>

      <Route path="/crm">
        <ProtectedRoute>
          <Layout>
            <CRM />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/account/create">
        <ProtectedRoute>
          <Layout>
            <AccountCreation />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      {/* Embedded video route - public and accessible without authentication */}
      <Route path="/embed/:videoId" component={EmbeddedVideo} />

      {/* Public informational pages - accessible without authentication */}
      <Route path="/about" component={About} />
      <Route path="/careers" component={Careers} />
      <Route path="/privacy-policy" component={PrivacyPolicy} />
      <Route path="/legal" component={Legal} />

      
      {/* Protected 404 page */}
      <Route>
        <ProtectedRoute>
          <Layout>
            <NotFound />
          </Layout>
        </ProtectedRoute>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <UserProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
          <ChromeBallCursor />
        </TooltipProvider>
      </UserProvider>
    </QueryClientProvider>
  );
}

export default App;
