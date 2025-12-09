import React, { useState, useCallback } from 'react';
import { Toolbar } from './components/Toolbar';
import { Sidebar } from './components/Sidebar';
import { Canvas } from './components/Canvas';
import { TreeNode } from './types';
import { 
  createNode, 
  addChildToNode, 
  addSiblingToNode, 
  removeNode, 
  updateNodeLabel, 
  toggleNodeExpand 
} from './utils/treeUtils';
import { v4 as uuidv4 } from 'uuid';

const INITIAL_DATA: TreeNode = {
  id: uuidv4(),
  label: '新規プロジェクト',
  isExpanded: true,
  children: [
    {
      id: uuidv4(),
      label: '市場分析',
      isExpanded: true,
      children: [
        { id: uuidv4(), label: '競合他社', children: [], isExpanded: true },
        { id: uuidv4(), label: '顧客基盤', children: [], isExpanded: true },
      ]
    },
    {
      id: uuidv4(),
      label: '商品開発',
      isExpanded: true,
      children: [
        { id: uuidv4(), label: '機能', children: [], isExpanded: true },
        { id: uuidv4(), label: 'ロードマップ', children: [], isExpanded: true },
      ]
    }
  ]
};

const App: React.FC = () => {
  const [treeData, setTreeData] = useState<TreeNode>(INITIAL_DATA);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // -- Actions --

  const handleSelect = useCallback((id: string) => {
    setSelectedId(id);
  }, []);

  const handleAddSibling = useCallback(() => {
    if (!selectedId) return;
    const newNode = createNode('新しい項目');
    setTreeData(prev => addSiblingToNode(prev, selectedId, newNode));
    // Optionally select the new node
    setSelectedId(newNode.id);
  }, [selectedId]);

  const handleAddChild = useCallback(() => {
    if (!selectedId) return;
    const newNode = createNode('新しい項目');
    setTreeData(prev => addChildToNode(prev, selectedId, newNode));
    setSelectedId(newNode.id);
  }, [selectedId]);

  const handleDelete = useCallback(() => {
    if (!selectedId) return;
    // Confirm delete if it has children? skipping for fluid UX
    const newData = removeNode(treeData, selectedId);
    if (newData) {
      setTreeData(newData);
      setSelectedId(null);
    } else {
      alert("ルートノードは削除できません。");
    }
  }, [selectedId, treeData]);

  const handleUpdateLabel = useCallback((id: string, newLabel: string) => {
    setTreeData(prev => updateNodeLabel(prev, id, newLabel));
  }, []);

  const handleToggleExpand = useCallback((id: string) => {
    setTreeData(prev => toggleNodeExpand(prev, id));
  }, []);

  const handleReset = useCallback(() => {
    if(confirm("すべてのデータを初期化しますか？")) {
        setTreeData(INITIAL_DATA);
        setSelectedId(INITIAL_DATA.id);
    }
  }, []);

  return (
    <div className="h-screen w-screen flex flex-col bg-white overflow-hidden text-sm">
      <Toolbar 
        onAddSibling={handleAddSibling}
        onAddChild={handleAddChild}
        onDelete={handleDelete}
        onReset={handleReset}
        hasSelection={!!selectedId}
      />
      
      <main className="flex-grow flex flex-row overflow-hidden relative">
        <Sidebar 
          data={treeData} 
          selectedId={selectedId} 
          onSelect={handleSelect}
          onToggle={handleToggleExpand}
        />
        
        <Canvas 
          data={treeData} 
          selectedId={selectedId} 
          onSelect={handleSelect}
          onUpdateLabel={handleUpdateLabel}
        />
      </main>
    </div>
  );
};

export default App;