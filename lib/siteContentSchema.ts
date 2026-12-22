import { z } from 'zod';

/**
 * Shape of the editable website content (mirrors SiteContent in src/SiteContentContext.tsx).
 * Every section and field is optional because the site fills gaps from its built-in
 * defaults, but anything present must be the right kind of value. Lists replace the
 * defaults wholesale, so their entries must be complete. Unknown keys are dropped.
 */
const text = z.string().max(5000);
const shortText = z.string().max(500);
const textList = (maxItems: number) => z.array(shortText).max(maxItems);

const titledCard = z.object({ title: shortText, description: text });

export const siteContentSchema = z.object({
  brand: z
    .object({ firmName: shortText, subtitle: shortText, bookConsultationLabel: shortText })
    .partial()
    .optional(),
  hero: z
    .object({
      badge: shortText,
      headline: shortText,
      subheadline: text,
      primaryCta: shortText,
      secondaryCta: shortText,
      designation: shortText,
      designationLabel: shortText,
      experienceValue: shortText,
      experienceUnit: shortText,
      experienceLabel: shortText,
      sinceYear: shortText,
      sinceLabel: shortText,
    })
    .partial()
    .optional(),
  about: z
    .object({
      heading: shortText,
      title: shortText,
      bio1: text,
      bio2: text,
      clientsCount: shortText,
      clientsLabel: shortText,
      yearsCount: shortText,
      yearsLabel: shortText,
      values: z.array(titledCard).max(20),
      knowledgeBadge: shortText,
      knowledgeHeading: shortText,
      knowledgeIntro: text,
      knowledgePillars: z.array(titledCard).max(20),
      industriesBadge: shortText,
      industriesHeading: shortText,
      industriesIntro: text,
      industries: textList(100),
    })
    .partial()
    .optional(),
  services: z
    .object({
      heading: shortText,
      title: shortText,
      subtitle: text,
      learnMoreLabel: shortText,
      icaiNote: text,
      items: z
        .array(
          z.object({
            title: shortText,
            description: text,
            category: shortText,
            details: z.array(text).max(30),
            note: text,
          })
        )
        .max(30),
    })
    .partial()
    .optional(),
  articleship: z
    .object({
      badge: shortText,
      heading: shortText,
      title: shortText,
      lead: text,
      description: text,
      points: z.array(text).max(30),
      cardTitle: shortText,
      cardDescription: text,
      buttonLabel: shortText,
    })
    .partial()
    .optional(),
  faq: z
    .object({
      heading: shortText,
      title: shortText,
      intro: text,
      items: z.array(z.object({ question: text, answer: text })).max(50),
    })
    .partial()
    .optional(),
  contact: z
    .object({
      heading: shortText,
      subtitle: text,
      addressLines: textList(10),
      directLine: shortText,
      whatsappDisplay: shortText,
      whatsappNumber: z.string().regex(/^\d{8,15}$/, 'WhatsApp number must be 8-15 digits only'),
      email: z.string().email('Contact email must be a valid email address').max(160),
      workingHours: shortText,
      closedNote: shortText,
    })
    .partial()
    .optional(),
  footer: z
    .object({
      managementHeading: shortText,
      managementServices: textList(30),
      statutoryHeading: shortText,
      statutoryServices: textList(30),
      description: text,
      disclaimer: text,
      copyrightName: shortText,
    })
    .partial()
    .optional(),
  forms: z
    .object({
      consultationBadge: shortText,
      consultationTitle: shortText,
      consultationHoursNote: shortText,
      // The booking API accepts service names of 2-120 characters.
      consultationServices: z.array(z.string().max(120, 'Each consultation service must be 120 characters or fewer')).max(20),
      consultationSubmitLabel: shortText,
      consultationSuccessTitle: shortText,
      articleshipBadge: shortText,
      articleshipTitle: shortText,
      articleshipIntro: shortText,
      // The articleship API accepts up to 10 chosen areas of 80 characters each.
      articleshipAreas: z.array(z.string().max(80, 'Each area of interest must be 80 characters or fewer')).max(20),
      articleshipVisionLongLabel: shortText,
      articleshipVisionMidLabel: shortText,
      articleshipSubmitLabel: shortText,
      articleshipSuccessTitle: shortText,
    })
    .partial()
    .optional(),
});

export type ValidSiteContent = z.infer<typeof siteContentSchema>;

/** Short, readable description of the first few problems, for the admin. */
export function describeContentIssues(error: z.ZodError): string {
  return error.issues
    .slice(0, 3)
    .map((i) => `${i.path.join(' → ') || 'content'}: ${i.message}`)
    .join('; ');
}
