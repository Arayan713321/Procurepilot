import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  Home,
  File,
  Users,
  TrendingUp,
  Search,
  FolderOpen,
  Bell,
  Download,
  Settings,
  User,
  ChevronUp,
  Cog
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "RFP/RFQ Management", href: "/rfp-management", icon: File },
  { name: "Vendor Management", href: "/vendor-management", icon: Users },
  { name: "AI Analytics", href: "/ai-analytics", icon: TrendingUp, badge: "AI" },
  { name: "Contract Audit", href: "/contract-audit", icon: Search, badge: "AI" },
  { name: "Document Library", href: "/document-library", icon: FolderOpen },
  { name: "Notifications", href: "/notifications", icon: Bell, count: 3 },
];

const secondaryNavigation = [
  { name: "Export Reports", href: "/export", icon: Download },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="hidden md:flex md:w-64 md:flex-col">
      <div className="flex flex-col flex-grow bg-sidebar border-r border-sidebar-border overflow-y-auto">
        {/* Logo */}
        <div className="flex items-center flex-shrink-0 px-6 py-4 border-b border-sidebar-border">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-sidebar-primary rounded-lg flex items-center justify-center">
              <Cog className="h-4 w-4 text-sidebar-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-sidebar-foreground">ProcureFlow</h1>
              <p className="text-xs text-muted-foreground">AI-Powered Platform</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navigation.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.name} href={item.href}>
                <a
                  className={cn(
                    "sidebar-nav-item flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                    isActive
                      ? "active bg-sidebar-primary text-sidebar-primary-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  )}
                  data-testid={`nav-${item.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                >
                  <item.icon className="h-5 w-5 mr-3" />
                  {item.name}
                  {item.badge && (
                    <span className="ai-badge ml-2 px-2 py-1 text-xs">
                      {item.badge}
                    </span>
                  )}
                  {item.count && (
                    <span className="bg-destructive text-destructive-foreground rounded-full px-2 py-1 text-xs ml-auto">
                      {item.count}
                    </span>
                  )}
                </a>
              </Link>
            );
          })}

          {/* Divider */}
          <div className="border-t border-sidebar-border my-4" />

          {secondaryNavigation.map((item) => (
            <Link key={item.name} href={item.href}>
              <a className="sidebar-nav-item flex items-center px-3 py-2 text-sm font-medium text-sidebar-foreground rounded-lg hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors">
                <item.icon className="h-5 w-5 mr-3" />
                {item.name}
              </a>
            </Link>
          ))}
        </nav>

        {/* User Profile */}
        <div className="flex-shrink-0 px-4 py-4 border-t border-sidebar-border">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
              <User className="h-4 w-4 text-secondary-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">Sarah Chen</p>
              <p className="text-xs text-muted-foreground truncate">Procurement Manager</p>
            </div>
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      </div>
    </div>
  );
}
