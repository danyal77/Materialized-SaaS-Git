import { useState } from "react";
import { Sidebar, MobileHeader } from "@/components/Sidebar";
import { Footer } from "@/components/Footer";
import { VideoBackground } from "@/components/VideoBackground";
import backgroundImagePath from "@assets/stock_images/water_droplets_rain__3e680aa8.jpg";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-black flex relative">
      <VideoBackground 
        fallbackImage={backgroundImagePath}
        overlay={true}
        overlayOpacity={0.2}
      />
      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar 
          isCollapsed={isSidebarCollapsed} 
          onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} 
        />
      </div>

      {/* Mobile Header */}
      <MobileHeader />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen">
        <main className="flex-1 overflow-y-auto">
          <div className={`transition-all duration-300 ${isSidebarCollapsed ? 'ml-0' : 'ml-0'}`}>
            {children}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}