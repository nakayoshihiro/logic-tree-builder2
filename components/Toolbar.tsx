import React from 'react';

interface ToolbarProps {
  onAddSibling: () => void;
  onAddChild: () => void;
  onDelete: () => void;
  onReset: () => void;
  hasSelection: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({ 
  onAddSibling, 
  onAddChild, 
  onDelete, 
  onReset,
  hasSelection 
}) => {
  const btnClass = "bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-1.5 rounded-md text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
  
  return (
    <header className="flex-shrink-0 bg-white border-b border-custom-gray-border px-4 py-2 flex justify-between items-center shadow-sm z-10">
      <div className="flex items-center space-x-2">
        <button 
          onClick={onAddSibling} 
          disabled={!hasSelection}
          className={btnClass}
          title="同じ階層に追加"
        >
          <i className="fas fa-plus mr-2"></i>兄弟
        </button>
        <button 
          onClick={onAddChild} 
          disabled={!hasSelection}
          className={btnClass}
          title="子階層に追加"
        >
          <i className="fas fa-level-down-alt mr-2"></i>子
        </button>
        <div className="w-px h-5 bg-gray-300 mx-1"></div>
        <button 
          onClick={onDelete} 
          disabled={!hasSelection}
          className="bg-red-50 hover:bg-red-100 text-red-600 px-4 py-1.5 rounded-md text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <i className="fas fa-trash-alt mr-2"></i>削除
        </button>
      </div>

      <div className="flex items-center space-x-2">
        <button className={btnClass} disabled>
          <i className="fas fa-calculator mr-2"></i>計算
        </button>
        <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-1.5 rounded-md text-xs font-medium shadow-sm transition-colors">
          <i className="fas fa-save mr-2"></i>保存
        </button>
        <button 
          onClick={onReset}
          className={btnClass}
        >
          <i className="fas fa-redo mr-2"></i>初期化
        </button>
      </div>
    </header>
  );
};