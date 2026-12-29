import { v4 } from "uuid";
import { EditorBtns, EditorElement } from "@/providers/editor/editor-provider";

export type PrebuiltBlockId =
  | "hero"
  | "features"
  | "split"
  | "lead-capture"
  | "checkout"
  | "cta-banner"
  | "footer";

export type PrebuiltBlockMeta = {
  id: PrebuiltBlockId;
  name: string;
  category: "Sections" | "Conversion";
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
