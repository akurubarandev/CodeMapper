'use client';

import { useState, useEffect, useRef, useMemo } from 'react';

interface VirtualScrollProps {
  items: any[];
  itemHeight: number;
  containerHeight: number;
  renderItem: (item: any, index: number) => React.ReactNode;
  overscan?: number;
  className?: string;
}

export function VirtualScroll({
  items,
  itemHeight,
  containerHeight,
  renderItem,
  overscan = 5,
  className = '',
}: VirtualScrollProps) {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const visibleRange = useMemo(() => {
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const endIndex = Math.min(
      items.length - 1,
      Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
    );
    
    return { startIndex, endIndex };
  }, [scrollTop, itemHeight, containerHeight, items.length, overscan]);

  const visibleItems = useMemo(() => {
    const result = [];
    for (let i = visibleRange.startIndex; i <= visibleRange.endIndex; i++) {
      result.push({
        index: i,
        item: items[i],
        offsetTop: i * itemHeight,
      });
    }
    return result;
  }, [items, visibleRange, itemHeight]);

  const totalHeight = items.length * itemHeight;

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  return (
    <div
      ref={containerRef}
      className={`overflow-auto ${className}`}
      style={{ height: containerHeight }}
      onScroll={handleScroll}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        {visibleItems.map(({ index, item, offsetTop }) => (
          <div
            key={index}
            style={{
              position: 'absolute',
              top: offsetTop,
              left: 0,
              right: 0,
              height: itemHeight,
            }}
          >
            {renderItem(item, index)}
          </div>
        ))}
      </div>
    </div>
  );
}

interface VirtualTableProps {
  data: any[];
  columns: Array<{
    key: string;
    title: string;
    width?: number;
    render?: (value: any, row: any, index: number) => React.ReactNode;
  }>;
  rowHeight?: number;
  maxHeight?: number;
  className?: string;
}

export function VirtualTable({
  data,
  columns,
  rowHeight = 40,
  maxHeight = 400,
  className = '',
}: VirtualTableProps) {
  const renderRow = (item: any, index: number) => (
    <div
      className="flex items-center border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
      style={{ height: rowHeight }}
    >
      {columns.map((column) => (
        <div
          key={column.key}
          className="px-3 py-2 flex-1 truncate"
          style={{ width: column.width }}
        >
          {column.render 
            ? column.render(item[column.key], item, index)
            : String(item[column.key] || '')
          }
        </div>
      ))}
    </div>
  );

  return (
    <div className={`border border-gray-200 dark:border-gray-700 rounded-lg ${className}`}>
      {/* Header */}
      <div className="flex items-center bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 rounded-t-lg">
        {columns.map((column) => (
          <div
            key={column.key}
            className="px-3 py-2 font-medium text-gray-900 dark:text-white flex-1 truncate"
            style={{ width: column.width }}
          >
            {column.title}
          </div>
        ))}
      </div>
      
      {/* Virtual scrollable body */}
      <VirtualScroll
        items={data}
        itemHeight={rowHeight}
        containerHeight={maxHeight}
        renderItem={renderRow}
        overscan={10}
      />
    </div>
  );
}

interface VirtualListProps {
  items: any[];
  itemHeight?: number;
  maxHeight?: number;
  renderItem: (item: any, index: number) => React.ReactNode;
  className?: string;
}

export function VirtualList({
  items,
  itemHeight = 50,
  maxHeight = 300,
  renderItem,
  className = '',
}: VirtualListProps) {
  return (
    <VirtualScroll
      items={items}
      itemHeight={itemHeight}
      containerHeight={maxHeight}
      renderItem={renderItem}
      overscan={5}
      className={className}
    />
  );
}
