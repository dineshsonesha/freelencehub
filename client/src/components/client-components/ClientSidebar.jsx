import { useRef, useEffect } from "react";
import { LayoutDashboard, Briefcase, Users, MessageSquare, Wallet, Settings, LogOut, Search, Moon, Sun, X } from "lucide-react";
import NavItem from "./NavItem";
import { Input } from "@/components/ui/input";

const navItems = [
  { icon: <LayoutDashboard size={20} />, label: "Dashboard", to: "/" },
  { icon: <Briefcase size={20} />, label: "My Jobs", to: "/jobs" },
  { icon: <Users size={20} />, label: "Talent & Hires", to: "/talent" },
  { icon: <MessageSquare size={20} />, label: "Messages", to: "/messages", badge: "3" },
  { icon: <Wallet size={20} />, label: "Payments", to: "/payments" },
];

export default function ClientSidebar({ isOpen, setIsOpen, isDarkMode, toggleTheme }) {
  const sidebarRef = useRef(null);

  // Close sidebar on mobile tap outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target) && isOpen) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, setIsOpen]);

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/60 lg:hidden backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
        }`}
        aria-hidden="true"
        onClick={() => setIsOpen(false)}
      />

      <aside
        ref={sidebarRef}
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-zinc-900 border-r border-zinc-100 dark:border-zinc-800 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        {/* Header: Logo */}
        <div className="h-20 flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-indigo-200 dark:shadow-none shadow-lg">
              CL
            </div>
            <div>
              <h1 className="font-bold text-lg text-zinc-900 dark:text-white leading-tight">CodingLab</h1>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">Web Developer</p>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="lg:hidden text-zinc-400 hover:text-zinc-600">
            <X size={24} />
          </button>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          {navItems.map((item, index) => (
            <NavItem key={index} {...item} onClick={() => setIsOpen(false)} />
          ))}
          
          <div className="pt-6 mt-6 border-t border-zinc-100 dark:border-zinc-800">
             <div className="px-4 pb-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider">System</div>
             <NavItem icon={<Settings size={20} />} label="Settings" to="/settings" onClick={() => setIsOpen(false)} />
          </div>
        </nav>

        {/* Footer: Logout & Theme */}
        <div className="p-4 space-y-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-black/20">
          
          {/* Working Theme Toggle */}
          <div 
            className="relative bg-zinc-200 dark:bg-zinc-800 rounded-lg p-1 flex cursor-pointer" 
            onClick={toggleTheme}
          >
            {/* Sliding Background */}
            <div 
              className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white dark:bg-zinc-600 rounded shadow-sm transition-all duration-300 ease-out ${isDarkMode ? 'left-[50%]' : 'left-1'}`} 
            />
            
            <button className={`flex-1 flex items-center justify-center gap-2 py-1.5 text-xs font-bold relative z-10 transition-colors ${!isDarkMode ? 'text-zinc-900' : 'text-zinc-500'}`}>
              <Sun size={14} /> Light
            </button>
            <button className={`flex-1 flex items-center justify-center gap-2 py-1.5 text-xs font-bold relative z-10 transition-colors ${isDarkMode ? 'text-white' : 'text-zinc-500'}`}>
              <Moon size={14} /> Dark
            </button>
          </div>

          <button className="w-full flex items-center gap-3 px-4 py-2 text-sm font-medium text-zinc-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 transition-colors">
            <LogOut size={18} />
            <span>Logout Account</span>
          </button>
        </div>
      </aside>
    </>
  );
}