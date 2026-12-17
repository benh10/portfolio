/**
 * Tailored versions of the site, one per kind of role (or per application).
 * Share <slug>.benholland.io (or benholland.io/for/<slug>) instead of the
 * plain address and that visitor gets the site set up for them. Everything
 * here is optional: leave a field out to keep the default.
 *
 * To add one: add an entry here, then add <slug>.benholland.io as a domain
 * on the Vercel project. DNS is at Squarespace: a CNAME for the subdomain
 * (or one * wildcard CNAME) pointing at Vercel.
 *
 * Referrer headers aren't used: LinkedIn, email and most job boards hide
 * them, so a link of your own is the reliable way to know who's visiting.
 */
export type Audience = {
  /** The URL part: /for/<slug>. Keep it neutral, visitors can see it. */
  slug: string;
  /** For you only: who this link is for. Never shown on the site. */
  note: string;
  /** Replaces "a design engineer" in "I’m Ben, a design engineer in San Francisco." */
  title?: string;
  /** Replaces the grey line under "I'm Ben, a design engineer…". */
  lead?: string;
  /** Project slugs in the order to show them; any left out follow after. */
  order?: string[];
  /** Replaces the "I’m looking for…" line on Connect. */
  looking?: string;
  /** Show Professional experience above the Shillington projects. */
  experienceFirst?: boolean;
};

export const AUDIENCES: Audience[] = [
  {
    slug: "brand",
    note: "Engineer on a brand or web team (marketing site, brand system).",
    lead: "I design and build brands for the web, from the identity to the code.",
    order: ["soccer-fours", "spil-expo", "keen", "positive-space"],
  },
  {
    slug: "product",
    note: "Design engineer on a product team.",
    lead: "I design and build products, from the interface to the code.",
    order: ["soccer-fours", "positive-space", "keen", "spil-expo"],
    experienceFirst: true,
  },
];

export function findAudience(slug: string | null | undefined) {
  return slug ? AUDIENCES.find((a) => a.slug === slug) : undefined;
}

/** Hosts the site answers on as itself; any other subdomain is an audience. */
const SITE_HOSTS = ["www", "ben-holland-portfolio"];

/**
 * The audience a host name stands for: brand.benholland.io -> brand (also
 * brand.localhost for local testing). Undefined for the main site.
 */
export function audienceForHost(host: string | null | undefined) {
  const name = (host ?? "").split(":")[0].toLowerCase();
  const m = name.match(/^([a-z0-9-]+)\.(benholland\.io|localhost)$/);
  if (!m || SITE_HOSTS.includes(m[1])) return undefined;
  return findAudience(m[1]);
}

/** Request header the proxy sets to tell pages which audience this is. */
export const AUDIENCE_HEADER = "x-bh-audience";
/** Cookie that keeps a /for/<slug> visitor's audience on the other pages. */
export const AUDIENCE_COOKIE = "bh-for";
