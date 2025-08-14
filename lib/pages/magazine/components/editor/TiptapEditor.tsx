'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import FontSize from '@tiptap/extension-font-size';
import { useEffect, useState, useRef } from 'react';

interface TiptapEditorProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  minHeight?: number;
  placeholder?: string;
}

export default function TiptapEditor({ 
  value, 
  onChange, 
  disabled = false, 
  minHeight = 100,
  placeholder = 'Start typing...'
}: TiptapEditorProps) {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [currentColor, setCurrentColor] = useState('#000000');
  const colorPickerRef = useRef<HTMLDivElement>(null);
  
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3, 4, 5, 6]
        }
      }),
      TextStyle,  // MUST be first for Color and FontSize to work
      Color.configure({
        types: ['textStyle'],
      }),
      FontSize.configure({
        types: ['textStyle'],
      })
    ],
    content: value || '',
    editable: !disabled,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    }
  });

  // Update content when value changes externally
  useEffect(() => {
    if (editor && editor.getHTML() !== value) {
      editor.commands.setContent(value || '');
    }
  }, [value, editor]);

  // Close color picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (colorPickerRef.current && !colorPickerRef.current.contains(event.target as Node)) {
        setShowColorPicker(false);
      }
    };

    if (showColorPicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showColorPicker]);

  if (!editor) {
    return <div className="h-32 border border-gray-300 rounded-md bg-gray-50 animate-pulse" />;
  }

  const fontSizes = [
    { label: 'Small', value: '12px' },
    { label: 'Normal', value: '14px' },
    { label: 'Medium', value: '16px' },
    { label: 'Large', value: '18px' },
    { label: 'XL', value: '20px' },
    { label: '2XL', value: '24px' },
    { label: '3XL', value: '28px' },
    { label: '4XL', value: '32px' },
  ];

  const presetColors = [
    '#000000', // Black
    '#333333', // Dark Gray
    '#666666', // Gray
    '#999999', // Light Gray
    '#FF0000', // Red
    '#FF6B6B', // Light Red
    '#4ECDC4', // Teal (Glamlink)
    '#95E1D3', // Light Teal
    '#A855F7', // Purple
    '#C084FC', // Light Purple
    '#3B82F6', // Blue
    '#60A5FA', // Light Blue
    '#10B981', // Green
    '#34D399', // Light Green
    '#F59E0B', // Orange
    '#FCD34D', // Light Orange
  ];

  const handleColorChange = (color: string) => {
    setCurrentColor(color);
    // Use the official setColor command
    editor.chain().focus().setColor(color).run();
  };

  const handleFontSizeChange = (size: string) => {
    // Set font size using the FontSize extension command
    (editor.chain().focus() as any).setFontSize(size).run();
  };

  const getCurrentFontSize = () => {
    // Try to get the current font size from the editor state
    const { $from } = editor.state.selection;
    const marks = $from.marks();
    const textStyleMark = marks.find(mark => mark.type.name === 'textStyle');
    return textStyleMark?.attrs?.fontSize || '14px';
  };

  return (
    <div className="border border-gray-300 rounded-md">
      {/* Toolbar */}
      <div className="bg-gray-50 border-b border-gray-300 px-3 py-2">
        <div className="flex flex-wrap gap-2 items-center">
          {/* Font Size Dropdown */}
          <select
            onChange={(e) => {
              const size = e.target.value;
              if (size === 'default') {
                // Unset font size using the FontSize extension command
                (editor.chain().focus() as any).unsetFontSize().run();
              } else {
                handleFontSizeChange(size);
              }
            }}
            value={getCurrentFontSize()}
            className="px-2 py-1 text-sm border border-gray-300 rounded bg-white hover:bg-gray-100"
            title="Font Size"
          >
            <option value="default">Default</option>
            {fontSizes.map(size => (
              <option key={size.value} value={size.value}>
                {size.label} ({size.value})
              </option>
            ))}
          </select>

          {/* Color Picker */}
          <div className="relative" ref={colorPickerRef}>
            <button
              type="button"
              onClick={() => setShowColorPicker(!showColorPicker)}
              className="px-2 py-1 text-sm border border-gray-300 rounded bg-white hover:bg-gray-100 flex items-center gap-1"
              title="Text Color"
            >
              <span 
                className="w-4 h-4 border border-gray-400 rounded"
                style={{ backgroundColor: currentColor }}
              />
              <span>A</span>
            </button>
            
            {showColorPicker && (
              <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-3 z-50">
                <div className="grid grid-cols-4 gap-1 mb-2">
                  {presetColors.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => handleColorChange(color)}
                      className="w-7 h-7 rounded border border-gray-300 hover:scale-110 transition-transform"
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2 pt-2 border-t">
                  <label className="text-xs">Custom:</label>
                  <input
                    type="color"
                    value={currentColor}
                    onChange={(e) => handleColorChange(e.target.value)}
                    className="w-16 h-7 border border-gray-300 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={currentColor}
                    onChange={(e) => handleColorChange(e.target.value)}
                    className="w-20 px-1 py-1 text-xs border border-gray-300 rounded"
                    placeholder="#000000"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="w-px bg-gray-300 mx-1" />
          
          {/* Text Formatting */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            disabled={!editor.can().chain().focus().toggleBold().run()}
            className={`px-2 py-1 text-sm border border-gray-300 rounded transition-colors disabled:opacity-50 ${
              editor.isActive('bold') 
                ? 'bg-gray-700 text-white hover:bg-gray-800' 
                : 'bg-white hover:bg-gray-100'
            }`}
            title="Bold (Ctrl+B)"
          >
            <strong>B</strong>
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            disabled={!editor.can().chain().focus().toggleItalic().run()}
            className={`px-2 py-1 text-sm border border-gray-300 rounded transition-colors disabled:opacity-50 ${
              editor.isActive('italic') 
                ? 'bg-gray-700 text-white hover:bg-gray-800' 
                : 'bg-white hover:bg-gray-100'
            }`}
            title="Italic (Ctrl+I)"
          >
            <em>I</em>
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleStrike().run()}
            disabled={!editor.can().chain().focus().toggleStrike().run()}
            className={`px-2 py-1 text-sm border border-gray-300 rounded transition-colors disabled:opacity-50 ${
              editor.isActive('strike') 
                ? 'bg-gray-700 text-white hover:bg-gray-800' 
                : 'bg-white hover:bg-gray-100'
            }`}
            title="Strikethrough"
          >
            <s>S</s>
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleCode().run()}
            disabled={!editor.can().chain().focus().toggleCode().run()}
            className={`px-2 py-1 text-sm border border-gray-300 rounded transition-colors disabled:opacity-50 ${
              editor.isActive('code') 
                ? 'bg-gray-700 text-white hover:bg-gray-800' 
                : 'bg-white hover:bg-gray-100'
            }`}
            title="Code"
          >
            {'</>'}
          </button>
          
          <div className="w-px bg-gray-300 mx-1" />
          
          {/* Lists */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={`px-2 py-1 text-sm border border-gray-300 rounded transition-colors ${
              editor.isActive('bulletList') 
                ? 'bg-gray-700 text-white hover:bg-gray-800' 
                : 'bg-white hover:bg-gray-100'
            }`}
            title="Bullet List"
          >
            •
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={`px-2 py-1 text-sm border border-gray-300 rounded transition-colors ${
              editor.isActive('orderedList') 
                ? 'bg-gray-700 text-white hover:bg-gray-800' 
                : 'bg-white hover:bg-gray-100'
            }`}
            title="Numbered List"
          >
            1.
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={`px-2 py-1 text-sm border border-gray-300 rounded transition-colors ${
              editor.isActive('blockquote') 
                ? 'bg-gray-700 text-white hover:bg-gray-800' 
                : 'bg-white hover:bg-gray-100'
            }`}
            title="Quote"
          >
            "
          </button>
          
          <div className="w-px bg-gray-300 mx-1" />
          
          {/* Undo/Redo */}
          <button
            type="button"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().chain().focus().undo().run()}
            className="px-2 py-1 text-sm border border-gray-300 rounded bg-white hover:bg-gray-100 transition-colors disabled:opacity-50"
            title="Undo (Ctrl+Z)"
          >
            ↶
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().chain().focus().redo().run()}
            className="px-2 py-1 text-sm border border-gray-300 rounded bg-white hover:bg-gray-100 transition-colors disabled:opacity-50"
            title="Redo (Ctrl+Y)"
          >
            ↷
          </button>
          <button
            type="button"
            onClick={() => {
              // Use official commands to clear formatting
              editor.chain()
                .focus()
                .clearNodes()
                .unsetAllMarks()
                .run();
              setCurrentColor('#000000');
            }}
            className="px-2 py-1 text-sm border border-gray-300 rounded bg-white hover:bg-gray-100 transition-colors"
            title="Clear Formatting"
          >
            ✕
          </button>
        </div>
      </div>
      
      {/* Editor Content - NO PROSE CLASS to avoid style conflicts */}
      <EditorContent 
        editor={editor} 
        className="tiptap-editor px-3 py-2 focus-within:ring-2 focus-within:ring-glamlink-teal"
        style={{ minHeight: `${minHeight}px` }}
      />
    </div>
  );
}