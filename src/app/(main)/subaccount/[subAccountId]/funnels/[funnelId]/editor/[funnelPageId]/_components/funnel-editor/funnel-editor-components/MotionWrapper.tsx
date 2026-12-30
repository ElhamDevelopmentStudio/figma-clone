"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  AnimationPreset,
  EditorElement,
  useEditor,
} from "@/providers/editor/editor-provider";

const PRESET_VARIANTS: Record<
  Exclude<AnimationPreset, "none">,
  { initial: Record<string, number>; animate: Record<string, number> }
> = {
  "fade-up": {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
  },
  "fade-in": {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
  },
  "slide-left": {
    initial: { opacity: 0, x: 32 },
    animate: { opacity: 1, x: 0 },
  },
  "slide-right": {
    initial: { opacity: 0, x: -32 },
    animate: { opacity: 1, x: 0 },
  },
  "zoom-in": {
    initial: { opacity: 0, scale: 0.94 },
    animate: { opacity: 1, scale: 1 },
  },
};

const MotionWrapper = React.memo(function MotionWrapper({
  element,
  children,
}: {
  element: EditorElement;
  children: React.ReactNode;
}) {
  const { state } = useEditor();
  const isLiveOrPreview = state.editor.liveMode || state.editor.previewMode;
  const preset = element.animation?.preset;

  if (!isLiveOrPreview || !preset || preset === "none") {
    return <>{children}</>;
  }

  const v = PRESET_VARIANTS[preset];
  return (
    <motion.div
      initial={v.initial}
      whileInView={v.animate}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        duration: element.animation?.duration ?? 0.5,
        delay: element.animation?.delay ?? 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="w-full"
    >
      {children}
    </motion.div>
  );
});

export default MotionWrapper;
