import { NavLink } from "react-router-dom";

export default function NavItem({ icon, label, to, badge, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group relative
        ${
          isActive
            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-none dark:bg-zinc-800 dark:text-white"
            : "text-zinc-500 hover:bg-indigo-50 hover:text-indigo-600 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-200"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span className={`transition-colors duration-200 ${isActive ? 'text-white' : 'text-zinc-400 group-hover:text-indigo-600 dark:text-zinc-500 dark:group-hover:text-zinc-200'}`}>
            {icon}
          </span>
          <span className="flex-1">{label}</span>
          {badge && (
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold
              ${isActive
                 ? "bg-white/20 text-white"
                 : "bg-indigo-100 text-indigo-600 dark:bg-zinc-800 dark:text-zinc-400"
               }`}>
              {badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}