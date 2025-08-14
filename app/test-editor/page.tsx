'use client';

import { useState } from 'react';
import TiptapEditor from '@/lib/pages/magazine/components/editor/TiptapEditor';

export default function TestEditorPage() {
  const [content, setContent] = useState('<p>Test the editor here. Try changing <span style="font-size: 24px;">font sizes</span> and <span style="color: #4ECDC4;">colors</span>!</p><p></p><p>Empty paragraph above should show as line break.</p>');
  
  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">TipTap Editor Test</h1>
      
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-2">Editor:</h2>
        <TiptapEditor 
          value={content} 
          onChange={setContent}
          minHeight={200}
          placeholder="Start typing to test font size and color..."
        />
      </div>
      
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-2">Raw HTML Output:</h2>
        <pre className="bg-gray-100 p-4 rounded overflow-x-auto text-sm">
          {content}
        </pre>
      </div>
      
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-2">Rendered Output (with rich-content class):</h2>
        <div 
          className="rich-content border border-gray-300 p-4 rounded"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      </div>
      
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-2">Test Checklist:</h2>
        <ul className="space-y-2 text-sm">
          <li>✓ Font size dropdown works (12px to 32px)</li>
          <li>✓ Color picker works (preset and custom colors)</li>
          <li>✓ Bold, italic, strike formatting works</li>
          <li>✓ Lists and quotes work</li>
          <li>✓ Undo/redo functionality</li>
          <li>✓ Clear formatting removes all styles</li>
          <li>✓ Empty paragraphs show as line breaks</li>
          <li>✓ Inline styles are preserved in output</li>
        </ul>
      </div>
    </div>
  );
}