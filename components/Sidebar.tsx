import React from 'react';
import { TreeNode } from '../types';

interface SidebarProps {
  node: TreeNode;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
  depth?: number;
}

const SidebarItem: React.FC<SidebarProps> = ({ node, selectedId, onSelect, onToggle, depth = 0 }) => {
  const isSelected = node.id === selectedId;
  const hasChildren = node.children && node.children.length > 0;

  return (
    <React.Fragment>
      <li className={`mb-0.5 select-none`}>
        <div
          className={`flex items-center w-full py-1.5 px-2 rounded-md cursor-pointer transition-colors duration-150 ${
            isSelected
              ? 'bg-custom-blue-light text-custom-blue-dark font-medium'
              : 'text-gray-700 hover:bg-gray-100'
          }`}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
          onClick={(e) => {
             e.stopPropagation();
             onSelect(node.id);
          }}
        >
          {hasChildren ? (
            <span
              onClick={(e) => {
                e.stopPropagation();
                onToggle(node.id);
              }}
              className="mr-1.5 w-4 h-4 flex items-center justify-center rounded hover:bg-black/5 cursor-pointer"
            >
                <i className={`fas fa-caret-${node.isExpanded ? 'down' : 'right'} fa-fw text-xs transition-transform`}></i>
            </span>
          ) : (
             <span className="mr-1.5 w-4 inline-block"></span>
          )}
          <span className="truncate text-sm">{node.label}</span>
        </div>
      </li>
      {hasChildren && node.isExpanded && (
        <ul className="border-l border-gray-100 ml-2">
          {node.children.map((child) => (
            <SidebarItem
              key={child.id}
              node={child}
              selectedId={selectedId}
              onSelect={onSelect}
              onToggle={onToggle}
              depth={depth + 1}
            />
          ))}
        </ul>
      )}
    </React.Fragment>
  );
};

export const Sidebar: React.FC<{
  data: TreeNode;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
}> = ({ data, selectedId, onSelect, onToggle }) => {
  return (
    <aside className="w-64 flex-shrink-0 bg-white border-r border-custom-gray-border flex flex-col p-4 overflow-hidden">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-base font-semibold text-gray-900">プロジェクト概要</h2>
        <button className="text-custom-gray-text hover:text-gray-900">
          <i className="fas fa-ellipsis-h"></i>
        </button>
      </div>
      <nav className="flex-grow overflow-y-auto pr-1 custom-scrollbar">
        <ul>
          <SidebarItem node={data} selectedId={selectedId} onSelect={onSelect} onToggle={onToggle} />
        </ul>
      </nav>
    </aside>
  );
};