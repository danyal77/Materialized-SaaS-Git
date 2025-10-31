import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, Video, Package, BarChart3, Share2, Code, Users, Library, Heart, 
  UserCircle, Database, Search, Settings, LogOut, ChevronLeft, ChevronRight,
  Bell, HelpCircle, Monitor, Menu, Globe, Palette, Gift, CreditCard, Target, Brain
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import ReferralForm from "@/components/ReferralForm";
import materializedLogoPath from "@assets/Materialized short logo_1754593436693.png";
import backgroundImagePath from "@assets/stock_images/water_droplets_rain__3e680aa8.jpg";
import { useAuth } from "@/hooks/useAuth";
import { useIsMobile } from "@/hooks/use-mobile";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Home, category: "main" },
  { name: "Global Video Library", href: "/global-videos", icon: Globe, category: "content" },
  { name: "Products", href: "/products", icon: Package, category: "content" },
  { name: "Analytics", href: "/analytics", icon: BarChart3, category: "analytics" },
  { name: "CRM Analytics", href: "/crm-analytics", icon: Database, category: "analytics" },
  { name: "Affiliates", href: "/affiliates", icon: Share2, category: "marketing" },
  { name: "Distribution", href: "/distribution", icon: Monitor, category: "marketing" },
  { name: "AI Object Recognition", href: "/object-recognition-tool", icon: Brain, category: "tools" },
  { name: "Brand Kit", href: "/brand-kit", icon: Palette, category: "tools" },
  { name: "Embed Generator", href: "/embed", icon: Code, category: "tools" },
  { name: "My Playlists", href: "/media-library", icon: Library, category: "tools" },
  { name: "Profile Settings", href: "/profile/settings", icon: CreditCard, category: "account" },
  { name: "Mission & Impact", href: "/mission-impact", icon: Target, category: "social" },
  { name: "Charity Donations", href: "/charity-donations", icon: Heart, category: "social" },
];

const categories = {
  main: "Overview",
  content: "Content Management", 
  analytics: "Analytics & Insights",
  marketing: "Marketing & Distribution",
  tools: "Tools & Utilities",
  account: "Account & Settings",
  social: "Social Impact"
};

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isReferralModalOpen, setIsReferralModalOpen] = useState(false);
  const isMobile = useIsMobile();

  // Use real authentication data
  const { user: authUser, isAuthenticated } = useAuth();
  
  // Default values for when user data is not available
  const user = {
    name: authUser ? `${authUser.firstName || ''} ${authUser.lastName || ''}`.trim() || authUser.username || 'User' : 'User',
    email: authUser?.email || 'user@example.com',
    avatar: authUser?.profileImageUrl || authUser?.avatarUrl || '',
    role: authUser?.profileType || (authUser?.userType === 'brand' ? 'Brand User' : authUser?.userType === 'publisher' ? 'Publisher User' : 'Creator'),
    userType: authUser?.userType || 'creator'
  };

  const filteredNavigation = navigation
    .filter(item => {
      // Filter by search query only - Products page now available to all user types
      return item.name.toLowerCase().includes(searchQuery.toLowerCase());
    });

  const groupedNavigation = filteredNavigation.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, typeof navigation>);

  return (
    <div 
      className={`bg-black/90 backdrop-blur-md border-r border-white/20 flex flex-col min-h-screen transition-all duration-300 ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
      style={{ 
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${backgroundImagePath})`, 
        backgroundSize: 'cover', 
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Logo and Toggle */}
      <div className="p-4 flex items-center justify-between border-b border-white/10">
        <Link href="/">
          <div className="flex items-center cursor-pointer" data-testid="sidebar-logo">
            <img 
              src={materializedLogoPath} 
              alt="Materialized" 
              className={`${isCollapsed ? 'h-8 w-auto' : 'h-12 w-auto'} transition-all duration-300`}
            />
          </div>
        </Link>
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className="text-white hover:bg-white/10 p-2"
          data-testid="sidebar-toggle"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </Button>
      </div>

      {/* User Profile Section */}
      <div className="p-4 border-b border-white/10">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              className="w-full justify-start p-2 hover:bg-white/10"
              data-testid="user-profile-dropdown"
            >
              <div className="flex items-center space-x-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                {!isCollapsed && (
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium text-sm truncate">{user.name}</p>
                    <p className="text-gray-300 text-xs truncate">{user.role}</p>
                  </div>
                )}
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56 bg-white border-gray-200" align="start">
            <DropdownMenuLabel className="text-black">My Account</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-gray-200" />
            <DropdownMenuItem className="text-gray-700 hover:text-black hover:bg-gray-100">
              <UserCircle className="mr-2 h-4 w-4" />
              <Link href="/profile/edit" className="flex-1">Edit Profile</Link>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-gray-700 hover:text-black hover:bg-gray-100">
              <Settings className="mr-2 h-4 w-4" />
              <Link href="/profile/settings" className="flex-1">Profile Settings</Link>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-gray-700 hover:text-black hover:bg-gray-100">
              <Bell className="mr-2 h-4 w-4" />
              <span>Notifications</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-gray-700 hover:text-black hover:bg-gray-100">
              <HelpCircle className="mr-2 h-4 w-4" />
              <span>Help & Support</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-gray-200" />
            <DropdownMenuItem className="text-red-600 hover:text-red-700 hover:bg-red-50">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {!isCollapsed && (
          <div className="mt-2 flex items-center justify-between">
            <Badge variant="secondary" className="bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs pt-[8px] pb-[8px] pl-[12px] pr-[12px] shadow-sm border-0">
              {user.userType.charAt(0).toUpperCase() + user.userType.slice(1)}
            </Badge>
          </div>
        )}
      </div>

      {/* Search Bar */}
      {!isCollapsed && (
        <div className="p-4 border-b border-white/10">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search menu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white/10 border-white/20 text-white placeholder-gray-400 focus:ring-0 focus:border-white/30 focus:outline-none"
              data-testid="sidebar-search"
            />
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className={`flex-1 min-h-0 p-4 ${isMobile ? 'overflow-y-auto scrollbar-thin' : 'overflow-y-hidden'}`}>
        <div className="space-y-6 pb-4">
          {Object.entries(groupedNavigation).map(([category, items]) => (
            <div key={category}>
              {!isCollapsed && (
                <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-3 sticky top-0 bg-transparent py-1">
                  {categories[category as keyof typeof categories]}
                </h3>
              )}
              <div className="space-y-5">
                {items.map((item) => {
                  const isActive = location === item.href;
                  const Icon = item.icon;
                  
                  return (
                    <Link key={item.name} href={item.href}>
                      <Button
                        variant="ghost"
                        className={`w-full justify-start p-3 hover:bg-white/10 transition-colors ${
                          isActive ? 'bg-white/20 text-white border-r-2 border-white' : 'text-gray-300 hover:text-white'
                        } ${isCollapsed ? 'px-3' : ''}`}
                        data-testid={`sidebar-nav-${item.name.toLowerCase().replace(' ', '-')}`}
                      >
                        <Icon className={`h-4 w-4 ${isCollapsed ? '' : 'mr-3'} flex-shrink-0`} />
                        {!isCollapsed && (
                          <span className="font-medium text-left">{item.name}</span>
                        )}
                      </Button>
                    </Link>
                  );
                })}
              </div>
              {!isCollapsed && <Separator className="bg-white/10 mt-4" />}
            </div>
          ))}
        </div>
      </nav>

      {/* Footer Actions */}
      <div className="p-4 border-t border-white/10">
        {!isCollapsed && (
          <div className="space-y-4">
            <Button
              variant="outline"
              size="sm"
              className="w-full border-white/30 text-white hover:bg-white/10 shadow-none"
              style={{ boxShadow: 'none' }}
              data-testid="sidebar-help"
            >
              <HelpCircle className="w-4 h-4 mr-2" />
              Help Center
            </Button>
            <Button
              variant="default"
              size="sm"
              className="w-full bg-gradient-to-r from-[#303030] via-[#202020] to-[#303030] hover:from-[#202020] hover:via-[#303030] hover:to-[#202020] text-white border-[#303030] cta-button"
              onClick={() => setIsReferralModalOpen(true)}
              data-testid="sidebar-refer-friend"
            >
              <Gift className="w-4 h-4 mr-2" />
              Refer for Rewards
            </Button>
          </div>
        )}
      </div>

      {/* Referral Modal */}
      <Dialog open={isReferralModalOpen} onOpenChange={setIsReferralModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Gift className="h-6 w-6 text-[#404040]" />
              Refer for Rewards
            </DialogTitle>
            <DialogDescription>
              Share our platform with someone you know and receive a 10% discount on your next subscription when they sign up!
            </DialogDescription>
          </DialogHeader>
          <ReferralForm onSuccess={() => setIsReferralModalOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Mobile Sidebar Overlay
interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileSidebar({ isOpen, onClose }: MobileSidebarProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 z-40 md:hidden"
        onClick={onClose}
        data-testid="mobile-sidebar-backdrop"
      />
      
      {/* Sidebar */}
      <div className="fixed left-0 top-0 z-50 h-full md:hidden">
        <Sidebar isCollapsed={false} onToggle={onClose} />
      </div>
    </>
  );
}

// Mobile Header for small screens
export function MobileHeader() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      <header 
        className="bg-black/90 backdrop-blur-md border-b border-white/20 md:hidden"
        style={{ 
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${backgroundImagePath})`, 
          backgroundSize: 'cover', 
          backgroundPosition: 'center'
        }}
      >
        <div className="flex items-center justify-between p-4">
          <Link href="/">
            <img 
              src={materializedLogoPath} 
              alt="Materialized" 
              className="h-8 w-auto"
            />
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsMobileMenuOpen(true)}
            className="text-white"
            data-testid="mobile-menu-button"
          >
            <Menu className="w-6 h-6" />
          </Button>
        </div>
      </header>
      
      <MobileSidebar 
        isOpen={isMobileMenuOpen} 
        onClose={() => setIsMobileMenuOpen(false)} 
      />
    </>
  );
}