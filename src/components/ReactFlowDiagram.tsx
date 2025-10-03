'use client';

import { useCallback, useMemo } from 'react';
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
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useDataStore } from '@/hooks/useDataStore';
import { VisualizationType } from '@/types';

// Custom node types
const nodeTypes = {
  default: ({ data }: { data: any }) => (
    <div className="px-3 py-2 bg-white border border-gray-300 rounded-md shadow-subtle min-w-[100px]">
      <div className="text-sm font-medium text-gray-900">{data.label}</div>
      {data.type && (
        <div className="text-xs text-gray-500 mt-1">{data.type}</div>
      )}
    </div>
  ),
};

function ReactFlowDiagramInner() {
  const { data, visualization } = useDataStore();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  // Generate nodes and edges based on data and visualization type
  const { generatedNodes, generatedEdges } = useMemo(() => {
    if (!data.parsedData) {
      return { generatedNodes: [], generatedEdges: [] };
    }

    const nodes: Node[] = [];
    const edges: Edge[] = [];
    let nodeId = 0;

    const createNode = (label: string, type?: string, parentId?: string): string => {
      const id = `node-${nodeId++}`;
      const node: Node = {
        id,
        type: 'default',
        position: { x: 0, y: 0 }, // Will be positioned by layout
        data: { label, type },
      };
      nodes.push(node);

      if (parentId) {
        edges.push({
          id: `edge-${parentId}-${id}`,
          source: parentId,
          target: id,
          type: 'smoothstep',
        });
      }

      return id;
    };

    const processObject = (obj: any, parentId?: string, key?: string) => {
      if (obj === null || obj === undefined) {
        const nodeId = createNode(key || 'null', 'null', parentId);
        return nodeId;
      }

      if (Array.isArray(obj)) {
        const arrayId = createNode(key || 'array', `array[${obj.length}]`, parentId);
        obj.forEach((item, index) => {
          processObject(item, arrayId, `[${index}]`);
        });
        return arrayId;
      }

      if (typeof obj === 'object') {
        const objectId = createNode(key || 'object', 'object', parentId);
        Object.entries(obj).forEach(([k, v]) => {
          processObject(v, objectId, k);
        });
        return objectId;
      }

      // Primitive value
      const nodeId = createNode(
        key ? `${key}: ${obj}` : String(obj),
        typeof obj,
        parentId
      );
      return nodeId;
    };

    // Start processing from root
    if (typeof data.parsedData === 'object') {
      processObject(data.parsedData);
    } else {
      createNode(String(data.parsedData), typeof data.parsedData);
    }

    return { generatedNodes: nodes, generatedEdges: edges };
  }, [data.parsedData, visualization.type]);

  // Update nodes and edges when data changes
  useMemo(() => {
    setNodes(generatedNodes);
    setEdges(generatedEdges);
  }, [generatedNodes, generatedEdges, setNodes, setEdges]);

  // Apply layout based on visualization type
  useMemo(() => {
    if (nodes.length === 0) return;

    const layoutNodes = [...nodes];
    const centerX = 400;
    const centerY = 300;

    switch (visualization.type) {
      case 'tree':
        // Hierarchical tree layout
        layoutNodes.forEach((node, index) => {
          const level = node.id.split('-').length - 1;
          const siblings = layoutNodes.filter(n => 
            n.id.split('-').length === level + 1
          );
          const siblingIndex = siblings.indexOf(node);
          
          node.position = {
            x: centerX + (siblingIndex - siblings.length / 2) * 200,
            y: centerY + level * 100,
          };
        });
        break;

      case 'radial':
        // Radial layout
        layoutNodes.forEach((node, index) => {
          const angle = (index / nodes.length) * 2 * Math.PI;
          const radius = Math.min(200, nodes.length * 20);
          
          node.position = {
            x: centerX + Math.cos(angle) * radius,
            y: centerY + Math.sin(angle) * radius,
          };
        });
        break;

      case 'force':
        // Force-directed layout (simplified)
        layoutNodes.forEach((node, index) => {
          const angle = Math.random() * 2 * Math.PI;
          const radius = Math.random() * 300;
          
          node.position = {
            x: centerX + Math.cos(angle) * radius,
            y: centerY + Math.sin(angle) * radius,
          };
        });
        break;

      case 'table':
        // Table-like layout
        layoutNodes.forEach((node, index) => {
          const cols = Math.ceil(Math.sqrt(nodes.length));
          const row = Math.floor(index / cols);
          const col = index % cols;
          
          node.position = {
            x: centerX - (cols * 100) / 2 + col * 200,
            y: centerY - (Math.ceil(nodes.length / cols) * 80) / 2 + row * 80,
          };
        });
        break;
    }

    setNodes(layoutNodes);
  }, [visualization.type, nodes.length, setNodes]);

  if (!data.parsedData) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500">
        <div className="text-center">
          <div className="text-lg font-medium mb-2">No data to visualize</div>
          <div className="text-sm">Enter some data in the editor to see the visualization</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{
          padding: 0.1,
        }}
      >
        <Controls />
        <Background />
        <MiniMap
          nodeColor={(node) => {
            switch (node.data?.type) {
              case 'object': return '#1E3A8A';
              case 'array': return '#2563EB';
              case 'string': return '#10B981';
              case 'number': return '#F59E0B';
              case 'boolean': return '#EF4444';
              default: return '#6B7280';
            }
          }}
          style={{
            backgroundColor: '#F3F4F6',
            border: '1px solid #D1D5DB',
          }}
        />
      </ReactFlow>
    </div>
  );
}

export function ReactFlowDiagram() {
  return (
    <ReactFlowProvider>
      <ReactFlowDiagramInner />
    </ReactFlowProvider>
  );
}
