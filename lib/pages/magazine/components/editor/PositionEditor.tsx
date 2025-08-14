'use client';

import { useState } from 'react';

interface PositionEditorProps {
  issueId: string;
  initialConfig: any;
  onUpdate: (config: any) => void;
  onBreakpointSelect?: (breakpoint: string) => void;
}

const breakpoints = ['default', 'sm', 'md', 'lg', '2xl'] as const;

export default function PositionEditor({ issueId, initialConfig, onUpdate, onBreakpointSelect }: PositionEditorProps) {
  const [selectedBreakpoint, setSelectedBreakpoint] = useState<typeof breakpoints[number]>('default');
  const [config, setConfig] = useState(() => ({
    featuredPersonIssueHeight: initialConfig.featuredPersonIssueHeight || {
      default: '320px',
      sm: '340px',
      md: '410px',
      lg: '340px',
      '2xl': '300px',
    },
    textPlacement: initialConfig.textPlacement || {
      verticalAlign: 'bottom',
      horizontalAlign: 'center',
      featuredPersonPosition: {
        default: { top: '60%', left: '5%', width: '150px', textAlign: 'left' },
        sm: { top: '55%', left: '3%', width: '170px', textAlign: 'left' },
        md: { top: '52%', left: '2%', width: '180px', textAlign: 'left' },
        lg: { top: '50%', left: '0%', width: '200px', textAlign: 'left' },
        '2xl': { top: '50%', left: '0%', width: '200px', textAlign: 'left' },
      },
      featuredTitlePosition: {
        default: { top: '72%', left: '48%', textAlign: 'left' },
        sm: { top: '70%', left: '47%', textAlign: 'left' },
        md: { top: '68%', left: '46%', textAlign: 'left' },
        lg: { top: '75%', left: '57%', textAlign: 'left' },
        '2xl': { top: '73%', left: '48%', textAlign: 'left' },
      },
      titlePosition: {
        default: { top: '80%', left: '50%', textAlign: 'center' },
        sm: { top: '78%', left: '50%', textAlign: 'center' },
        md: { top: '76%', left: '50%', textAlign: 'center' },
        lg: { top: '82%', left: '50%', textAlign: 'center' },
        '2xl': { top: '80%', left: '50%', textAlign: 'center' },
      },
    },
  }));

  const handleHeightChange = (breakpoint: string, value: string) => {
    const newConfig = {
      ...config,
      featuredPersonIssueHeight: {
        ...config.featuredPersonIssueHeight,
        [breakpoint]: value,
      },
    };
    setConfig(newConfig);
    onUpdate(newConfig);
  };

  const handlePositionChange = (
    element: 'featuredPersonPosition' | 'featuredTitlePosition' | 'titlePosition',
    breakpoint: string,
    property: 'top' | 'left' | 'width' | 'textAlign',
    value: string
  ) => {
    const newConfig = {
      ...config,
      textPlacement: {
        ...config.textPlacement,
        [element]: {
          ...config.textPlacement[element],
          [breakpoint]: {
            ...config.textPlacement[element][breakpoint],
            [property]: value,
          },
        },
      },
    };
    setConfig(newConfig);
    onUpdate(newConfig);
  };

  // Handle arrow key increments for position inputs
  const handlePositionKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    element: 'featuredPersonPosition' | 'featuredTitlePosition' | 'titlePosition',
    property: 'top' | 'left' | 'width'
  ) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      
      const currentValue = config.textPlacement[element][selectedBreakpoint]?.[property] || '';
      
      // Parse value and unit
      const match = currentValue.match(/^(-?\d+(?:\.\d+)?)(px|%)?$/);
      if (!match) return;
      
      const [, numStr, unit = '%'] = match;
      const num = parseFloat(numStr);
      
      // Increment/decrement by 1
      const delta = e.key === 'ArrowUp' ? 1 : -1;
      const newNum = num + delta;
      
      // Format and update
      const newValue = `${newNum}${unit}`;
      handlePositionChange(element, selectedBreakpoint, property, newValue);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3">Responsive Text Positioning</h4>
        
        {/* Breakpoint Selector */}
        <div className="flex flex-wrap gap-2 mb-4">
          {breakpoints.map((bp) => (
            <button
              key={bp}
              onClick={() => {
                setSelectedBreakpoint(bp);
                // Notify parent component about breakpoint selection
                if (onBreakpointSelect) {
                  onBreakpointSelect(bp);
                }
              }}
              className={`px-3 py-1 text-sm rounded-md transition-colors ${
                selectedBreakpoint === bp
                  ? 'bg-glamlink-teal text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {bp === 'default' ? 'Mobile' : bp.toUpperCase()}
            </button>
          ))}
        </div>
        
        {/* Height Configuration */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cover Height ({selectedBreakpoint})
          </label>
          <input
            type="text"
            value={config.featuredPersonIssueHeight[selectedBreakpoint] || '250px'}
            onChange={(e) => handleHeightChange(selectedBreakpoint, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
            placeholder="e.g., 320px"
          />
        </div>
        
        {/* Position Configurations */}
        <div className="space-y-4">
          {/* Featured Person Position */}
          <div className="p-3 bg-gray-50 rounded-lg">
            <h5 className="text-xs font-medium text-gray-700 uppercase tracking-wide mb-2">
              Featured Person Position
            </h5>
            <div className="space-y-2">
              {/* Row 1: Top and Left */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Top</label>
                  <input
                    type="text"
                    value={config.textPlacement.featuredPersonPosition[selectedBreakpoint]?.top || ''}
                    onChange={(e) => handlePositionChange('featuredPersonPosition', selectedBreakpoint, 'top', e.target.value)}
                    onKeyDown={(e) => handlePositionKeyDown(e, 'featuredPersonPosition', 'top')}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-glamlink-teal"
                    placeholder="60%"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Left</label>
                  <input
                    type="text"
                    value={config.textPlacement.featuredPersonPosition[selectedBreakpoint]?.left || ''}
                    onChange={(e) => handlePositionChange('featuredPersonPosition', selectedBreakpoint, 'left', e.target.value)}
                    onKeyDown={(e) => handlePositionKeyDown(e, 'featuredPersonPosition', 'left')}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-glamlink-teal"
                    placeholder="5%"
                  />
                </div>
              </div>
              {/* Row 2: Width and Alignment */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Width</label>
                  <input
                    type="text"
                    value={config.textPlacement.featuredPersonPosition[selectedBreakpoint]?.width || ''}
                    onChange={(e) => handlePositionChange('featuredPersonPosition', selectedBreakpoint, 'width', e.target.value)}
                    onKeyDown={(e) => handlePositionKeyDown(e, 'featuredPersonPosition', 'width')}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-glamlink-teal"
                    placeholder="150px"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Alignment</label>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => handlePositionChange('featuredPersonPosition', selectedBreakpoint, 'textAlign', 'left')}
                      className={`flex-1 px-2 py-1 text-sm border rounded transition-colors ${
                        config.textPlacement.featuredPersonPosition[selectedBreakpoint]?.textAlign === 'left'
                          ? 'bg-glamlink-teal text-white border-glamlink-teal'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                      title="Left align"
                    >
                      ◀
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePositionChange('featuredPersonPosition', selectedBreakpoint, 'textAlign', 'center')}
                      className={`flex-1 px-2 py-1 text-sm border rounded transition-colors ${
                        config.textPlacement.featuredPersonPosition[selectedBreakpoint]?.textAlign === 'center'
                          ? 'bg-glamlink-teal text-white border-glamlink-teal'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                      title="Center align"
                    >
                      ▬
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePositionChange('featuredPersonPosition', selectedBreakpoint, 'textAlign', 'right')}
                      className={`flex-1 px-2 py-1 text-sm border rounded transition-colors ${
                        config.textPlacement.featuredPersonPosition[selectedBreakpoint]?.textAlign === 'right'
                          ? 'bg-glamlink-teal text-white border-glamlink-teal'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                      title="Right align"
                    >
                      ▶
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Featured Title Position */}
          <div className="p-3 bg-gray-50 rounded-lg">
            <h5 className="text-xs font-medium text-gray-700 uppercase tracking-wide mb-2">
              Featured Title Position
            </h5>
            <div className="space-y-2">
              {/* Row 1: Top and Left */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Top</label>
                  <input
                    type="text"
                    value={config.textPlacement.featuredTitlePosition[selectedBreakpoint]?.top || ''}
                    onChange={(e) => handlePositionChange('featuredTitlePosition', selectedBreakpoint, 'top', e.target.value)}
                    onKeyDown={(e) => handlePositionKeyDown(e, 'featuredTitlePosition', 'top')}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-glamlink-teal"
                    placeholder="72%"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Left</label>
                  <input
                    type="text"
                    value={config.textPlacement.featuredTitlePosition[selectedBreakpoint]?.left || ''}
                    onChange={(e) => handlePositionChange('featuredTitlePosition', selectedBreakpoint, 'left', e.target.value)}
                    onKeyDown={(e) => handlePositionKeyDown(e, 'featuredTitlePosition', 'left')}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-glamlink-teal"
                    placeholder="48%"
                  />
                </div>
              </div>
              {/* Row 2: Width and Alignment */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Width</label>
                  <input
                    type="text"
                    value={config.textPlacement.featuredTitlePosition[selectedBreakpoint]?.width || ''}
                    onChange={(e) => handlePositionChange('featuredTitlePosition', selectedBreakpoint, 'width', e.target.value)}
                    onKeyDown={(e) => handlePositionKeyDown(e, 'featuredTitlePosition', 'width')}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-glamlink-teal"
                    placeholder="auto"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Alignment</label>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => handlePositionChange('featuredTitlePosition', selectedBreakpoint, 'textAlign', 'left')}
                      className={`flex-1 px-2 py-1 text-sm border rounded transition-colors ${
                        config.textPlacement.featuredTitlePosition[selectedBreakpoint]?.textAlign === 'left'
                          ? 'bg-glamlink-teal text-white border-glamlink-teal'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                      title="Left align"
                    >
                      ◀
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePositionChange('featuredTitlePosition', selectedBreakpoint, 'textAlign', 'center')}
                      className={`flex-1 px-2 py-1 text-sm border rounded transition-colors ${
                        config.textPlacement.featuredTitlePosition[selectedBreakpoint]?.textAlign === 'center'
                          ? 'bg-glamlink-teal text-white border-glamlink-teal'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                      title="Center align"
                    >
                      ▬
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePositionChange('featuredTitlePosition', selectedBreakpoint, 'textAlign', 'right')}
                      className={`flex-1 px-2 py-1 text-sm border rounded transition-colors ${
                        config.textPlacement.featuredTitlePosition[selectedBreakpoint]?.textAlign === 'right'
                          ? 'bg-glamlink-teal text-white border-glamlink-teal'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                      title="Right align"
                    >
                      ▶
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Main Title Position */}
          <div className="p-3 bg-gray-50 rounded-lg">
            <h5 className="text-xs font-medium text-gray-700 uppercase tracking-wide mb-2">
              Main Title Position
            </h5>
            <div className="space-y-2">
              {/* Row 1: Top and Left */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Top</label>
                  <input
                    type="text"
                    value={config.textPlacement.titlePosition[selectedBreakpoint]?.top || ''}
                    onChange={(e) => handlePositionChange('titlePosition', selectedBreakpoint, 'top', e.target.value)}
                    onKeyDown={(e) => handlePositionKeyDown(e, 'titlePosition', 'top')}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-glamlink-teal"
                    placeholder="80%"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Left</label>
                  <input
                    type="text"
                    value={config.textPlacement.titlePosition[selectedBreakpoint]?.left || ''}
                    onChange={(e) => handlePositionChange('titlePosition', selectedBreakpoint, 'left', e.target.value)}
                    onKeyDown={(e) => handlePositionKeyDown(e, 'titlePosition', 'left')}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-glamlink-teal"
                    placeholder="50%"
                  />
                </div>
              </div>
              {/* Row 2: Width and Alignment */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Width</label>
                  <input
                    type="text"
                    value={config.textPlacement.titlePosition[selectedBreakpoint]?.width || ''}
                    onChange={(e) => handlePositionChange('titlePosition', selectedBreakpoint, 'width', e.target.value)}
                    onKeyDown={(e) => handlePositionKeyDown(e, 'titlePosition', 'width')}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-glamlink-teal"
                    placeholder="90%"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Alignment</label>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => handlePositionChange('titlePosition', selectedBreakpoint, 'textAlign', 'left')}
                      className={`flex-1 px-2 py-1 text-sm border rounded transition-colors ${
                        config.textPlacement.titlePosition[selectedBreakpoint]?.textAlign === 'left'
                          ? 'bg-glamlink-teal text-white border-glamlink-teal'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                      title="Left align"
                    >
                      ◀
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePositionChange('titlePosition', selectedBreakpoint, 'textAlign', 'center')}
                      className={`flex-1 px-2 py-1 text-sm border rounded transition-colors ${
                        config.textPlacement.titlePosition[selectedBreakpoint]?.textAlign === 'center'
                          ? 'bg-glamlink-teal text-white border-glamlink-teal'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                      title="Center align"
                    >
                      ▬
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePositionChange('titlePosition', selectedBreakpoint, 'textAlign', 'right')}
                      className={`flex-1 px-2 py-1 text-sm border rounded transition-colors ${
                        config.textPlacement.titlePosition[selectedBreakpoint]?.textAlign === 'right'
                          ? 'bg-glamlink-teal text-white border-glamlink-teal'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                      title="Right align"
                    >
                      ▶
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Help Text */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-xs text-blue-800">
            <strong>Tips:</strong> Use percentages for responsive positioning (e.g., 50%). 
            You can also use pixels (e.g., 100px) for fixed positioning. 
            Changes will be reflected in the preview immediately.
          </p>
        </div>
      </div>
    </div>
  );
}