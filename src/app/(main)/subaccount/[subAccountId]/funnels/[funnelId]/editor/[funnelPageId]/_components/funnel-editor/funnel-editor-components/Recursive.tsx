import { EditorElement } from "@/providers/editor/editor-provider";
import React from "react";
import TextComponent from "./Text";
import Container from "./Container";
import VideoComponent from "./Video";
import LinkComponent from "./LinkComponent";
import ContactFormComponent from "./ContactFormComponent";
import Checkout from "./Checkout";
import ImageComponent from "./ImageComponent";
import MotionWrapper from "./MotionWrapper";
import {
  CountdownBlock,
  DividerBlock,
  EmbedBlock,
  FaqBlock,
  IconBlock,
  NavbarBlock,
  PricingBlock,
  StatsBlock,
  TabsBlock,
  TestimonialsBlock,
} from "./InteractiveBlocks";

type Props = {
  element: EditorElement;
};

const Recursive = React.memo(({ element }: Props) => {
  const renderNode = () => {
    switch (element.type) {
      case "text":
        return <TextComponent element={element} />;
      case "__body":
      case "container":
      case "2Col":
      case "3Col":
      case "section":
        return <Container element={element} />;
      case "video":
        return <VideoComponent element={element} />;
      case "contactForm":
        return <ContactFormComponent element={element} />;
      case "paymentForm":
        return <Checkout element={element} />;
      case "image":
        return <ImageComponent element={element} />;
      case "link":
        return <LinkComponent element={element} />;
      case "navbar":
        return <NavbarBlock element={element} />;
      case "pricing":
        return <PricingBlock element={element} />;
      case "faq":
        return <FaqBlock element={element} />;
      case "testimonials":
        return <TestimonialsBlock element={element} />;
      case "stats":
        return <StatsBlock element={element} />;
      case "countdown":
        return <CountdownBlock element={element} />;
      case "tabs":
        return <TabsBlock element={element} />;
      case "embed":
        return <EmbedBlock element={element} />;
      case "divider":
        return <DividerBlock element={element} />;
      case "icon":
        return <IconBlock element={element} />;
      default:
        return null;
    }
  };

  if (element.type === "__body") {
    return renderNode();
  }

  return <MotionWrapper element={element}>{renderNode()}</MotionWrapper>;
});

Recursive.displayName = "Recursive";

export default Recursive;
