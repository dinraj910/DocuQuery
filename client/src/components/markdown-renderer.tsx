import React from 'react';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export default function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  // Convert markdown to HTML-like JSX elements
  const renderContent = (text: string) => {
    const lines = text.split('\n');
    const elements: JSX.Element[] = [];
    let currentTable: string[][] = [];
    let inCodeBlock = false;
    let codeBlockContent: string[] = [];
    let listItems: string[] = [];
    let currentListType: 'ul' | 'ol' | null = null;

    const flushTable = () => {
      if (currentTable.length > 0) {
        elements.push(
          <div key={elements.length} className="overflow-x-auto my-4">
            <table className="min-w-full border-collapse border border-gray-300 bg-gray-50 rounded-lg">
              <thead>
                <tr className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
                  {currentTable[0].map((header, i) => (
                    <th key={i} className="border border-gray-300 px-4 py-3 text-left font-semibold text-sm">
                      {header.trim()}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {currentTable.slice(1).map((row, rowIndex) => (
                  <tr key={rowIndex} className={rowIndex % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="border border-gray-200 px-4 py-3 text-sm">
                        {cell.trim()}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        currentTable = [];
      }
    };

    const flushCodeBlock = () => {
      if (codeBlockContent.length > 0) {
        elements.push(
          <div key={elements.length} className="my-4">
            <div className="bg-gray-900 rounded-lg overflow-hidden">
              <div className="bg-gray-800 px-4 py-2 text-xs text-gray-300 font-medium">
                Code
              </div>
              <pre className="p-4 text-sm text-green-400 font-mono overflow-x-auto">
                <code>{codeBlockContent.join('\n')}</code>
              </pre>
            </div>
          </div>
        );
        codeBlockContent = [];
      }
    };

    const flushList = () => {
      if (listItems.length > 0 && currentListType) {
        const ListComponent = currentListType === 'ul' ? 'ul' : 'ol';
        elements.push(
          <ListComponent key={elements.length} className={`my-3 ml-4 space-y-1 ${currentListType === 'ul' ? 'list-disc' : 'list-decimal'}`}>
            {listItems.map((item, i) => (
              <li key={i} className="text-sm">{item}</li>
            ))}
          </ListComponent>
        );
        listItems = [];
        currentListType = null;
      }
    };

    lines.forEach((line, index) => {
      // Handle code blocks
      if (line.trim().startsWith('```')) {
        if (inCodeBlock) {
          flushCodeBlock();
          inCodeBlock = false;
        } else {
          flushTable();
          flushList();
          inCodeBlock = true;
        }
        return;
      }

      if (inCodeBlock) {
        codeBlockContent.push(line);
        return;
      }

      // Handle tables
      if (line.includes('|') && line.trim()) {
        flushList();
        const cells = line.split('|').map(cell => cell.trim()).filter(cell => cell);
        if (cells.length > 1) {
          currentTable.push(cells);
          return;
        }
      } else if (currentTable.length > 0) {
        flushTable();
      }

      // Handle lists
      const ulMatch = line.match(/^[\s]*[-*+]\s+(.+)$/);
      const olMatch = line.match(/^[\s]*\d+\.\s+(.+)$/);
      
      if (ulMatch) {
        flushTable();
        if (currentListType !== 'ul') {
          flushList();
          currentListType = 'ul';
        }
        listItems.push(ulMatch[1]);
        return;
      } else if (olMatch) {
        flushTable();
        if (currentListType !== 'ol') {
          flushList();
          currentListType = 'ol';
        }
        listItems.push(olMatch[1]);
        return;
      } else if (currentListType) {
        flushList();
      }

      // Handle headers
      if (line.startsWith('###')) {
        flushTable();
        flushList();
        elements.push(
          <h3 key={elements.length} className="text-lg font-bold text-gray-800 mt-4 mb-2 border-b border-gray-200 pb-1">
            {line.replace(/^###\s*/, '')}
          </h3>
        );
        return;
      } else if (line.startsWith('##')) {
        flushTable();
        flushList();
        elements.push(
          <h2 key={elements.length} className="text-xl font-bold text-gray-800 mt-5 mb-3 border-b-2 border-indigo-200 pb-2">
            {line.replace(/^##\s*/, '')}
          </h2>
        );
        return;
      } else if (line.startsWith('#')) {
        flushTable();
        flushList();
        elements.push(
          <h1 key={elements.length} className="text-2xl font-bold text-gray-900 mt-6 mb-4 border-b-2 border-indigo-300 pb-2">
            {line.replace(/^#\s*/, '')}
          </h1>
        );
        return;
      }

      // Handle bold and italic text
      let processedLine = line;
      processedLine = processedLine.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      processedLine = processedLine.replace(/\*(.*?)\*/g, '<em>$1</em>');
      processedLine = processedLine.replace(/`(.*?)`/g, '<code class="bg-gray-100 px-1 py-0.5 rounded text-sm font-mono">$1</code>');

      // Handle regular paragraphs
      if (line.trim()) {
        flushTable();
        flushList();
        elements.push(
          <p key={elements.length} className="text-sm mb-3 leading-relaxed" dangerouslySetInnerHTML={{ __html: processedLine }} />
        );
      } else if (elements.length > 0) {
        // Add spacing for empty lines
        elements.push(<div key={elements.length} className="mb-2" />);
      }
    });

    // Flush any remaining content
    flushTable();
    flushCodeBlock();
    flushList();

    return elements;
  };

  return (
    <div className={`prose prose-sm max-w-none ${className}`}>
      {renderContent(content)}
    </div>
  );
}