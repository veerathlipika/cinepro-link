import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORIES, CATEGORY_LABELS, initials, type CastMember } from "@/lib/casting";
import heroPoster from "@/assets/hero-set.jpg";
import cinemaHero from "@/assets/cinema-hero.mp4.asset.json";

const HERO_VIDEO = cinemaHero.url;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CineCast Hub — Casting & Film Crew Directory" },
      {
        name: "description",
        content:
          "Find actors, actresses, directors, cinematographers, photographers, videographers and producers. Browse the cast directory and contact talent directly.",
      },
      { property: "og:title", content: "CineCast Hub — Casting & Film Crew Directory" },
      {
        property: "og:description",
        content: "Find actors, actresses, directors, cinematographers, photographers, videographers and producers. Browse the cast directory and contact talent directly.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const { data: featured } = useQuery({
    queryKey: ["cast", "featured"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cast_members")
        .select("*")
        .order("created_at", { ascending: true })
        .limit(4);
      if (error) throw error;
      return data as unknown as CastMember[];
    },
  });

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <section className="relative isolate overflow-hidden">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          poster={heroPoster}
        >
          <source src={HERO_VIDEO} type="video/mp4" />
        </video>
        <div className="absolute inset-0 screen-fade" />
        <div className="absolute inset-0 spotlight" />

        <div className="relative mx-auto max-w-7xl px-4 py-28 md:py-40">
          <p className="font-display text-sm tracking-[0.35em] text-primary">HELLO, STORYTELLER</p>
          <h1 className="mt-4 max-w-3xl text-5xl leading-[0.95] md:text-7xl">
            The casting hub where cast, crew and clients meet.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            Advertise your work, list your profession and company, and let producers reach you
            directly by email or phone.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="marquee-shadow">
              <Link to="/cast" search={{ q: undefined, category: undefined }}>
                Browse the cast <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/auth">Join the hub</Link>
            </Button>
          </div>

          <div className="mt-10 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <Link
                key={c}
                to="/cast"
                search={{ category: c, q: undefined }}
                className="rounded-full border border-primary/40 bg-background/50 px-4 py-2 text-sm text-foreground backdrop-blur transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                {CATEGORY_LABELS[c]}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-3xl md:text-4xl">On the call sheet</h2>
          <Link
            to="/cast"
            search={{ q: undefined, category: undefined }}
            className="text-sm text-primary hover:underline"
          >
            See all profiles
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(featured ?? []).map((m) => (
            <article key={m.id} className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="aspect-[4/5] overflow-hidden bg-secondary">
                {m.photo_url ? (
                  <img
                    src={m.photo_url}
                    alt={`${m.full_name}, ${m.profession}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-display text-4xl text-muted-foreground">
                    {initials(m.full_name)}
                  </div>
                )}
              </div>
              <div className="space-y-1 p-4">
                <p className="text-xs uppercase tracking-widest text-primary">
                  {CATEGORY_LABELS[m.category]}
                </p>
                <h3 className="text-xl">{m.full_name}</h3>
                <p className="text-sm text-muted-foreground">{m.profession}</p>
                <div className="flex gap-3 pt-2 text-sm">
                  <a
                    href={`mailto:${m.contact_email}`}
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    <Mail className="h-4 w-4" /> Email
                  </a>
                  <a
                    href={`tel:${m.phone.replace(/\s/g, "")}`}
                    className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                  >
                    <Phone className="h-4 w-4" /> Call
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        CineCast Hub — cast, crew and clients, one call sheet.
      </footer>
    </div>
  );
}
