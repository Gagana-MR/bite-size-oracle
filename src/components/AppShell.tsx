import { Link, useHydrated, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { History, Home, LifeBuoy, LogOut, Menu, ScanLine, User as UserIcon } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { getProfile, type Profile } from "@/lib/profile";
import { getDemoSession, logoutDemo } from "@/lib/demo-auth";

const items = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/profile", label: "Profile", icon: UserIcon },
  { to: "/history", label: "Past history", icon: History },
  { to: "/help", label: "Help center", icon: LifeBuoy },
] as const;

export function AppShell({ title, children }: { title?: string; children: (user: Profile) => ReactNode }) {
  const hydrated = useHydrated();
  const { data: user } = useQuery({ queryKey: ["profile"], queryFn: getProfile, enabled: hydrated });
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const signedIn = hydrated && !!getDemoSession();

  // Demo-only gate: send visitors without a browser demo session to the login page.
  useEffect(() => { if (hydrated && !getDemoSession()) void navigate({ to: "/", replace: true }); }, [hydrated, navigate]);

  function logout() {
    logoutDemo(); queryClient.clear();
    void navigate({ to: "/", replace: true });
  }

  if (!hydrated || !signedIn || !user) return <div className="min-h-screen bg-hero" />;

  return (
    <div className="min-h-screen bg-hero">
      <header className="sticky top-0 z-30 border-b border-border bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger aria-label="Open menu" className="rounded-xl p-2 hover:bg-muted">
              <Menu className="h-6 w-6" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 border-border bg-card">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2 font-display">
                  <ScanLine className="h-5 w-5 text-primary" /> NutriVision AI
                </SheetTitle>
              </SheetHeader>
              <div className="mx-4 mb-4 flex items-center gap-3 rounded-2xl bg-muted p-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-brand font-bold text-secondary-foreground">
                  {user.name[0]?.toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold capitalize">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">Goal: {user.goal} kcal / day</p>
                </div>
              </div>
              <nav className="flex flex-col gap-1 px-2">
                {items.map(({ to, label, icon: Icon }) => (
                  <Link key={to} to={to} onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium hover:bg-muted"
                    activeProps={{ className: "bg-primary/15 text-primary" }}>
                    <Icon className="h-5 w-5" /> {label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
          <Link to="/home" className="flex items-center gap-2 font-display text-lg font-bold">
            <ScanLine className="h-5 w-5 text-primary" />
            {title ?? <>Nutri<span className="text-gradient">Vision</span></>}
          </Link>
          <Link to="/profile" aria-label="Profile" className="ml-auto flex h-9 w-9 items-center justify-center rounded-full bg-gradient-brand text-sm font-bold text-secondary-foreground">
            {user.name[0]?.toUpperCase()}
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children(user)}</main>
    </div>
  );
}
