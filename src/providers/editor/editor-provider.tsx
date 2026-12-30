"use client";

import { FunnelPage } from "@prisma/client";
import React, { useContext } from "react";
import { v4 } from "uuid";

export type DeviceTypes = "Desktop" | "Mobile" | "Tablet";

export type AnimationPreset =
  | "none"
  | "fade-up"
  | "fade-in"
  | "slide-left"
  | "slide-right"
  | "zoom-in";

export type ElementAnimation = {
  preset: AnimationPreset;
  duration?: number;
  delay?: number;
};

export type EditorElement = {
  id: string;
  styles: React.CSSProperties;
  tabletStyles?: React.CSSProperties;
  mobileStyles?: React.CSSProperties;
  hoverStyles?: React.CSSProperties;
  hiddenOn?: DeviceTypes[];
  locked?: boolean;
  hidden?: boolean;
  animation?: ElementAnimation;
  name: string;
  type: EditorBtns;
  content:
    | EditorElement[]
    | {
        href?: string;
        innerText?: string;
        html?: string;
        src?: string;
        formTitle?: string;
        formDescription?: string;
        formButton?: string;
        showPhone?: boolean;
        showCompany?: boolean;
        showMessage?: boolean;
        successMessage?: string;
        alt?: string;
        // Interactive blocks
        brandName?: string;
        ctaLabel?: string;
        ctaHref?: string;
        navLinks?: { label: string; href: string }[];
        heading?: string;
        subheading?: string;
        targetDate?: string;
        embedUrl?: string;
        iconName?: string;
        iconSize?: number;
        items?: {
          title: string;
          body: string;
          meta?: string;
          value?: string;
        }[];
        tiers?: {
          name: string;
          monthlyPrice: string;
          yearlyPrice: string;
          description: string;
          features: string[];
          ctaLabel: string;
          ctaHref: string;
          featured?: boolean;
        }[];
      };
};

export type Editor = {
  funnelPageId: string;
  liveMode: boolean;
  elements: EditorElement[];
  selectedElement: EditorElement;
  device: DeviceTypes;
  previewMode: boolean;
  wireframeMode: boolean;
  zoom: number;
  clipboardStyles: React.CSSProperties | null;
  dirty: boolean;
};

export type HistoryState = {
  currentIndex: number;
  history: Editor[];
};

export type EditorState = {
  editor: Editor;
  history: HistoryState;
};

export type EditorBtns =
  | "text"
  | "container"
  | "section"
  | "contactForm"
  | "paymentForm"
  | "link"
  | "2Col"
  | "video"
  | "__body"
  | "image"
  | "3Col"
  | "navbar"
  | "pricing"
  | "faq"
  | "testimonials"
  | "stats"
  | "countdown"
  | "tabs"
  | "embed"
  | "divider"
  | "icon"
  | null;

export type EditorAction =
  | {
      type: "ADD_ELEMENT";
      payload: {
        containerId: string;
        elementDetails: EditorElement;
      };
    }
  | {
      type: "INSERT_ELEMENT_AT";
      payload: {
        containerId: string;
        index: number;
        elementDetails: EditorElement;
      };
    }
  | {
      type: "MOVE_NODE";
      payload: {
        nodeId: string;
        targetContainerId: string;
        targetIndex: number;
      };
    }
  | {
      type: "WRAP_IN_CONTAINER";
      payload: {
        elementId: string;
      };
    }
  | {
      type: "UPDATE_ELEMENT";
      payload: {
        elementDetails: EditorElement;
      };
    }
  | {
      type: "DELETE_ELEMENT";
      payload: {
        elementDetails: EditorElement;
      };
    }
  | {
      type: "DUPLICATE_ELEMENT";
      payload: {
        elementId: string;
      };
    }
  | {
      type: "MOVE_ELEMENT";
      payload: {
        elementId: string;
        direction: "up" | "down";
      };
    }
  | {
      type: "CHANGE_CLICKED_ELEMENT";
      payload: {
        elementDetails?:
          | EditorElement
          | {
              id: "";
              content: [];
              name: "";
              styles: {};
              type: null;
            };
      };
    }
  | {
      type: "CHANGE_DEVICE";
      payload: {
        device: DeviceTypes;
      };
    }
  | {
      type: "TOGGLE_PREVIEW_MODE";
    }
  | {
      type: "TOGGLE_LIVE_MODE";
      payload?: {
        value: boolean;
      };
    }
  | {
      type: "TOGGLE_WIREFRAME";
    }
  | {
      type: "SET_ZOOM";
      payload: {
        zoom: number;
      };
    }
  | {
      type: "COPY_STYLES";
      payload: {
        styles: React.CSSProperties;
      };
    }
  | {
      type: "PASTE_STYLES";
      payload: {
        elementId: string;
      };
    }
  | {
      type: "MARK_SAVED";
    }
  | { type: "REDO" }
  | { type: "UNDO" }
  | {
      type: "LOAD_DATA";
      payload: {
        elements: EditorElement[];
        withLive: boolean;
      };
    }
  | {
      type: "CLEAR_HISTORY";
    }
  | {
      type: "SET_FUNNELPAGE_ID";
      payload: {
        funnelPageId: string;
      };
    };

const EMPTY_SELECTION: EditorElement = {
  id: "",
  content: [],
  name: "",
  styles: {},
  type: null,
};

const initialEditorState: EditorState["editor"] = {
  device: "Desktop",
  previewMode: false,
  liveMode: false,
  wireframeMode: false,
  zoom: 1,
  clipboardStyles: null,
  dirty: false,
  elements: [
    {
      content: [],
      id: "__body",
      name: "Body",
      styles: {},
      type: "__body",
    },
  ],
  selectedElement: EMPTY_SELECTION,
  funnelPageId: "",
};

const initialHistoryState: HistoryState = {
  currentIndex: 0,
  history: [initialEditorState],
};

const initialState: EditorState = {
  editor: initialEditorState,
  history: initialHistoryState,
};

/**
 * Merges base Desktop styles with active breakpoint overrides for accurate canvas preview.
 */
export function getEffectiveStyles(
  el: EditorElement,
  device: DeviceTypes
): React.CSSProperties {
  if (device === "Mobile") {
    return {
      ...el.styles,
      ...(el.tabletStyles || {}),
      ...(el.mobileStyles || {}),
    };
  }
  if (device === "Tablet") {
    return {
      ...el.styles,
      ...(el.tabletStyles || {}),
    };
  }
  return el.styles || {};
}

/**
 * Returns the ancestor breadcrumb chain from `__body` down to `targetId`.
 */
export function findElementPath(
  elements: EditorElement[],
  targetId: string
): EditorElement[] {
  if (!targetId) return [];
  for (const el of elements) {
    if (el.id === targetId) return [el];
    if (Array.isArray(el.content)) {
      const sub = findElementPath(el.content, targetId);
      if (sub.length > 0) return [el, ...sub];
    }
  }
  return [];
}

const pushHistory = (
  state: EditorState,
  updatedEditor: Editor
): EditorState => {
  const nextEditor: Editor = { ...updatedEditor, dirty: true };
  const truncated = state.history.history.slice(
    0,
    state.history.currentIndex + 1
  );
  const nextHistory = [...truncated, nextEditor].slice(-60);
  return {
    ...state,
    editor: nextEditor,
    history: {
      history: nextHistory,
      currentIndex: nextHistory.length - 1,
    },
  };
};

const cloneWithFreshIds = (el: EditorElement): EditorElement => ({
  ...el,
  id: v4(),
  styles: { ...el.styles },
  tabletStyles: el.tabletStyles ? { ...el.tabletStyles } : undefined,
  mobileStyles: el.mobileStyles ? { ...el.mobileStyles } : undefined,
  hoverStyles: el.hoverStyles ? { ...el.hoverStyles } : undefined,
  hiddenOn: el.hiddenOn ? [...el.hiddenOn] : undefined,
  content: Array.isArray(el.content)
    ? el.content.map(cloneWithFreshIds)
    : { ...el.content },
});

const addElement = (
  elements: EditorElement[],
  containerId: string,
  elementDetails: EditorElement
): EditorElement[] =>
  elements.map((element) => {
    if (element.id === containerId && Array.isArray(element.content)) {
      return {
        ...element,
        content: [...element.content, elementDetails],
      };
    }
    if (Array.isArray(element.content)) {
      return {
        ...element,
        content: addElement(element.content, containerId, elementDetails),
      };
    }
    return element;
  });

const insertElementAt = (
  elements: EditorElement[],
  containerId: string,
  index: number,
  elementDetails: EditorElement
): EditorElement[] =>
  elements.map((element) => {
    if (element.id === containerId && Array.isArray(element.content)) {
      const next = [...element.content];
      const clamped = Math.max(0, Math.min(index, next.length));
      next.splice(clamped, 0, elementDetails);
      return { ...element, content: next };
    }
    if (Array.isArray(element.content)) {
      return {
        ...element,
        content: insertElementAt(
          element.content,
          containerId,
          index,
          elementDetails
        ),
      };
    }
    return element;
  });

const extractNode = (
  elements: EditorElement[],
  nodeId: string
): { tree: EditorElement[]; extracted: EditorElement | null } => {
  let extracted: EditorElement | null = null;
  const tree: EditorElement[] = [];

  for (const el of elements) {
    if (el.id === nodeId) {
      extracted = el;
      continue;
    }
    if (Array.isArray(el.content)) {
      const res = extractNode(el.content, nodeId);
      if (res.extracted) extracted = res.extracted;
      tree.push({ ...el, content: res.tree });
    } else {
      tree.push(el);
    }
  }

  return { tree, extracted };
};

const containsNodeId = (el: EditorElement, targetId: string): boolean => {
  if (el.id === targetId) return true;
  if (Array.isArray(el.content)) {
    return el.content.some((child) => containsNodeId(child, targetId));
  }
  return false;
};

const updateElement = (
  elements: EditorElement[],
  elementDetails: EditorElement
): EditorElement[] =>
  elements.map((element) => {
    if (element.id === elementDetails.id) {
      return {
        ...element,
        ...elementDetails,
      };
    }
    if (Array.isArray(element.content)) {
      return {
        ...element,
        content: updateElement(element.content, elementDetails),
      };
    }
    return element;
  });

const deleteElement = (
  elements: EditorElement[],
  targetId: string
): EditorElement[] =>
  elements
    .filter((element) => element.id !== targetId)
    .map((element) => {
      if (Array.isArray(element.content)) {
        return {
          ...element,
          content: deleteElement(element.content, targetId),
        };
      }
      return element;
    });

const duplicateElementInTree = (
  elements: EditorElement[],
  targetId: string
): { elements: EditorElement[]; cloned?: EditorElement } => {
  let cloned: EditorElement | undefined;
  const next: EditorElement[] = [];

  for (const el of elements) {
    if (el.id === targetId && el.type !== "__body") {
      cloned = cloneWithFreshIds(el);
      next.push(el, cloned);
    } else if (Array.isArray(el.content)) {
      const res = duplicateElementInTree(el.content, targetId);
      if (res.cloned) cloned = res.cloned;
      next.push({ ...el, content: res.elements });
    } else {
      next.push(el);
    }
  }

  return { elements: next, cloned };
};

const wrapElementInTree = (
  elements: EditorElement[],
  targetId: string
): { elements: EditorElement[]; wrapper?: EditorElement } => {
  let wrapper: EditorElement | undefined;
  const next = elements.map((el) => {
    if (el.id === targetId && el.type !== "__body") {
      wrapper = {
        id: v4(),
        name: "Stack",
        type: "container",
        styles: {
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          paddingTop: "16px",
          paddingBottom: "16px",
          paddingLeft: "16px",
          paddingRight: "16px",
          width: "100%",
        },
        content: [el],
      };
      return wrapper;
    }
    if (Array.isArray(el.content)) {
      const res = wrapElementInTree(el.content, targetId);
      if (res.wrapper) wrapper = res.wrapper;
      return { ...el, content: res.elements };
    }
    return el;
  });

  return { elements: next, wrapper };
};

const moveElementInTree = (
  elements: EditorElement[],
  targetId: string,
  direction: "up" | "down"
): EditorElement[] => {
  const idx = elements.findIndex((el) => el.id === targetId);
  if (idx !== -1) {
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= elements.length) return elements;
    const copy = [...elements];
    const [moved] = copy.splice(idx, 1);
    copy.splice(swapIdx, 0, moved);
    return copy;
  }

  return elements.map((el) => {
    if (Array.isArray(el.content)) {
      return {
        ...el,
        content: moveElementInTree(el.content, targetId, direction),
      };
    }
    return el;
  });
};

const pasteStylesInTree = (
  elements: EditorElement[],
  targetId: string,
  styles: React.CSSProperties,
  device: DeviceTypes
): { elements: EditorElement[]; updated?: EditorElement } => {
  let updated: EditorElement | undefined;
  const next = elements.map((el) => {
    if (el.id === targetId) {
      if (device === "Mobile") {
        updated = { ...el, mobileStyles: { ...(el.mobileStyles || {}), ...styles } };
      } else if (device === "Tablet") {
        updated = { ...el, tabletStyles: { ...(el.tabletStyles || {}), ...styles } };
      } else {
        updated = { ...el, styles: { ...el.styles, ...styles } };
      }
      return updated;
    }
    if (Array.isArray(el.content)) {
      const res = pasteStylesInTree(el.content, targetId, styles, device);
      if (res.updated) updated = res.updated;
      return { ...el, content: res.elements };
    }
    return el;
  });
  return { elements: next, updated };
};

const editorReducer = (
  state: EditorState = initialState,
  action: EditorAction
): EditorState => {
  switch (action.type) {
    case "ADD_ELEMENT": {
      const updatedElements = addElement(
        state.editor.elements,
        action.payload.containerId,
        action.payload.elementDetails
      );
      return pushHistory(state, {
        ...state.editor,
        elements: updatedElements,
        selectedElement: action.payload.elementDetails,
      });
    }

    case "INSERT_ELEMENT_AT": {
      const updatedElements = insertElementAt(
        state.editor.elements,
        action.payload.containerId,
        action.payload.index,
        action.payload.elementDetails
      );
      return pushHistory(state, {
        ...state.editor,
        elements: updatedElements,
        selectedElement: action.payload.elementDetails,
      });
    }

    case "MOVE_NODE": {
      const { nodeId, targetContainerId, targetIndex } = action.payload;
      if (nodeId === "__body" || nodeId === targetContainerId) return state;

      const { tree, extracted } = extractNode(state.editor.elements, nodeId);
      if (!extracted) return state;

      // Prevent dropping a parent into its own descendant
      if (containsNodeId(extracted, targetContainerId)) return state;

      const updatedElements = insertElementAt(
        tree,
        targetContainerId,
        targetIndex,
        extracted
      );

      return pushHistory(state, {
        ...state.editor,
        elements: updatedElements,
        selectedElement: extracted,
      });
    }

    case "WRAP_IN_CONTAINER": {
      const { elements, wrapper } = wrapElementInTree(
        state.editor.elements,
        action.payload.elementId
      );
      if (!wrapper) return state;
      return pushHistory(state, {
        ...state.editor,
        elements,
        selectedElement: wrapper,
      });
    }

    case "UPDATE_ELEMENT": {
      const updatedElements = updateElement(
        state.editor.elements,
        action.payload.elementDetails
      );
      const isSelected =
        state.editor.selectedElement.id === action.payload.elementDetails.id;

      return pushHistory(state, {
        ...state.editor,
        elements: updatedElements,
        selectedElement: isSelected
          ? action.payload.elementDetails
          : state.editor.selectedElement,
      });
    }

    case "DELETE_ELEMENT": {
      if (action.payload.elementDetails.type === "__body") return state;
      const updatedElements = deleteElement(
        state.editor.elements,
        action.payload.elementDetails.id
      );
      return pushHistory(state, {
        ...state.editor,
        elements: updatedElements,
        selectedElement:
          state.editor.selectedElement.id === action.payload.elementDetails.id
            ? EMPTY_SELECTION
            : state.editor.selectedElement,
      });
    }

    case "DUPLICATE_ELEMENT": {
      const { elements, cloned } = duplicateElementInTree(
        state.editor.elements,
        action.payload.elementId
      );
      if (!cloned) return state;
      return pushHistory(state, {
        ...state.editor,
        elements,
        selectedElement: cloned,
      });
    }

    case "MOVE_ELEMENT": {
      const updatedElements = moveElementInTree(
        state.editor.elements,
        action.payload.elementId,
        action.payload.direction
      );
      return pushHistory(state, {
        ...state.editor,
        elements: updatedElements,
      });
    }

    case "CHANGE_CLICKED_ELEMENT": {
      return {
        ...state,
        editor: {
          ...state.editor,
          selectedElement: action.payload.elementDetails || EMPTY_SELECTION,
        },
      };
    }

    case "CHANGE_DEVICE": {
      return {
        ...state,
        editor: {
          ...state.editor,
          device: action.payload.device,
        },
      };
    }

    case "TOGGLE_PREVIEW_MODE": {
      return {
        ...state,
        editor: {
          ...state.editor,
          previewMode: !state.editor.previewMode,
        },
      };
    }

    case "TOGGLE_LIVE_MODE": {
      return {
        ...state,
        editor: {
          ...state.editor,
          liveMode: action.payload
            ? action.payload.value
            : !state.editor.liveMode,
        },
      };
    }

    case "TOGGLE_WIREFRAME": {
      return {
        ...state,
        editor: {
          ...state.editor,
          wireframeMode: !state.editor.wireframeMode,
        },
      };
    }

    case "SET_ZOOM": {
      return {
        ...state,
        editor: {
          ...state.editor,
          zoom: action.payload.zoom,
        },
      };
    }

    case "COPY_STYLES": {
      return {
        ...state,
        editor: {
          ...state.editor,
          clipboardStyles: { ...action.payload.styles },
        },
      };
    }

    case "PASTE_STYLES": {
      if (!state.editor.clipboardStyles) return state;
      const { elements, updated } = pasteStylesInTree(
        state.editor.elements,
        action.payload.elementId,
        state.editor.clipboardStyles,
        state.editor.device
      );
      if (!updated) return state;
      return pushHistory(state, {
        ...state.editor,
        elements,
        selectedElement: updated,
      });
    }

    case "MARK_SAVED": {
      return {
        ...state,
        editor: {
          ...state.editor,
          dirty: false,
        },
      };
    }

    case "CLEAR_HISTORY": {
      return {
        ...state,
        history: {
          history: [state.editor],
          currentIndex: 0,
        },
      };
    }

    case "REDO": {
      if (state.history.currentIndex < state.history.history.length - 1) {
        const nextIndex = state.history.currentIndex + 1;
        return {
          ...state,
          editor: { ...state.history.history[nextIndex] },
          history: {
            ...state.history,
            currentIndex: nextIndex,
          },
        };
      }
      return state;
    }

    case "UNDO": {
      if (state.history.currentIndex > 0) {
        const prevIndex = state.history.currentIndex - 1;
        return {
          ...state,
          editor: { ...state.history.history[prevIndex] },
          history: {
            ...state.history,
            currentIndex: prevIndex,
          },
        };
      }
      return state;
    }

    case "LOAD_DATA": {
      const loadedEditor: Editor = {
        ...initialEditorState,
        elements:
          Array.isArray(action.payload.elements) &&
          action.payload.elements.length > 0
            ? action.payload.elements
            : initialEditorState.elements,
        liveMode: !!action.payload.withLive,
        dirty: false,
      };
      return {
        editor: loadedEditor,
        history: {
          history: [loadedEditor],
          currentIndex: 0,
        },
      };
    }

    case "SET_FUNNELPAGE_ID": {
      return {
        ...state,
        editor: {
          ...state.editor,
          funnelPageId: action.payload.funnelPageId,
        },
      };
    }

    default:
      return state;
  }
};

export type EditorContextData = {
  device: DeviceTypes;
  previewMode: boolean;
  setPreviewMode: (previewMode: boolean) => void;
  setDevice: (device: DeviceTypes) => void;
};

export const EditorContext = React.createContext<{
  state: EditorState;
  dispatch: React.Dispatch<EditorAction>;
  subAccountId: string;
  funnelId: string;
  pageDetails: FunnelPage | null;
}>({
  state: initialState,
  dispatch: () => undefined,
  subAccountId: "",
  funnelId: "",
  pageDetails: null,
});

type EditorProps = {
  children: React.ReactNode;
  subAccountId: string;
  funnelId: string;
  pageDetails: FunnelPage;
};

const parseInitialElements = (content?: string | null): EditorElement[] => {
  if (!content) return initialEditorState.elements;
  try {
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback to empty body if JSON is malformed
  }
  return initialEditorState.elements;
};

const EditorProvider: React.FC<EditorProps> = ({
  children,
  funnelId,
  pageDetails,
  subAccountId,
}) => {
  const [state, dispatch] = React.useReducer(
    editorReducer,
    pageDetails,
    (details): EditorState => {
      const elements = parseInitialElements(details?.content);
      const editor: Editor = {
        ...initialEditorState,
        elements,
        funnelPageId: details?.id || "",
        dirty: false,
      };
      return {
        editor,
        history: {
          currentIndex: 0,
          history: [editor],
        },
      };
    }
  );

  return (
    <EditorContext.Provider
      value={{
        state,
        dispatch,
        subAccountId,
        funnelId,
        pageDetails,
      }}
    >
      {children}
    </EditorContext.Provider>
  );
};

export const useEditor = () => {
  const context = useContext(EditorContext);
  if (!context) {
    throw new Error("useEditor Hook must be used within the editor Provider");
  }
  return context;
};

export default EditorProvider;
