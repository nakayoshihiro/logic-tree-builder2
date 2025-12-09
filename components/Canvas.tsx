import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { TreeNode } from '../types';

interface CanvasProps {
  data: TreeNode;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onUpdateLabel: (id: string, label: string) => void;
}

// Visual constants
const NODE_WIDTH = 180;
const NODE_HEIGHT = 42;
const X_SEPARATION = 240; // Horizontal distance between levels
const Y_SEPARATION = 60;  // Vertical distance between nodes

export const Canvas: React.FC<CanvasProps> = ({ data, selectedId, onSelect, onUpdateLabel }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [nodes, setNodes] = useState<d3.HierarchyPointNode<TreeNode>[]>([]);
  const [links, setLinks] = useState<d3.HierarchyPointLink<TreeNode>[]>([]);
  const [transform, setTransform] = useState({ x: 50, y: 300, k: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [editingId, setEditingId] = useState<string | null>(null);

  // Calculate Layout
  useEffect(() => {
    // 1. Convert data to hierarchy
    const root = d3.hierarchy<TreeNode>(data);

    // 2. Set node size for spacing
    // Note: d3.tree operates with x as vertical and y as horizontal usually, but we swap them later.
    // However, d3.tree().nodeSize([height, width]) expects [vertical_spacing, horizontal_spacing]
    // If we want a left-to-right tree, we treat x as y in the layout algorithm or just swap after.
    // Let's stick to standard tree and rotate coordinates.
    const treeLayout = d3.tree<TreeNode>()
      .nodeSize([Y_SEPARATION, X_SEPARATION])
      .separation((a, b) => (a.parent === b.parent ? 1.1 : 1.3));

    treeLayout(root);

    // 3. Extract nodes and links
    const nodesData = root.descendants();
    const linksData = root.links();

    // 4. Center the tree vertically initially if first load (optional, skipping for simple absolute pos)
    // We update state
    setNodes(nodesData);
    setLinks(linksData);

  }, [data]);

  // Pan interaction
  const handleMouseDown = (e: React.MouseEvent) => {
    // Only drag if clicking background
    if ((e.target as HTMLElement).closest('.node-card')) return;
    
    setIsDragging(true);
    setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setTransform({
      ...transform,
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    if(e.ctrlKey || e.metaKey) {
       // Zoom
       e.preventDefault();
       const scaleAmount = -e.deltaY * 0.001;
       const newScale = Math.max(0.1, Math.min(3, transform.k + scaleAmount));
       setTransform(prev => ({...prev, k: newScale}));
    } else {
      // Pan
      setTransform(prev => ({...prev, x: prev.x - e.deltaX, y: prev.y - e.deltaY}));
    }
  };

  // Generate path string for links (Bezier curves)
  const generatePath = (link: d3.HierarchyPointLink<TreeNode>) => {
    const sourceX = link.source.y; // Swap x/y for horizontal layout
    const sourceY = link.source.x;
    const targetX = link.target.y;
    const targetY = link.target.x;

    // Standard D3 horizontal link generator logic
    const pathGen = d3.linkHorizontal()
      .x((d: any) => d.y) // Accessing swapped props passed below
      .y((d: any) => d.x);
    
    return pathGen({
      source: { x: sourceY, y: sourceX + NODE_WIDTH }, // Start from right edge of source
      target: { x: targetY, y: targetX }  // End at left edge of target
    });
  };

  return (
    <div 
      ref={containerRef}
      className="flex-grow relative overflow-hidden bg-[#f7faff] cursor-grab active:cursor-grabbing"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
      // Grid Background Pattern
      style={{
        backgroundImage: `
          linear-gradient(to right, #e0e7ff 1px, transparent 1px),
          linear-gradient(to bottom, #e0e7ff 1px, transparent 1px)
        `,
        backgroundSize: `${20 * transform.k}px ${20 * transform.k}px`,
        backgroundPosition: `${transform.x}px ${transform.y}px`
      }}
    >
      <div 
        className="absolute top-0 left-0 w-full h-full pointer-events-none origin-top-left"
        style={{
          transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.k})`
        }}
      >
        {/* SVG Layer for Connectors */}
        <svg className="absolute overflow-visible top-0 left-0 w-full h-full">
          {links.map((link, i) => (
             <path
               key={`${link.source.data.id}-${link.target.data.id}`}
               d={generatePath(link) || ''}
               fill="none"
               stroke="#a5b4fc"
               strokeWidth="1.5"
               className="transition-all duration-300 ease-in-out"
             />
          ))}
        </svg>

        {/* Nodes Layer */}
        {nodes.map((node) => {
           // Swap x and y for horizontal layout
           const x = node.y;
           const y = node.x - (NODE_HEIGHT / 2); // Center vertically based on height

           const isSelected = node.data.id === selectedId;
           const isEditing = node.data.id === editingId;

           return (
             <div
               key={node.data.id}
               className={`node-card absolute pointer-events-auto flex items-center justify-between px-4 py-2 rounded-lg shadow-md border transition-all duration-200
                 ${isSelected 
                   ? 'bg-blue-500 border-blue-600 text-white ring-2 ring-blue-200' 
                   : 'bg-white border-gray-300 text-gray-800 hover:border-blue-300'
                 }
               `}
               style={{
                 left: x,
                 top: y,
                 width: NODE_WIDTH,
                 height: NODE_HEIGHT,
               }}
               onClick={(e) => {
                 e.stopPropagation();
                 onSelect(node.data.id);
               }}
               onDoubleClick={(e) => {
                 e.stopPropagation();
                 setEditingId(node.data.id);
               }}
             >
                {isEditing ? (
                  <input
                    autoFocus
                    className="w-full bg-white text-gray-900 text-sm px-1 py-0.5 rounded outline-none border border-blue-400"
                    defaultValue={node.data.label}
                    onBlur={(e) => {
                      onUpdateLabel(node.data.id, e.target.value);
                      setEditingId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        onUpdateLabel(node.data.id, (e.target as HTMLInputElement).value);
                        setEditingId(null);
                      }
                    }}
                    onClick={(e) => e.stopPropagation()} 
                  />
                ) : (
                  <>
                    <span className="truncate text-sm font-medium w-full">{node.data.label}</span>
                    {/* Action Icon Placeholder - matches user HTML visual */}
                    {isSelected && !isEditing && (
                      <i className={`fas fa-ellipsis-h ml-2 text-xs opacity-80 ${isSelected ? 'text-blue-100' : 'text-gray-400'}`}></i>
                    )}
                  </>
                )}
             </div>
           );
        })}
      </div>
    </div>
  );
};
