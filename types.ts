export interface TreeNode {
  id: string;
  label: string;
  children: TreeNode[];
  isExpanded: boolean;
  // Optional metadata for layout
  x?: number;
  y?: number;
}

export interface TreeContextType {
  data: TreeNode;
  selectedId: string | null;
  selectNode: (id: string | null) => void;
  addSibling: () => void;
  addChild: () => void;
  deleteNode: () => void;
  updateLabel: (id: string, newLabel: string) => void;
  toggleExpand: (id: string) => void;
  setTreeData: (data: TreeNode) => void;
}
