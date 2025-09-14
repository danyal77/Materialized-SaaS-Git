import { Link, useLocation } from "wouter";
import { Home, Video, Package, BarChart3, Share2, Code, Users, Library, Heart, UserCircle, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSubscriptionPopup } from "../contexts/SubscriptionPopupContext";
import materializedLogoPath from "@assets/Materialized Logo full_1754573617663.png";

const navigation = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Video Library", href: "/videos", icon: Video },
  { name: "Products", href: "/products", icon: Package },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Affiliates", href: "/affiliates", icon: Share2 },
  { name: "Embed Generator", href: "/embed", icon: Code },
  { name: "Media Library", href: "/media-library", icon: Library },
  { name: "Charity Donations", href: "/charity-donations", icon: Heart },
  { name: "Profile", href: "/profile", icon: UserCircle },
  { name: "CRM Analytics", href: "/crm-analytics", icon: Database },
];

export default function Header() {
  const [location] = useLocation();
  const { showPopup } = useSubscriptionPopup();

  return (
    <header className="bg-section border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center cursor-pointer" data-testid="header-logo">
              <img 
                src={materializedLogoPath} 
                alt="Materialized" 
                className="h-8 w-auto"
              />
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navigation.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              
              return (
                <Link key={item.name} href={item.href}>
                  <Button
                    variant="ghost"
                    className={`flex items-center gap-2 text-black hover:text-[#885646] hover:bg-section-contrast transition-colors ${
                      isActive ? 'text-[#885646] bg-section-contrast' : ''
                    }`}
                    data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.name}
                  </Button>
                </Link>
              );
            })}
          </nav>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            <Button 
              onClick={showPopup}
              variant="outline" 
              className="border-[#885646] text-[#885646] hover:bg-[#885646] hover:text-white"
              data-testid="nav-subscription"
            >
              Choose Plan
            </Button>
            
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-[#885646] rounded-full flex items-center justify-center">
                <Users className="h-4 w-4 text-white" />
              </div>
              <span className="text-white text-sm font-medium">Admin</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden border-t border-gray-800">
        <nav className="flex overflow-x-auto px-4 py-2 space-x-4">
          {navigation.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            
            return (
              <Link key={item.name} href={item.href}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={`flex items-center gap-2 text-white hover:text-[#885646] hover:bg-gray-900 whitespace-nowrap ${
                    isActive ? 'text-[#885646] bg-gray-900' : ''
                  }`}
                  data-testid={`mobile-nav-${item.name.toLowerCase().replace(' ', '-')}`}
                >
                  <Icon className="h-4 w-4" />
                  {item.name}
                </Button>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}