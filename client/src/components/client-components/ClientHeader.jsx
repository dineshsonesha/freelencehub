import { Bell, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ClientHeader({ onMenuToggle, title }) {
  return (
    <header className="sticky top-0 z-30 h-20 bg-white dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-100 dark:border-zinc-800 px-6 flex justify-between items-center">
      <div className="flex items-center gap-4">
        
        {/* Mobile Toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden -ml-2 text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          onClick={onMenuToggle}
        >
          <Menu className="h-6 w-6" />
        </Button>

        {/* Dynamic Page Title */}
        <h2 className="text-xl font-bold text-zinc-800 dark:text-white tracking-tight">
          {title}
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="relative text-zinc-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-zinc-800 transition-all">
          <Bell className="h-5 w-5" />
          <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full border-2 border-white dark:border-zinc-900"></span>
        </Button>
        
        {/* User Profile (Mock) */}
        <div className="h-9 w-9 bg-zinc-100 dark:bg-zinc-800 rounded-full border border-zinc-200 dark:border-zinc-700 overflow-hidden cursor-pointer hover:ring-2 ring-indigo-500 transition-all">
           <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
        </div>
      </div>
    </header>
  );
}