'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  Download, 
  RotateCcw, 
  Code, 
  Search,
  Shield,
  Zap,
  Copy
} from 'lucide-react';

interface ContextMenuProps {
  isOpen: boolean;
  position: { x: number; y: number };
  onClose: () => void;
  onAction: (action: string) => void;
}

export function ContextMenu({ isOpen, position, onClose, onAction }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen, onClose]);

  const menuItems = [
    {
      icon: <FileText size={16} />,
      label: 'Export as image',
      shortcut: '⌘ + S',
      action: 'export-image'
    },
    {
      icon: <RotateCcw size={16} />,
      label: 'Rotate Layout',
      shortcut: '⇧ Shift D',
      action: 'rotate-layout'
    },
    {
      icon: <Code size={16} />,
      label: 'JSON Query (jq)',
      action: 'jq-query'
    },
    {
      icon: <FileText size={16} />,
      label: 'JSON Schema',
      action: 'json-schema'
    },
    {
      icon: <Search size={16} />,
      label: 'JSON Path',
      action: 'json-path'
    },
    {
      icon: <Shield size={16} />,
      label: 'Decode JWT',
      action: 'decode-jwt'
    },
    {
      icon: <Code size={16} />,
      label: 'Generate Type',
      action: 'generate-type'
    },
    {
      icon: <Zap size={16} />,
      label: 'Randomize Data',
      action: 'randomize-data'
    },
    {
      icon: <Copy size={16} />,
      label: 'Copy to Clipboard',
      shortcut: '⌘ + C',
      action: 'copy-clipboard'
    }
  ];

  if (!isOpen) return null;

  return (
    <div
      ref={menuRef}
      className="fixed bg-gray-800 border border-gray-600 rounded-md shadow-lg py-2 z-50 min-w-[200px]"
      style={{
        left: position.x,
        top: position.y,
      }}
    >
      {menuItems.map((item, index) => (
        <button
          key={index}
          onClick={() => {
            onAction(item.action);
            onClose();
          }}
          className="w-full flex items-center justify-between px-4 py-2 text-left hover:bg-gray-700 text-white text-sm transition-colors duration-200"
        >
          <div className="flex items-center space-x-3">
            {item.icon}
            <span>{item.label}</span>
          </div>
          {item.shortcut && (
            <span className="text-gray-400 text-xs">{item.shortcut}</span>
          )}
        </button>
      ))}
    </div>
  );
}
