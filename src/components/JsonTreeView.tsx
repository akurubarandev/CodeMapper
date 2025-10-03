'use client';

import { useState } from 'react';
import { ChevronRight, ChevronDown, FileText, Folder } from 'lucide-react';

interface TreeNode {
  key: string;
  value: any;
  type: string;
  children?: TreeNode[];
  isExpanded?: boolean;
}

interface JsonTreeViewProps {
  data: any;
  onNodeClick?: (path: string, value: any) => void;
}

export function JsonTreeView({ data, onNodeClick }: JsonTreeViewProps) {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['root']));

  const toggleNode = (path: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedNodes(newExpanded);
  };

  const getNodeType = (value: any): string => {
    if (value === null) return 'null';
    if (Array.isArray(value)) return 'array';
    if (typeof value === 'object') return 'object';
    return typeof value;
  };

  const getNodeIcon = (type: string, hasChildren: boolean) => {
    if (hasChildren) {
      return type === 'array' ? <Folder size={14} /> : <Folder size={14} />;
    }
    return <FileText size={14} />;
  };

  const formatValue = (value: any, type: string): string => {
    if (value === null) return 'null';
    if (type === 'string') return `"${value}"`;
    if (type === 'number') return value.toString();
    if (type === 'boolean') return value.toString();
    if (type === 'array') return `[${value.length} items]`;
    if (type === 'object') return `{${Object.keys(value).length} keys}`;
    return String(value);
  };

  const renderNode = (node: TreeNode, path: string, level: number = 0): JSX.Element => {
    const nodePath = path === 'root' ? node.key : `${path}.${node.key}`;
    const isExpanded = expandedNodes.has(nodePath);
    const hasChildren = node.children && node.children.length > 0;
    const type = getNodeType(node.value);

    const handleClick = () => {
      if (hasChildren) {
        toggleNode(nodePath);
      }
      if (onNodeClick) {
        onNodeClick(nodePath, node.value);
      }
    };

    return (
      <div key={nodePath} className="select-none">
        <div
          className="flex items-center py-1 px-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer rounded"
          style={{ paddingLeft: `${level * 16 + 8}px` }}
          onClick={handleClick}
        >
          {hasChildren && (
            <div className="mr-1">
              {isExpanded ? (
                <ChevronDown size={14} className="text-gray-500 dark:text-gray-400" />
              ) : (
                <ChevronRight size={14} className="text-gray-500 dark:text-gray-400" />
              )}
            </div>
          )}
          {!hasChildren && <div className="w-4 mr-1" />}
          
          <div className="mr-2 text-gray-500 dark:text-gray-400">
            {getNodeIcon(type, hasChildren)}
          </div>
          
          <span className="text-blue-600 dark:text-blue-400 font-medium">{node.key}:</span>
          <span className="ml-2 text-gray-700 dark:text-gray-300">
            {formatValue(node.value, type)}
          </span>
        </div>
        
        {hasChildren && isExpanded && (
          <div>
            {node.children!.map((child, index) => 
              renderNode(child, nodePath, level + 1)
            )}
          </div>
        )}
      </div>
    );
  };

  const buildTree = (data: any, key: string = 'root'): TreeNode => {
    const type = getNodeType(data);
    
    if (type === 'array') {
      return {
        key,
        value: data,
        type,
        children: data.map((item: any, index: number) => 
          buildTree(item, index.toString())
        )
      };
    }
    
    if (type === 'object') {
      return {
        key,
        value: data,
        type,
        children: Object.entries(data).map(([k, v]) => 
          buildTree(v, k)
        )
      };
    }
    
    return {
      key,
      value: data,
      type
    };
  };

  if (!data) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
        <div className="text-center">
          <div className="text-lg font-medium mb-2">No data to display</div>
          <div className="text-sm">Enter JSON data to see the tree view</div>
        </div>
      </div>
    );
  }

  const tree = buildTree(data);

  return (
    <div className="h-full overflow-auto bg-white dark:bg-gray-800">
      <div className="p-4">
        <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          ▼ {tree.key}: {tree.type === 'array' ? '[]' : '{}'} {tree.children?.length || 0} items
        </div>
        <div className="space-y-1">
          {tree.children?.map((child, index) => 
            renderNode(child, 'root', 0)
          )}
        </div>
      </div>
    </div>
  );
}
