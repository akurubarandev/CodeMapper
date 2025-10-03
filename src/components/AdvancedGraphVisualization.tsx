'use client';

import { useCallback, useMemo, useState, useEffect } from 'react';
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  MiniMap,
  ReactFlowProvider,
  NodeTypes,
  EdgeTypes,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useDataStore } from '@/hooks/useDataStore';
import { useTheme } from '@/hooks/useTheme';
import { Search, X, ZoomIn, ZoomOut, RotateCcw, Download, Share2 } from 'lucide-react';

// Advanced node types with better styling
const JsonNode = ({ data }: { data: any }) => {
  const { isDarkMode } = useTheme();
  
  const getNodeColor = (type: string) => {
    const colors = {
      object: isDarkMode ? '#3B82F6' : '#1E40AF',
      array: isDarkMode ? '#10B981' : '#059669',
      string: isDarkMode ? '#F59E0B' : '#D97706',
      number: isDarkMode ? '#EF4444' : '#DC2626',
      boolean: isDarkMode ? '#8B5CF6' : '#7C3AED',
      null: isDarkMode ? '#6B7280' : '#374151',
    };
    return colors[type as keyof typeof colors] || colors.null;
  };

  const getNodeBgColor = (type: string) => {
    const colors = {
      object: isDarkMode ? '#1E3A8A20' : '#EBF8FF',
      array: isDarkMode ? '#064E3B20' : '#ECFDF5',
      string: isDarkMode ? '#92400E20' : '#FFFBEB',
      number: isDarkMode ? '#991B1B20' : '#FEF2F2',
      boolean: isDarkMode ? '#581C8720' : '#FAF5FF',
      null: isDarkMode ? '#37415120' : '#F9FAFB',
    };
    return colors[type as keyof typeof colors] || colors.null;
  };

  const color = getNodeColor(data.type);
  const bgColor = getNodeBgColor(data.type);

  return (
    <div 
      className="px-4 py-3 rounded-lg border-2 shadow-lg min-w-[140px] max-w-[200px] transition-all duration-200 hover:shadow-xl"
      style={{ 
        backgroundColor: bgColor,
        borderColor: color,
        color: isDarkMode ? '#F3F4F6' : '#111827'
      }}
    >
      {/* Main label */}
      <div className="text-sm font-semibold mb-2" style={{ color }}>
        {data.label}
      </div>
      
      {/* Type indicator */}
      {data.type && (
        <div className="text-xs opacity-70 mb-2">
          {data.type}
        </div>
      )}
      
      {/* Value display */}
      {data.value !== undefined && (
        <div className="text-xs opacity-80 mb-2">
          {typeof data.value === 'string' ? `"${data.value}"` : String(data.value)}
        </div>
      )}
      
      {/* Children count */}
      {data.childrenCount !== undefined && (
        <div className="text-xs opacity-70">
          {data.childrenCount} {data.childrenCount === 1 ? 'item' : 'items'}
        </div>
      )}
    </div>
  );
};

const nodeTypes: NodeTypes = {
  jsonNode: JsonNode,
};

// Custom edge styles
const edgeTypes: EdgeTypes = {};

function AdvancedGraphVisualizationInner() {
  const { data } = useDataStore();
  const { isDarkMode } = useTheme();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedNodes, setHighlightedNodes] = useState<Set<string>>(new Set());
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  // Add CSS for arrow markers
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .react-flow__arrowhead {
        fill: ${isDarkMode ? '#6B7280' : '#9CA3AF'} !important;
      }
      .react-flow__edge-path {
        stroke: ${isDarkMode ? '#6B7280' : '#9CA3AF'} !important;
        stroke-width: 2px !important;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, [isDarkMode]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  // Generate advanced nodes and edges
  const { generatedNodes, generatedEdges } = useMemo(() => {
    if (!data.parsedData) {
      return { generatedNodes: [], generatedEdges: [] };
    }

    const nodes: Node[] = [];
    const edges: Edge[] = [];
    let nodeId = 0;
    const nodeMap = new Map<string, string>();

    const createNode = (
      label: string, 
      type: string, 
      value?: any, 
      parentId?: string,
      childrenCount?: number
    ): string => {
      const id = `node-${nodeId++}`;
      const node: Node = {
        id,
        type: 'jsonNode',
        position: { x: 0, y: 0 },
        data: { 
          label, 
          type, 
          value,
          childrenCount,
          isExpanded: expandedNodes.has(id)
        },
      };
      nodes.push(node);
      nodeMap.set(label, id);

      if (parentId) {
        edges.push({
          id: `edge-${parentId}-${id}`,
          source: parentId,
          target: id,
          type: 'smoothstep',
          style: {
            stroke: isDarkMode ? '#6B7280' : '#9CA3AF',
            strokeWidth: 2,
            strokeDasharray: '0',
          },
          animated: false,
          label: label,
          labelStyle: {
            fontSize: 12,
            fill: isDarkMode ? '#9CA3AF' : '#6B7280',
            fontWeight: '500',
          },
          labelBgStyle: {
            fill: isDarkMode ? '#374151' : '#F9FAFB',
            fillOpacity: 0.8,
            stroke: isDarkMode ? '#4B5563' : '#E5E7EB',
            strokeWidth: 1,
            rx: 4,
            ry: 4,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 20,
            height: 20,
            color: isDarkMode ? '#6B7280' : '#9CA3AF',
          },
          markerStart: undefined,
        });
      }

      return id;
    };

    const processObject = (obj: any, parentId?: string, key?: string, level: number = 0): string => {
      if (obj === null || obj === undefined) {
        return createNode(key || 'null', 'null', obj, parentId);
      }

      if (Array.isArray(obj)) {
        const arrayId = createNode(key || 'array', 'array', undefined, parentId, obj.length);
        if (level < 2) { // Limit depth to prevent too many nodes
          obj.slice(0, 5).forEach((item, index) => { // Limit array items
            processObject(item, arrayId, `[${index}]`, level + 1);
          });
          if (obj.length > 5) {
            createNode(`...${obj.length - 5} more`, 'null', undefined, arrayId);
          }
        }
        return arrayId;
      }

      if (typeof obj === 'object') {
        const objectId = createNode(key || 'object', 'object', undefined, parentId, Object.keys(obj).length);
        if (level < 2) { // Limit depth
          Object.entries(obj).slice(0, 6).forEach(([k, v]) => { // Limit object properties
            processObject(v, objectId, k, level + 1);
          });
          const remainingKeys = Object.keys(obj).length - 6;
          if (remainingKeys > 0) {
            createNode(`...${remainingKeys} more`, 'null', undefined, objectId);
          }
        }
        return objectId;
      }

      // Primitive value
      return createNode(key || 'value', typeof obj, obj, parentId);
    };

    // Start processing from root
    if (typeof data.parsedData === 'object') {
      processObject(data.parsedData);
    } else {
      createNode('root', typeof data.parsedData, data.parsedData);
    }

    return { generatedNodes: nodes, generatedEdges: edges };
  }, [data.parsedData, expandedNodes, isDarkMode]);

  // Apply hierarchical layout similar to the image
  useEffect(() => {
    if (generatedNodes.length === 0) return;

    const layoutNodes = [...generatedNodes];
    const nodeMap = new Map<string, Node>();
    layoutNodes.forEach(node => nodeMap.set(node.id, node));

    // Calculate positions using improved hierarchical layout
    const positions = new Map<string, { x: number; y: number }>();
    const visited = new Set<string>();

    const layoutNode = (nodeId: string, x: number, y: number, level: number = 0) => {
      if (visited.has(nodeId)) return;
      visited.add(nodeId);

      const node = nodeMap.get(nodeId);
      if (!node) return;

      positions.set(nodeId, { x, y });

      // Find children
      const children = generatedEdges
        .filter(edge => edge.source === nodeId)
        .map(edge => edge.target);

      if (children.length > 0) {
        // Improved spacing based on level and number of children
        const baseSpacing = level === 0 ? 300 : level === 1 ? 200 : 150;
        const startX = x - (children.length - 1) * baseSpacing / 2;
        
        children.forEach((childId, index) => {
          const childX = startX + index * baseSpacing;
          const childY = y + (level === 0 ? 200 : 120);
          layoutNode(childId, childX, childY, level + 1);
        });
      }
    };

    // Start layout from root nodes (nodes without parents)
    const rootNodes = layoutNodes.filter(node => 
      !generatedEdges.some(edge => edge.target === node.id)
    );

    // Center the root node
    const rootX = 400;
    const rootY = 100;
    
    rootNodes.forEach((rootNode, index) => {
      layoutNode(rootNode.id, rootX + index * 400, rootY);
    });

    // Apply calculated positions
    layoutNodes.forEach(node => {
      const pos = positions.get(node.id);
      if (pos) {
        node.position = pos;
      }
    });

    setNodes(layoutNodes);
    setEdges(generatedEdges);
  }, [generatedNodes, generatedEdges, setNodes, setEdges]);

  // Search functionality
  const filteredNodes = useMemo(() => {
    if (!searchTerm) return nodes;

    const matchingNodes = nodes.filter(node => 
      node.data.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      node.data.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (node.data.value && String(node.data.value).toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const matchingNodeIds = new Set(matchingNodes.map(node => node.id));
    setHighlightedNodes(matchingNodeIds);

    return nodes.map(node => ({
      ...node,
      data: {
        ...node.data,
        isHighlighted: matchingNodeIds.has(node.id)
      }
    }));
  }, [nodes, searchTerm]);

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    if (!term) {
      setHighlightedNodes(new Set());
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(data.parsedData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'CodeMapper Visualization',
        text: 'Check out this data visualization',
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  if (!data.parsedData) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
        <div className="text-center">
          <div className="text-lg font-medium mb-2">No data to visualize</div>
          <div className="text-sm">Enter some data in the editor to see the advanced visualization</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white dark:bg-gray-900">
      {/* Search and Controls Bar */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search nodes..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-10 pr-4 py-2 w-64 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {searchTerm && (
              <button
                onClick={() => handleSearch('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X size={16} />
              </button>
            )}
          </div>
          
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {highlightedNodes.size > 0 ? `${highlightedNodes.size} matches` : `${nodes.length} nodes`}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExport}
            className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 transition-colors duration-200"
            title="Export JSON"
          >
            <Download size={16} />
          </button>
          
          <button
            onClick={handleShare}
            className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 transition-colors duration-200"
            title="Share"
          >
            <Share2 size={16} />
          </button>
        </div>
      </div>

      {/* ReactFlow Visualization */}
      <div className="flex-1">
        <ReactFlow
          nodes={filteredNodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          defaultEdgeOptions={{
            type: 'smoothstep',
            markerEnd: {
              type: MarkerType.ArrowClosed,
              width: 20,
              height: 20,
              color: isDarkMode ? '#6B7280' : '#9CA3AF',
            },
          }}
          fitView
          fitViewOptions={{
            padding: 0.3,
            includeHiddenNodes: false,
          }}
          defaultViewport={{ x: 0, y: 0, zoom: 0.7 }}
          connectionLineType="smoothstep"
          snapToGrid={true}
          snapGrid={[20, 20]}
        >
          <Controls 
            style={{
              backgroundColor: isDarkMode ? '#374151' : '#F9FAFB',
              border: `1px solid ${isDarkMode ? '#4B5563' : '#E5E7EB'}`,
            }}
          />
          <Background 
            color={isDarkMode ? '#374151' : '#E5E7EB'} 
            gap={20}
            size={1}
            variant="dots"
          />
          <MiniMap
            nodeColor={(node) => {
              const colors = {
                object: isDarkMode ? '#3B82F6' : '#1E40AF',
                array: isDarkMode ? '#10B981' : '#059669',
                string: isDarkMode ? '#F59E0B' : '#D97706',
                number: isDarkMode ? '#EF4444' : '#DC2626',
                boolean: isDarkMode ? '#8B5CF6' : '#7C3AED',
                null: isDarkMode ? '#6B7280' : '#374151',
              };
              return colors[node.data?.type as keyof typeof colors] || colors.null;
            }}
            style={{
              backgroundColor: isDarkMode ? '#1F2937' : '#F3F4F6',
              border: `1px solid ${isDarkMode ? '#374151' : '#D1D5DB'}`,
            }}
            maskColor={isDarkMode ? '#00000040' : '#FFFFFF40'}
          />
        </ReactFlow>
      </div>
    </div>
  );
}

export function AdvancedGraphVisualization() {
  return (
    <ReactFlowProvider>
      <AdvancedGraphVisualizationInner />
    </ReactFlowProvider>
  );
}
