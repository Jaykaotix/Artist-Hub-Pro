import { Music, ChartLine, FileText, Building, Calendar, Mail, BarChart, Users, Image } from "lucide-react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const navigation = [
  { name: "Dashboard", href: "/", icon: ChartLine },
  { name: "EPK Manager", href: "/epk", icon: FileText },
  { name: "Venue Database", href: "/venues", icon: Building },
  { name: "Booking Calendar", href: "/calendar", icon: Calendar },
  { name: "Email Automation", href: "/email", icon: Mail },
  { name: "Analytics", href: "/analytics", icon: BarChart },
  { name: "Contacts CRM", href: "/contacts", icon: Users },
  { name: "Media Library", href: "/media", icon: Image },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user } = useAuth();

  return (
    <div className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col" data-testid="sidebar">
      {/* Logo */}
      <div className="p-6 border-b border-slate-700">
        <Link href="/">
          <div className="flex items-center space-x-3 cursor-pointer" data-testid="logo">
            <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
              <Music className="text-white" size={20} />
            </div>
            <h1 className="text-xl font-bold text-white">ArtistHub Pro</h1>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2" data-testid="navigation">
        {navigation.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          
          return (
            <Link key={item.name} href={item.href}>
              <div
                className={cn(
                  "flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-colors cursor-pointer",
                  isActive
                    ? "bg-primary-600 text-white"
                    : "text-slate-300 hover:bg-slate-700 hover:text-white"
                )}
                data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-slate-700">
        <div className="flex items-center space-x-3" data-testid="user-profile">
          {user?.profileImageUrl ? (
            <img 
              src={user.profileImageUrl} 
              alt="Profile" 
              className="w-10 h-10 rounded-full object-cover"
              data-testid="profile-image"
            />
          ) : (
            <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
              <span className="text-white font-medium" data-testid="profile-initials">
                {user?.firstName?.[0] || user?.email?.[0] || 'U'}
              </span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate" data-testid="user-name">
              {user?.artistName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || user?.email || 'User'}
            </p>
            <p className="text-xs text-slate-400 truncate" data-testid="user-role">
              {user?.genre || 'Independent Artist'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
