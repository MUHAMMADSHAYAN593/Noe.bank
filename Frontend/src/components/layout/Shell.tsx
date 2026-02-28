import { NavLink, useNavigate, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  CreditCard,
  ArrowRightLeft,
  FileText,
  Smartphone,
  BarChart2,
  Wallet,
  ShieldCheck,
  Users,
  List,
  CheckSquare,
  LogOut,
  Bell,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const userNav = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/accounts", icon: CreditCard, label: "Accounts" },
  { to: "/transfer", icon: ArrowRightLeft, label: "Transfer" },
  { to: "/bill-pay", icon: FileText, label: "Bill Pay" },
  { to: "/topup", icon: Smartphone, label: "Top-Up" },
  { to: "/transactions", icon: BarChart2, label: "Transactions" },
  { to: "/cards", icon: Wallet, label: "Cards" },
];

const adminNav = [
  { to: "/admin", icon: ShieldCheck, label: "Admin Dashboard" },
  { to: "/admin/users", icon: Users, label: "Users" },
  { to: "/admin/transactions", icon: List, label: "All Transactions" },
  { to: "/admin/cards", icon: CheckSquare, label: "Card Approvals" },
];

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/accounts": "Accounts",
  "/transfer": "Transfer",
  "/bill-pay": "Bill Pay",
  "/topup": "Mobile Top-Up",
  "/transactions": "Transactions",
  "/cards": "My Cards",
  "/profile": "Profile",
  "/admin": "Admin Dashboard",
  "/admin/users": "Users",
  "/admin/transactions": "All Transactions",
  "/admin/cards": "Card Approvals",
};

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function Shell() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const pageTitle = pageTitles[location.pathname] || "NeoBank";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "U";

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-neo-bg100 border-r border-border fixed inset-y-0 left-0 z-40">
        <div className="p-6">
          <span className="font-display italic text-xl text-foreground">⚡ NeoBank</span>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {userNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "bg-neo-accentMuted text-foreground border-l-[3px] border-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`
              }
            >
              <item.icon className="w-4.5 h-4.5" />
              {item.label}
            </NavLink>
          ))}

          {isAdmin && (
            <>
              <div className="my-4 border-t border-border" />
              {adminNav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                      isActive
                        ? "bg-neo-accentMuted text-foreground border-l-[3px] border-primary"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    }`
                  }
                >
                  <item.icon className="w-4.5 h-4.5" />
                  {item.label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        {/* User section */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-medium">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <button onClick={handleLogout} className="text-muted-foreground hover:text-foreground">
                  <LogOut className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Logout</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 md:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-foreground">{pageTitle}</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:block">
              {getGreeting()}, {user?.name?.split(" ")[0]} 👋
            </span>
            <button className="text-muted-foreground hover:text-foreground">
              <Bell className="w-5 h-5" />
            </button>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-medium">
              {initials}
            </div>
          </div>
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-neo-bg100 border-t border-border flex justify-around py-2">
        {userNav.slice(0, 5).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
