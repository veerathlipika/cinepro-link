export const CATEGORIES = [
  "actor",
  "actress",
  "videographer",
  "photographer",
  "cinematographer",
  "director",
  "producer",
  "customer",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  actor: "Actor",
  actress: "Actress",
  videographer: "Videographer",
  photographer: "Photographer",
  cinematographer: "Cinematographer",
  director: "Director",
  producer: "Producer",
  customer: "Customer / Selector",
};

export interface CastMember {
  id: string;
  full_name: string;
  category: Category;
  profession: string;
  company: string;
  contact_email: string;
  phone: string;
  city: string;
  bio: string;
  photo_url: string | null;
  showreel_url: string | null;
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
