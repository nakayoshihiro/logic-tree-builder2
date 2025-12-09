import { TreeNode } from '../types';
import { v4 as uuidv4 } from 'uuid';

// Helper to create a new node
export const createNode = (label: string = '新しい項目'): TreeNode => ({
  id: uuidv4(),
  label,
  children: [],
  isExpanded: true,
});

// Deep clone to ensure immutability
export const cloneTree = (node: TreeNode): TreeNode => JSON.parse(JSON.stringify(node));

// Find a node by ID
export const findNode = (root: TreeNode, id: string): TreeNode | null => {
  if (root.id === id) return root;
  for (const child of root.children) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
};

// Find parent of a node
export const findParent = (root: TreeNode, childId: string): TreeNode | null => {
  for (const child of root.children) {
    if (child.id === childId) return root;
    const found = findParent(child, childId);
    if (found) return found;
  }
  return null;
};

// Add a child to a specific node
export const addChildToNode = (root: TreeNode, parentId: string, newNode: TreeNode): TreeNode => {
  const newRoot = cloneTree(root);
  const parent = findNode(newRoot, parentId);
  if (parent) {
    parent.children.push(newNode);
    parent.isExpanded = true;
  }
  return newRoot;
};

// Add a sibling (after the reference node)
export const addSiblingToNode = (root: TreeNode, referenceId: string, newNode: TreeNode): TreeNode => {
  if (root.id === referenceId) return root; // Cannot add sibling to root
  const newRoot = cloneTree(root);
  const parent = findParent(newRoot, referenceId);
  if (parent) {
    const index = parent.children.findIndex((c) => c.id === referenceId);
    if (index !== -1) {
      parent.children.splice(index + 1, 0, newNode);
    }
  }
  return newRoot;
};

// Delete a node
export const removeNode = (root: TreeNode, targetId: string): TreeNode | null => {
  if (root.id === targetId) return null; // Cannot delete root directly via this, handled in App
  const newRoot = cloneTree(root);
  const parent = findParent(newRoot, targetId);
  if (parent) {
    parent.children = parent.children.filter((c) => c.id !== targetId);
  }
  return newRoot;
};

// Update label
export const updateNodeLabel = (root: TreeNode, nodeId: string, newLabel: string): TreeNode => {
  const newRoot = cloneTree(root);
  const node = findNode(newRoot, nodeId);
  if (node) {
    node.label = newLabel;
  }
  return newRoot;
};

// Toggle expand
export const toggleNodeExpand = (root: TreeNode, nodeId: string): TreeNode => {
  const newRoot = cloneTree(root);
  const node = findNode(newRoot, nodeId);
  if (node) {
    node.isExpanded = !node.isExpanded;
  }
  return newRoot;
};