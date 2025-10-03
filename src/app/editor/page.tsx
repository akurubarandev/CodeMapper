'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { EditorPanel } from '@/components/EditorPanel';
import { VisualizationPanel } from '@/components/VisualizationPanel';
import { Toolbar } from '@/components/Toolbar';
import { StatusBar } from '@/components/StatusBar';
import { ContextMenu } from '@/components/ContextMenu';
import { JsonTreeView } from '@/components/JsonTreeView';
import { AdvancedGraphVisualization } from '@/components/AdvancedGraphVisualization';
import { ViewModeToggle } from '@/components/ViewModeToggle';
import { SankeyDiagram } from '@/components/SankeyDiagram';
import { ThreeDVisualization } from '@/components/ThreeDVisualization';
import { VirtualTable } from '@/components/VirtualScroll';
import { JqQueryModal } from '@/components/JqQueryModal';
import { JsonPathModal } from '@/components/JsonPathModal';
import { JwtDecoderModal } from '@/components/JwtDecoderModal';
import { CodeGenerationModal } from '@/components/CodeGenerationModal';
import { useDataStore } from '@/hooks/useDataStore';
import { useTheme } from '@/hooks/useTheme';

// Lazy load heavy components
const MonacoEditor = dynamic(() => import('@/components/MonacoEditor').then(mod => ({ default: mod.MonacoEditor })), {
  ssr: false,
});

const ReactFlowDiagram = dynamic(() => import('@/components/ReactFlowDiagram').then(mod => ({ default: mod.ReactFlowDiagram })), {
  ssr: false,
});

export default function EditorPage() {
  const [isClient, setIsClient] = useState(false);
  const [viewMode, setViewMode] = useState<'tree' | 'radial' | 'force' | 'table' | 'sankey' | '3d'>('tree');
  const [contextMenu, setContextMenu] = useState<{
    isOpen: boolean;
    position: { x: number; y: number };
  }>({ isOpen: false, position: { x: 0, y: 0 } });
  const [isJqModalOpen, setIsJqModalOpen] = useState(false);
  const [isJsonPathModalOpen, setIsJsonPathModalOpen] = useState(false);
  const [isJwtModalOpen, setIsJwtModalOpen] = useState(false);
  const [isCodeGenModalOpen, setIsCodeGenModalOpen] = useState(false);
  
  const { data } = useDataStore();
  const { isDarkMode } = useTheme();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenu({
      isOpen: true,
      position: { x: e.clientX, y: e.clientY },
    });
  };

  const handleContextMenuAction = (action: string) => {
    setContextMenu({ isOpen: false, position: { x: 0, y: 0 } });
    
    switch (action) {
      case 'export':
        // Handle export action
        break;
      case 'jq':
        setIsJqModalOpen(true);
        break;
      case 'json-schema':
        setIsCodeGenModalOpen(true);
        break;
      case 'json-path':
        setIsJsonPathModalOpen(true);
        break;
      case 'jwt':
        setIsJwtModalOpen(true);
        break;
      case 'generate-type':
        setIsCodeGenModalOpen(true);
        break;
      case 'randomize-data':
        // Handle randomize data action
        break;
      case 'copy-clipboard':
        // Handle copy to clipboard action
        break;
    }
  };

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading CodeMapper...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      
      <div className="flex h-[calc(100vh-64px)]">
        <Sidebar />
        
        <main className="flex-1 flex flex-col">
          <div className="flex-1 flex">
            <div className="w-1/2">
              <EditorPanel>
                <div className="h-full">
                  <MonacoEditor />
                </div>
              </EditorPanel>
            </div>
            
            <div className="w-1/2" data-visualization onContextMenu={handleContextMenu}>
              <VisualizationPanel>
                {viewMode === 'tree' && <JsonTreeView data={data.parsedData} />}
                {viewMode === 'radial' && <AdvancedGraphVisualization />}
                {viewMode === 'force' && <AdvancedGraphVisualization />}
                {viewMode === 'table' && <VirtualTable 
                  data={Array.isArray(data.parsedData) ? data.parsedData : [data.parsedData]}
                  columns={data.parsedData && typeof data.parsedData === 'object' && !Array.isArray(data.parsedData) 
                    ? Object.keys(data.parsedData).map(key => ({
                        key,
                        title: key,
                        render: (value) => typeof value === 'object' ? JSON.stringify(value) : String(value)
                      }))
                    : []
                  }
                  maxHeight={400}
                />}
                {viewMode === 'sankey' && <SankeyDiagram />}
                {viewMode === '3d' && <ThreeDVisualization />}
              </VisualizationPanel>
            </div>
          </div>
          
          <StatusBar />
        </main>
      </div>

      {/* Context Menu */}
      <ContextMenu
        isOpen={contextMenu.isOpen}
        position={contextMenu.position}
        onClose={() => setContextMenu({ isOpen: false, position: { x: 0, y: 0 } })}
        onAction={handleContextMenuAction}
      />

      {/* Modals */}
      <JqQueryModal
        isOpen={isJqModalOpen}
        onClose={() => setIsJqModalOpen(false)}
      />
      
      <JsonPathModal
        isOpen={isJsonPathModalOpen}
        onClose={() => setIsJsonPathModalOpen(false)}
      />
      
      <JwtDecoderModal
        isOpen={isJwtModalOpen}
        onClose={() => setIsJwtModalOpen(false)}
      />
      
      <CodeGenerationModal
        isOpen={isCodeGenModalOpen}
        onClose={() => setIsCodeGenModalOpen(false)}
      />
    </div>
  );
}
