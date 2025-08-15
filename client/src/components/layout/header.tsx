import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";

interface HeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export default function Header({ title, description, action }: HeaderProps) {
  return (
    <header className="bg-slate-800 border-b border-slate-700 px-8 py-4" data-testid="header">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white" data-testid="header-title">{title}</h2>
          {description && (
            <p className="text-slate-400" data-testid="header-description">{description}</p>
          )}
        </div>
        <div className="flex items-center space-x-4">
          {action}
          <div className="relative">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-slate-400 hover:text-white"
              data-testid="button-notifications"
            >
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
                3
              </span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
