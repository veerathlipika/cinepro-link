import { Link, useNavigate } from "@tanstack/react-router";
import { Clapperboard, Home, LogOut, Search, UserRound } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { CATEGORIES, CATEGORY_LABELS } from "@/lib/casting";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SiteHeader() {
  const [term, setTerm] = useState("");
  const navigate = useNavigate();
  const { user } = useSession();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    navigate({ to: "/cast", search: { q: term || undefined, category: undefined } });
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-primary">
          <Clapperboard className="h-6 w-6" />
          <span className="font-display text-2xl leading-none tracking-wide">CineCast Hub</span>
        </Link>

        <nav className="flex items-center gap-1">
          <Button asChild variant="ghost" size="sm">
            <Link to="/">
              <Home className="h-4 w-4" /> Home
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to="/cast" search={{ q: undefined, category: undefined }}>
              Cast
            </Link>
          </Button>
        </nav>

        <form onSubmit={submit} className="order-last flex w-full items-center gap-2 md:order-none md:ml-auto md:w-auto">
          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search name, role, company…"
              aria-label="Search cast and crew"
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="secondary" size="sm">
            Search
          </Button>
        </form>

        {user ? (
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to="/cast" search={{ q: undefined, category: undefined }}>
                <UserRound className="h-4 w-4" /> My profile
              </Link>
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                await supabase.auth.signOut();
                navigate({ to: "/" });
              }}
            >
              <LogOut className="h-4 w-4" /> Sign out
            </Button>
          </div>
        ) : (
          <Button asChild size="sm">
            <Link to="/auth">Login</Link>
          </Button>
        )}
      </div>

      <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-2 text-sm">
        {CATEGORIES.map((c) => (
          <Link
            key={c}
            to="/cast"
            search={{ category: c, q: undefined }}
            className="whitespace-nowrap rounded-full border border-border px-3 py-1 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            {CATEGORY_LABELS[c]}
          </Link>
        ))}
      </div>
    </header>
  );
}
