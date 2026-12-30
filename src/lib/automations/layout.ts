import dagre from "@dagrejs/dagre";
import { StoredWorkflowEdge, StoredWorkflowNode } from "./types";

const NODE_WIDTH = 272;
const NODE_HEIGHT = 112;

export function autoLayoutGraph(
  nodes: StoredWorkflowNode[],
  edges: StoredWorkflowEdge[],
  direction: "LR" | "TB" = "LR"
): StoredWorkflowNode[] {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: direction,
    nodesep: 64,
    ranksep: 96,
    marginx: 40,
    marginy: 40,
  });

  for (const node of nodes) {
    g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }
  for (const edge of edges) {
    g.setEdge(edge.source, edge.target);
  }

  dagre.layout(g);

  return nodes.map((node) => {
    const pos = g.node(node.id);
    if (!pos) return node;
    return {
      ...node,
      position: {
        x: Math.round(pos.x - NODE_WIDTH / 2),
        y: Math.round(pos.y - NODE_HEIGHT / 2),
      },
    };
  });
}
