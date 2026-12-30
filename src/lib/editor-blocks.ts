import { v4 } from "uuid";
import { EditorBtns, EditorElement } from "@/providers/editor/editor-provider";

export type PrebuiltBlockId =
  | "hero"
  | "navbar"
  | "features"
  | "pricing"
  | "faq"
  | "testimonials"
  | "stats"
  | "countdown"
  | "tabs"
  | "embed"
  | "split"
  | "lead-capture"
  | "checkout"
  | "cta-banner"
  | "footer";

export type PrebuiltBlockMeta = {
  id: PrebuiltBlockId;
  name: string;
  category: "Sections" | "Interactive" | "Conversion";
  description: string;
  create: () => EditorElement;
};

export function createElementByType(
  componentType: EditorBtns | "heading" | "button",
  customSrc?: string
): EditorElement | null {
  switch (componentType) {
    case "heading":
      return {
        id: v4(),
        name: "Heading",
        type: "text",
        content: { innerText: "Build something unforgettable" },
        styles: {
          color: "#09090b",
          fontSize: "36px",
          fontWeight: "700",
          lineHeight: "1.15",
          letterSpacing: "-0.02em",
          width: "100%",
        },
      };
    case "text":
      return {
        id: v4(),
        name: "Paragraph",
        type: "text",
        content: {
          innerText:
            "Double-click to edit this text directly on the canvas. Adjust typography, spacing, and color in the right inspector.",
        },
        styles: {
          color: "#52525b",
          fontSize: "16px",
          fontWeight: "400",
          lineHeight: "1.6",
          width: "100%",
        },
      };
    case "button":
    case "link":
      return {
        id: v4(),
        name: componentType === "button" ? "Button" : "Link",
        type: "link",
        content: {
          innerText: componentType === "button" ? "Get Started" : "Learn more",
          href: "#",
        },
        styles:
          componentType === "button"
            ? {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#10b981",
                color: "#09090b",
                fontWeight: "600",
                fontSize: "14px",
                paddingTop: "12px",
                paddingBottom: "12px",
                paddingLeft: "24px",
                paddingRight: "24px",
                borderRadius: "8px",
                textDecoration: "none",
                width: "fit-content",
              }
            : {
                color: "#10b981",
                fontSize: "15px",
                fontWeight: "500",
                textDecoration: "underline",
              },
      };
    case "image":
      return {
        id: v4(),
        name: "Image",
        type: "image",
        content: {
          src:
            customSrc ||
            "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80",
          alt: "Visual showcase",
        },
        styles: {
          width: "100%",
          height: "360px",
          objectFit: "cover",
          borderRadius: "12px",
        },
      };
    case "video":
      return {
        id: v4(),
        name: "Video",
        type: "video",
        content: {
          src: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        },
        styles: {
          width: "100%",
          height: "400px",
          borderRadius: "12px",
        },
      };
    case "contactForm":
      return {
        id: v4(),
        name: "Contact Form",
        type: "contactForm",
        content: {
          formTitle: "Start your project",
          formDescription:
            "Tell us about your goals and we will get back within 24 hours.",
          formButton: "Send Inquiry",
        },
        styles: {
          width: "100%",
        },
      };
    case "paymentForm":
      return {
        id: v4(),
        name: "Stripe Checkout",
        type: "paymentForm",
        content: [],
        styles: {
          width: "100%",
        },
      };
    case "container":
      return {
        id: v4(),
        name: "Stack",
        type: "container",
        content: [],
        styles: {
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          paddingTop: "24px",
          paddingBottom: "24px",
          paddingLeft: "24px",
          paddingRight: "24px",
          width: "100%",
          borderRadius: "12px",
        },
      };
    case "section":
      return {
        id: v4(),
        name: "Section",
        type: "section",
        content: [
          {
            id: v4(),
            name: "Container",
            type: "container",
            content: [],
            styles: {
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              width: "100%",
              maxWidth: "1100px",
              marginLeft: "auto",
              marginRight: "auto",
              paddingTop: "48px",
              paddingBottom: "48px",
              paddingLeft: "24px",
              paddingRight: "24px",
            },
          },
        ],
        styles: {
          width: "100%",
          paddingTop: "16px",
          paddingBottom: "16px",
        },
      };
    case "2Col":
      return {
        id: v4(),
        name: "2 Columns",
        type: "2Col",
        content: [
          {
            id: v4(),
            name: "Column 1",
            type: "container",
            content: [],
            styles: {
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              width: "100%",
              paddingTop: "16px",
              paddingBottom: "16px",
              paddingLeft: "16px",
              paddingRight: "16px",
            },
          },
          {
            id: v4(),
            name: "Column 2",
            type: "container",
            content: [],
            styles: {
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              width: "100%",
              paddingTop: "16px",
              paddingBottom: "16px",
              paddingLeft: "16px",
              paddingRight: "16px",
            },
          },
        ],
        styles: {
          display: "flex",
          gap: "24px",
          width: "100%",
        },
      };
    case "3Col":
      return {
        id: v4(),
        name: "3 Columns",
        type: "3Col",
        content: [1, 2, 3].map((n) => ({
          id: v4(),
          name: `Column ${n}`,
          type: "container",
          content: [],
          styles: {
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            width: "100%",
            paddingTop: "16px",
            paddingBottom: "16px",
            paddingLeft: "16px",
            paddingRight: "16px",
          },
        })),
        styles: {
          display: "flex",
          gap: "20px",
          width: "100%",
        },
      };
    case "navbar":
      return {
        id: v4(),
        name: "Navigation Bar",
        type: "navbar",
        styles: { width: "100%", backgroundColor: "#09090b", color: "#fafafa" },
        content: {
          brandName: "Northstar",
          ctaLabel: "Get Started",
          ctaHref: "#checkout",
          navLinks: [
            { label: "Features", href: "#features" },
            { label: "Pricing", href: "#pricing" },
            { label: "FAQ", href: "#faq" },
          ],
        },
      };
    case "pricing":
      return {
        id: v4(),
        name: "Pricing Table",
        type: "pricing",
        styles: { width: "100%", backgroundColor: "#ffffff", paddingTop: "64px", paddingBottom: "64px" },
        content: {
          heading: "Simple, transparent pricing",
          subheading: "Switch between monthly and yearly billing anytime.",
          tiers: [
            {
              name: "Starter",
              monthlyPrice: "$29",
              yearlyPrice: "$24",
              description: "For solo builders launching their first funnel.",
              features: ["1 Custom Subdomain", "Lead Capture Forms", "Email Support"],
              ctaLabel: "Start Free",
              ctaHref: "#checkout",
            },
            {
              name: "Growth",
              monthlyPrice: "$79",
              yearlyPrice: "$64",
              description: "Everything growing teams need to scale conversions.",
              features: ["Unlimited Funnels", "Stripe Connect Checkout", "Automated CRM Pipelines", "Priority Support"],
              ctaLabel: "Get Growth",
              ctaHref: "#checkout",
              featured: true,
            },
            {
              name: "Scale",
              monthlyPrice: "$199",
              yearlyPrice: "$159",
              description: "For agencies managing multiple client brands.",
              features: ["Unlimited Workspaces", "White-label Domains", "Dedicated Account Manager"],
              ctaLabel: "Contact Sales",
              ctaHref: "#contact",
            },
          ],
        },
      };
    case "faq":
      return {
        id: v4(),
        name: "FAQ Accordion",
        type: "faq",
        styles: { width: "100%", backgroundColor: "#fafafa", paddingTop: "64px", paddingBottom: "64px" },
        content: {
          heading: "Frequently asked questions",
          subheading: "Everything you need to know before getting started.",
          items: [
            {
              title: "How fast can we launch?",
              body: "You can publish your first multi-step funnel in under 15 minutes using our ready-made blocks.",
            },
            {
              title: "Does Stripe checkout support subscriptions?",
              body: "Yes — sell one-time products, recurring subscriptions, or let buyers pick multiple items at once.",
            },
            {
              title: "Can I cancel or switch plans anytime?",
              body: "Absolutely. There are no long-term lock-ins and you can change plans whenever you need.",
            },
          ],
        },
      };
    case "testimonials":
      return {
        id: v4(),
        name: "Testimonials",
        type: "testimonials",
        styles: { width: "100%", backgroundColor: "#ffffff", paddingTop: "64px", paddingBottom: "64px" },
        content: {
          heading: "Trusted by modern teams",
          items: [
            {
              title: "Maya Lin",
              meta: "Founder, Kestrel Studio",
              body: "We replaced three separate tools and launched our client's funnel in a single afternoon.",
            },
            {
              title: "Daniel Ortiz",
              meta: "Head of Growth, Verve",
              body: "Our checkout conversion jumped 28% after switching to selectable products.",
            },
            {
              title: "Sora Takahashi",
              meta: "Creative Director, Alder & Oak",
              body: "Clean, fast, and zero bloated templates fighting our brand typography.",
            },
          ],
        },
      };
    case "stats":
      return {
        id: v4(),
        name: "Stats Strip",
        type: "stats",
        styles: { width: "100%", backgroundColor: "#09090b", color: "#fafafa", paddingTop: "48px", paddingBottom: "48px" },
        content: {
          items: [
            { title: "Active Teams", value: "2,400+", body: "Shipping weekly" },
            { title: "Avg. Conversion", value: "14.8%", body: "Across checkout steps" },
            { title: "Uptime SLA", value: "99.98%", body: "Global edge hosting" },
            { title: "Setup Time", value: "< 5 min", body: "From draft to live" },
          ],
        },
      };
    case "countdown":
      return {
        id: v4(),
        name: "Countdown Timer",
        type: "countdown",
        styles: { width: "100%", backgroundColor: "#09090b", color: "#fafafa", paddingTop: "48px", paddingBottom: "48px" },
        content: {
          heading: "Launch offer ends soon",
          subheading: "Lock in founder pricing before the timer hits zero.",
          targetDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        },
      };
    case "tabs":
      return {
        id: v4(),
        name: "Interactive Tabs",
        type: "tabs",
        styles: { width: "100%", backgroundColor: "#ffffff", paddingTop: "56px", paddingBottom: "56px" },
        content: {
          heading: "Built for every stage of your funnel",
          items: [
            {
              title: "Design",
              body: "Compose responsive landing pages visually with live desktop, tablet, and mobile overrides.",
            },
            {
              title: "Convert",
              body: "Capture leads straight into your CRM pipeline and trigger automated follow-ups.",
            },
            {
              title: "Monetize",
              body: "Collect one-time or recurring Stripe payments with zero external plugins.",
            },
          ],
        },
      };
    case "embed":
      return {
        id: v4(),
        name: "Custom Embed",
        type: "embed",
        styles: { width: "100%", height: "420px", paddingTop: "16px", paddingBottom: "16px" },
        content: {
          embedUrl: "https://cal.com",
          heading: "Embedded Widget",
        },
      };
    case "divider":
      return {
        id: v4(),
        name: "Divider",
        type: "divider",
        styles: { width: "100%", paddingTop: "16px", paddingBottom: "16px", color: "#e4e4e7" },
        content: {},
      };
    case "icon":
      return {
        id: v4(),
        name: "Icon",
        type: "icon",
        styles: { color: "#10b981", width: "fit-content" },
        content: { iconName: "Sparkles", iconSize: 32 },
      };
    default:
      return null;
  }
}

export const PREBUILT_BLOCKS: PrebuiltBlockMeta[] = [
  {
    id: "hero",
    name: "Hero Section",
    category: "Sections",
    description: "Bold headline, supporting copy, and primary CTA button.",
    create: () => ({
      id: v4(),
      name: "Hero Section",
      type: "container",
      styles: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        gap: "20px",
        paddingTop: "80px",
        paddingBottom: "80px",
        paddingLeft: "32px",
        paddingRight: "32px",
        backgroundColor: "#09090b",
        width: "100%",
      },
      content: [
        {
          id: v4(),
          name: "Headline",
          type: "text",
          content: { innerText: "Ship client funnels in minutes, not weeks." },
          styles: {
            color: "#fafafa",
            fontSize: "48px",
            fontWeight: "700",
            lineHeight: "1.08",
            letterSpacing: "-0.03em",
            maxWidth: "760px",
          },
        },
        {
          id: v4(),
          name: "Subheading",
          type: "text",
          content: {
            innerText:
              "Everything your agency needs to launch high-converting landing pages, capture leads, and collect Stripe payments.",
          },
          styles: {
            color: "#a1a1aa",
            fontSize: "18px",
            fontWeight: "400",
            lineHeight: "1.6",
            maxWidth: "560px",
          },
        },
        {
          id: v4(),
          name: "Primary CTA",
          type: "link",
          content: { innerText: "Get Started Now", href: "#checkout" },
          styles: {
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#10b981",
            color: "#09090b",
            fontWeight: "600",
            fontSize: "15px",
            paddingTop: "14px",
            paddingBottom: "14px",
            paddingLeft: "28px",
            paddingRight: "28px",
            borderRadius: "10px",
            marginTop: "8px",
          },
        },
      ],
    }),
  },
  {
    id: "features",
    name: "3-Column Features",
    category: "Sections",
    description: "Three structured value-prop cards in a responsive row.",
    create: () => ({
      id: v4(),
      name: "Features Section",
      type: "container",
      styles: {
        display: "flex",
        flexDirection: "column",
        gap: "32px",
        paddingTop: "64px",
        paddingBottom: "64px",
        paddingLeft: "32px",
        paddingRight: "32px",
        backgroundColor: "#ffffff",
        width: "100%",
      },
      content: [
        {
          id: v4(),
          name: "Section Title",
          type: "text",
          content: { innerText: "Built for speed and conversion" },
          styles: {
            color: "#09090b",
            fontSize: "32px",
            fontWeight: "700",
            textAlign: "center",
            letterSpacing: "-0.02em",
          },
        },
        {
          id: v4(),
          name: "Feature Columns",
          type: "3Col",
          styles: {
            display: "flex",
            gap: "20px",
            width: "100%",
            maxWidth: "1040px",
            marginLeft: "auto",
            marginRight: "auto",
          },
          content: [
            {
              title: "Instant Publishing",
              body: "Launch directly to a custom subdomain with zero server configuration.",
            },
            {
              title: "Built-in CRM",
              body: "Every form submission routes straight into your sales pipeline.",
            },
            {
              title: "Native Checkout",
              body: "Collect one-time and recurring Stripe payments right on the page.",
            },
          ].map((f) => ({
            id: v4(),
            name: f.title,
            type: "container",
            styles: {
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              paddingTop: "24px",
              paddingBottom: "24px",
              paddingLeft: "24px",
              paddingRight: "24px",
              borderRadius: "12px",
              backgroundColor: "#f4f4f5",
              width: "100%",
            },
            content: [
              {
                id: v4(),
                name: "Feature Title",
                type: "text",
                content: { innerText: f.title },
                styles: {
                  color: "#09090b",
                  fontSize: "18px",
                  fontWeight: "600",
                },
              },
              {
                id: v4(),
                name: "Feature Copy",
                type: "text",
                content: { innerText: f.body },
                styles: {
                  color: "#52525b",
                  fontSize: "14px",
                  lineHeight: "1.6",
                },
              },
            ],
          })),
        },
      ],
    }),
  },
  {
    id: "split",
    name: "Split Media & Copy",
    category: "Sections",
    description: "Two-column showcase pairing visual media with copy.",
    create: () => ({
      id: v4(),
      name: "Split Showcase",
      type: "2Col",
      styles: {
        display: "flex",
        alignItems: "center",
        gap: "40px",
        paddingTop: "64px",
        paddingBottom: "64px",
        paddingLeft: "32px",
        paddingRight: "32px",
        backgroundColor: "#fafafa",
        width: "100%",
      },
      content: [
        {
          id: v4(),
          name: "Copy Column",
          type: "container",
          styles: {
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            width: "100%",
          },
          content: [
            {
              id: v4(),
              name: "Title",
              type: "text",
              content: { innerText: "Designed to convert every visitor" },
              styles: {
                color: "#09090b",
                fontSize: "32px",
                fontWeight: "700",
                lineHeight: "1.15",
              },
            },
            {
              id: v4(),
              name: "Body",
              type: "text",
              content: {
                innerText:
                  "Pair product visuals or video demos with crisp messaging so prospects understand your offer in seconds.",
              },
              styles: {
                color: "#52525b",
                fontSize: "15px",
                lineHeight: "1.6",
              },
            },
            {
              id: v4(),
              name: "Action Link",
              type: "link",
              content: { innerText: "Explore Offer →", href: "#" },
              styles: {
                color: "#10b981",
                fontSize: "15px",
                fontWeight: "600",
              },
            },
          ],
        },
        {
          id: v4(),
          name: "Media Column",
          type: "container",
          styles: { width: "100%" },
          content: [
            {
              id: v4(),
              name: "Showcase Image",
              type: "image",
              content: {
                src: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80",
                alt: "Product showcase",
              },
              styles: {
                width: "100%",
                height: "320px",
                objectFit: "cover",
                borderRadius: "14px",
              },
            },
          ],
        },
      ],
    }),
  },
  {
    id: "lead-capture",
    name: "Lead Capture",
    category: "Conversion",
    description: "Centered pitch paired with a live CRM contact form.",
    create: () => ({
      id: v4(),
      name: "Lead Capture Section",
      type: "container",
      styles: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "24px",
        paddingTop: "64px",
        paddingBottom: "64px",
        paddingLeft: "24px",
        paddingRight: "24px",
        backgroundColor: "#f4f4f5",
        width: "100%",
      },
      content: [
        {
          id: v4(),
          name: "Lead Form",
          type: "contactForm",
          content: {
            formTitle: "Request a custom proposal",
            formDescription:
              "Share your details and our team will reach out today.",
            formButton: "Get My Proposal",
          },
          styles: { width: "100%", maxWidth: "520px" },
        },
      ],
    }),
  },
  {
    id: "checkout",
    name: "Stripe Checkout",
    category: "Conversion",
    description: "Embedded Stripe checkout linked to your funnel products.",
    create: () => ({
      id: v4(),
      name: "Checkout Section",
      type: "container",
      styles: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "20px",
        paddingTop: "64px",
        paddingBottom: "64px",
        paddingLeft: "24px",
        paddingRight: "24px",
        backgroundColor: "#ffffff",
        width: "100%",
      },
      content: [
        {
          id: v4(),
          name: "Checkout Title",
          type: "text",
          content: { innerText: "Complete your order" },
          styles: {
            color: "#09090b",
            fontSize: "28px",
            fontWeight: "700",
            textAlign: "center",
          },
        },
        {
          id: v4(),
          name: "Stripe Checkout",
          type: "paymentForm",
          content: [],
          styles: { width: "100%", maxWidth: "900px" },
        },
      ],
    }),
  },
  {
    id: "cta-banner",
    name: "CTA Banner",
    category: "Conversion",
    description: "High-contrast obsidian banner to close the page.",
    create: () => ({
      id: v4(),
      name: "CTA Banner",
      type: "container",
      styles: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        gap: "16px",
        paddingTop: "56px",
        paddingBottom: "56px",
        paddingLeft: "32px",
        paddingRight: "32px",
        backgroundColor: "#09090b",
        width: "100%",
      },
      content: [
        {
          id: v4(),
          name: "Banner Title",
          type: "text",
          content: { innerText: "Ready to get started?" },
          styles: {
            color: "#fafafa",
            fontSize: "34px",
            fontWeight: "700",
            letterSpacing: "-0.02em",
          },
        },
        {
          id: v4(),
          name: "Banner CTA",
          type: "link",
          content: { innerText: "Launch Now", href: "#" },
          styles: {
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#10b981",
            color: "#09090b",
            fontWeight: "600",
            fontSize: "14px",
            paddingTop: "12px",
            paddingBottom: "12px",
            paddingLeft: "24px",
            paddingRight: "24px",
            borderRadius: "8px",
          },
        },
      ],
    }),
  },
  {
    id: "navbar",
    name: "Navigation Bar",
    category: "Interactive",
    description: "Sticky header with links, CTA button, and mobile menu.",
    create: () => createElementByType("navbar")!,
  },
  {
    id: "pricing",
    name: "Pricing Table",
    category: "Interactive",
    description: "3-tier pricing cards with Monthly/Yearly toggle.",
    create: () => createElementByType("pricing")!,
  },
  {
    id: "faq",
    name: "FAQ Accordion",
    category: "Interactive",
    description: "Expandable Q&A items with smooth animated transitions.",
    create: () => createElementByType("faq")!,
  },
  {
    id: "testimonials",
    name: "Testimonials",
    category: "Sections",
    description: "3-column customer proof cards with ratings.",
    create: () => createElementByType("testimonials")!,
  },
  {
    id: "stats",
    name: "Stats Strip",
    category: "Sections",
    description: "High-contrast 4-metric KPI highlight band.",
    create: () => createElementByType("stats")!,
  },
  {
    id: "countdown",
    name: "Countdown Timer",
    category: "Interactive",
    description: "Live ticking launch countdown for urgent offers.",
    create: () => createElementByType("countdown")!,
  },
  {
    id: "tabs",
    name: "Interactive Tabs",
    category: "Interactive",
    description: "Clickable tabbed feature switcher.",
    create: () => createElementByType("tabs")!,
  },
  {
    id: "embed",
    name: "Custom Embed",
    category: "Interactive",
    description: "Embed Calendly, Typeform, Maps, or any iframe URL.",
    create: () => createElementByType("embed")!,
  },
  {
    id: "footer",
    name: "Footer",
    category: "Sections",
    description: "Minimal brand footer strip.",
    create: () => ({
      id: v4(),
      name: "Footer",
      type: "container",
      styles: {
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingTop: "28px",
        paddingBottom: "28px",
        paddingLeft: "32px",
        paddingRight: "32px",
        backgroundColor: "#09090b",
        borderTop: "1px solid #27272a",
        width: "100%",
      },
      content: [
        {
          id: v4(),
          name: "Brand",
          type: "text",
          content: { innerText: "© 2026 Your Brand. All rights reserved." },
          styles: { color: "#a1a1aa", fontSize: "13px" },
        },
        {
          id: v4(),
          name: "Contact Link",
          type: "link",
          content: { innerText: "Contact", href: "#" },
          styles: { color: "#10b981", fontSize: "13px", fontWeight: "500" },
        },
      ],
    }),
  },
];
