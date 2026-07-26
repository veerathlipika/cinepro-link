import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Building2, Mail, MapPin, Phone, PlayCircle } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORIES, CATEGORY_LABELS, initials, type CastMember, type Category } from "@/lib/casting";

interface CastSearch {
  q?: string;
  category?: Category;
}

export const Route = createFileRoute("/cast")({
  validateSearch: (search: Record<string, unknown>): CastSearch => ({
    q: typeof search.q === "string" && search.q ? search.q : undefined,
    category: CATEGORIES.includes(search.category as Category)
      ? (search.category as Category)
      : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Cast & Crew Directory — CineCast Hub" },
      {
        name: "description",
        content:
          "Browse every actor, actress, director, cinematographer, photographer, videographer and producer on CineCast Hub with direct email and phone contact.",
      },
      { property: "og:title", content: "Cast & Crew Directory — CineCast Hub" },
      {
        property: "og:description",
        content: "Filter talent by category and contact them directly by email or phone.",
      },
    ],
  }),
  component: CastPage,
});

function CastPage() {
  const { q, category } = Route.useSearch() as CastSearch;

  const { data, isLoading } = useQuery({
    queryKey: ["cast", q ?? "", category ?? ""],
    queryFn: async () => {
      let query = supabase.from("cast_members").select("*").order("full_name");
      if (category) query = query.eq("category", category);
      if (q) {
        const like = `%${q}%`;
        query = query.or(
          `full_name.ilike.${like},profession.ilike.${like},company.ilike.${like},city.ilike.${like}`,
        );
      }
      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as CastMember[];
    },
  });

  const members = data ?? [];

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main className="mx-auto max-w-7xl px-4 py-10">
        <h1 className="text-4xl md:text-5xl">
          {category ? `${CATEGORY_LABELS[category]}s` : "All cast & crew"}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {q ? `Results for "${q}" — ` : ""}
          {isLoading ? "Loading profiles…" : `${members.length} profile(s)`}
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            to="/cast"
            search={{ q, category: undefined }}
            className={`rounded-full border px-3 py-1 text-sm ${
              category ? "border-border text-muted-foreground" : "border-primary text-primary"
            }`}
          >
            All
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c}
              to="/cast"
              search={{ q, category: c }}
              className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                category === c
                  ? "border-primary text-primary"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {CATEGORY_LABELS[c]}
            </Link>
          ))}
        </div>

        {!isLoading && members.length === 0 && (
          <p className="mt-16 text-center text-muted-foreground">
            No profiles match this search yet.
          </p>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {members.map((m) => (
            <article
              key={m.id}
              className="flex gap-4 rounded-xl border border-border bg-card p-4 transition-shadow hover:marquee-shadow"
            >
              <div className="h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-secondary">
                {m.photo_url ? (
                  <img
                    src={m.photo_url}
                    alt={`${m.full_name}, ${m.profession}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-display text-3xl text-muted-foreground">
                    {initials(m.full_name)}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs uppercase tracking-widest text-primary">
                  {CATEGORY_LABELS[m.category]}
                </p>
                <h2 className="truncate text-2xl">{m.full_name}</h2>
                <p className="text-sm text-muted-foreground">{m.profession || "—"}</p>

                <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                  {m.company && (
                    <p className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 shrink-0" /> <span className="truncate">{m.company}</span>
                    </p>
                  )}
                  {m.city && (
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0" /> {m.city}
                    </p>
                  )}
                </div>

                {m.bio && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{m.bio}</p>}

                <div className="mt-3 flex flex-wrap gap-3 text-sm">
                  {m.contact_email && (
                    <a
                      href={`mailto:${m.contact_email}`}
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      <Mail className="h-4 w-4" /> {m.contact_email}
                    </a>
                  )}
                  {m.phone && (
                    <a
                      href={`tel:${m.phone.replace(/\s/g, "")}`}
                      className="inline-flex items-center gap-1 hover:text-primary"
                    >
                      <Phone className="h-4 w-4" /> {m.phone}
                    </a>
                  )}
                  {m.showreel_url && (
                    <a
                      href={m.showreel_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-primary"
                    >
                      <PlayCircle className="h-4 w-4" /> Showreel
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
