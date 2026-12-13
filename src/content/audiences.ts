/**
 * Tailored versions of the home page, one per kind of role (or per
 * application). Share benholland.io/for/<slug> instead of the plain address
 * and that visitor gets the home page set up for them. Everything here is
 * optional: leave a field out to keep the default.
 *
 * Referrer headers aren't used: LinkedIn, email and most job boards hide
 * them, so a link of your own is the reliable way to know who's visiting.
 */
export type Audience = {
  /** The URL part: /for/<slug>. Keep it neutral, visitors can see it. */
  slug: string;
  /** For you only: who this link is for. Never shown on the site. */
  note: string;
  /** Replaces the grey line under "I'm Ben, a design engineer…". */
  lead?: string;
  /** Project slugs in the order to show them; any left out follow after. */
  order?: string[];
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
