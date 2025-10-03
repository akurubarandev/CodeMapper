'use client';

import { useMemo } from 'react';
import { useDataStore } from '@/hooks/useDataStore';

interface SankeyNode {
  id: string;
  name: string;
  value: number;
  color?: string;
}

interface SankeyLink {
  source: string;
  target: string;
  value: number;
  color?: string;
}

export function SankeyDiagram() {
  const { data } = useDataStore();

  const { nodes, links } = useMemo(() => {
    if (!data.parsedData) {
      return { nodes: [], links: [] };
    }

    const nodes: SankeyNode[] = [];
    const links: SankeyLink[] = [];
    const nodeMap = new Map<string, SankeyNode>();
    const linkMap = new Map<string, number>();

    // Process the data to create nodes and links
    const processData = (obj: any, parentPath: string = '', depth: number = 0) => {
      if (depth > 3) return; // Limit depth to prevent too many nodes

      if (typeof obj === 'object' && obj !== null) {
        if (Array.isArray(obj)) {
          // Array processing
          const arrayNodeId = `${parentPath}[array]`;
          if (!nodeMap.has(arrayNodeId)) {
            const arrayNode: SankeyNode = {
              id: arrayNodeId,
              name: `${parentPath || 'root'}[${obj.length}]`,
              value: obj.length,
              color: `hsl(${(depth * 60) % 360}, 70%, 60%)`
            };
            nodes.push(arrayNode);
            nodeMap.set(arrayNodeId, arrayNode);
          }

          // Create links from parent to array
          if (parentPath && nodeMap.has(parentPath)) {
            const linkKey = `${parentPath}->${arrayNodeId}`;
            linkMap.set(linkKey, (linkMap.get(linkKey) || 0) + obj.length);
          }

          // Process array items
          obj.slice(0, 5).forEach((item, index) => {
            const itemPath = `${arrayNodeId}[${index}]`;
            processData(item, itemPath, depth + 1);
          });
        } else {
          // Object processing
          const objectKeys = Object.keys(obj);
          const objectNodeId = parentPath || 'root';
          
          if (!nodeMap.has(objectNodeId)) {
            const objectNode: SankeyNode = {
              id: objectNodeId,
              name: parentPath ? parentPath.split('.').pop() || 'object' : 'root',
              value: objectKeys.length,
              color: `hsl(${(depth * 60) % 360}, 70%, 60%)`
            };
            nodes.push(objectNode);
            nodeMap.set(objectNodeId, objectNode);
          }

          // Process object properties
          objectKeys.forEach(key => {
            const childPath = parentPath ? `${parentPath}.${key}` : key;
            const childNodeId = childPath;
            
            if (!nodeMap.has(childNodeId)) {
              const childNode: SankeyNode = {
                id: childNodeId,
                name: key,
                value: 1,
                color: `hsl(${((depth + 1) * 60) % 360}, 70%, 60%)`
              };
              nodes.push(childNode);
              nodeMap.set(childNodeId, childNode);
            }

            // Create link from parent to child
            const linkKey = `${objectNodeId}->${childNodeId}`;
            linkMap.set(linkKey, (linkMap.get(linkKey) || 0) + 1);

            // Process child data
            processData(obj[key], childPath, depth + 1);
          });
        }
      } else {
        // Primitive value
        const valueNodeId = `${parentPath}[value]`;
        if (!nodeMap.has(valueNodeId)) {
          const valueNode: SankeyNode = {
            id: valueNodeId,
            name: `${parentPath.split('.').pop()}: ${String(obj).substring(0, 20)}`,
            value: 1,
            color: `hsl(${(depth * 60) % 360}, 70%, 60%)`
          };
          nodes.push(valueNode);
          nodeMap.set(valueNodeId, valueNode);
        }

        // Create link from parent to value
        if (parentPath && nodeMap.has(parentPath)) {
          const linkKey = `${parentPath}->${valueNodeId}`;
          linkMap.set(linkKey, (linkMap.get(linkKey) || 0) + 1);
        }
      }
    };

    processData(data.parsedData);

    // Convert link map to links array
    linkMap.forEach((value, key) => {
      const [source, target] = key.split('->');
      if (nodeMap.has(source) && nodeMap.has(target)) {
        links.push({
          source,
          target,
          value,
          color: `rgba(0, 0, 0, 0.2)`
        });
      }
    });

    return { nodes, links };
  }, [data.parsedData]);

  if (!data.parsedData || nodes.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500">
        <div className="text-center">
          <div className="text-lg font-medium mb-2">No data to visualize</div>
          <div className="text-sm">Enter some data in the editor to see the Sankey diagram</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-hidden">
      <div className="h-full p-4">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Sankey Diagram
          </h3>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {nodes.length} nodes, {links.length} connections
          </div>
        </div>
        
        <div className="h-[calc(100%-80px)] overflow-auto">
          <div className="relative" style={{ minHeight: '400px' }}>
            {/* Simple Sankey visualization using CSS */}
            <div className="space-y-4">
              {nodes.map((node, index) => (
                <div key={node.id} className="flex items-center space-x-4">
                  <div
                    className="px-3 py-2 rounded text-white text-sm font-medium min-w-[120px] text-center"
                    style={{ backgroundColor: node.color }}
                  >
                    {node.name}
                  </div>
                  <div className="flex-1">
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, (node.value / Math.max(...nodes.map(n => n.value))) * 100)}%`,
                          backgroundColor: node.color
                        }}
                      />
                    </div>
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 min-w-[60px] text-right">
                    {node.value}
                  </div>
                </div>
              ))}
            </div>
            
            {/* Links visualization */}
            <div className="mt-8">
              <h4 className="text-md font-medium text-gray-900 dark:text-white mb-3">
                Data Flow Connections
              </h4>
              <div className="space-y-2">
                {links.map((link, index) => (
                  <div key={index} className="flex items-center space-x-2 text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      {nodes.find(n => n.id === link.source)?.name}
                    </span>
                    <div className="flex-1 h-px bg-gray-300 dark:bg-gray-600 relative">
                      <div
                        className="absolute top-0 left-0 h-full bg-blue-500"
                        style={{ width: `${Math.min(100, (link.value / Math.max(...links.map(l => l.value))) * 100)}%` }}
                      />
                    </div>
                    <span className="text-gray-600 dark:text-gray-400">
                      {nodes.find(n => n.id === link.target)?.name}
                    </span>
                    <span className="text-gray-500 dark:text-gray-500 min-w-[40px] text-right">
                      {link.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
