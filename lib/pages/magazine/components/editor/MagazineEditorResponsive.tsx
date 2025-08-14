'use client';

import { useState, useEffect } from 'react';
import magazineEditorService, { EditorIssue } from '../../services/magazineEditorService';
import IssueEditForm from './IssueEditForm';
import CoverPreview from './CoverPreview';
import IssuePreview from './IssuePreview';
import ManageIssuesModal from './ManageIssuesModal';
import MagazineDownloadPanel from './MagazineDownloadPanel';

type EditorMode = 'preview' | 'edit' | 'both' | 'download';

export default function MagazineEditor() {
  const [mode, setMode] = useState<EditorMode>('edit');
  const [isMobile, setIsMobile] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [issues, setIssues] = useState<EditorIssue[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<EditorIssue | null>(null);
  const [editingIssue, setEditingIssue] = useState<EditorIssue | null>(null); // Live editing state
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showNewIssueForm, setShowNewIssueForm] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [showManageModal, setShowManageModal] = useState(false);
  const [selectedPreviewMode, setSelectedPreviewMode] = useState<'cover' | 'pages' | 'sections'>('cover');
  const [selectedCoverBreakpoint, setSelectedCoverBreakpoint] = useState<string>('lg');
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);

  // Sync editingIssue with selectedIssue and default to Cover preview ONLY when issue ID changes
  useEffect(() => {
    // Track the previous issue ID to detect actual issue changes
    const prevIssueId = editingIssue?.id;
    const newIssueId = selectedIssue?.id;
    
    setEditingIssue(selectedIssue);
    
    // Only switch to Cover preview when selecting a different issue (ID changed)
    // Don't switch when just updating content of the same issue
    if (selectedIssue && prevIssueId !== newIssueId) {
      setSelectedPreviewMode('cover');
    }
  }, [selectedIssue]);

  // Auto-save timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (saveStatus === 'saved') {
      timer = setTimeout(() => setSaveStatus('idle'), 3000);
    }
    return () => clearTimeout(timer);
  }, [saveStatus]);

  // Load issues on mount and detect mobile
  useEffect(() => {
    loadIssues();
    
    const checkMobile = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      // Set default mode based on screen size
      if (width < 768) {
        setMode('edit');
      } else if (width < 1024) {
        setMode('edit');
      } else {
        setMode('both');
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const loadIssues = async () => {
    setIsLoading(true);
    try {
      const loadedIssues = await magazineEditorService.getAllIssuesForEditor();
      setIssues(loadedIssues);
      if (loadedIssues.length > 0 && !selectedIssue) {
        setSelectedIssue(loadedIssues[0]);
      }
    } catch (error) {
      console.error('Error loading issues:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle live updates (no saving)
  const handleLiveUpdate = (updates: Partial<EditorIssue>) => {
    if (!editingIssue) return;
    setEditingIssue({ ...editingIssue, ...updates });
  };

  const handleSaveIssue = async () => {
    if (!editingIssue) return;
    
    setIsSaving(true);
    setSaveStatus('saving');
    
    try {
      const updatedIssue = await magazineEditorService.updateIssue(editingIssue.id, editingIssue);
      if (updatedIssue) {
        setSelectedIssue(updatedIssue);
        setEditingIssue(updatedIssue);
        setIssues(issues.map(i => i.id === updatedIssue.id ? updatedIssue : i));
        setSaveStatus('saved');
      } else {
        setSaveStatus('error');
      }
    } catch (error) {
      console.error('Error saving issue:', error);
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateIssue = async (newIssue: Partial<EditorIssue>) => {
    setIsSaving(true);
    setSaveStatus('saving');
    
    try {
      const createdIssue = await magazineEditorService.createIssue(newIssue);
      if (createdIssue) {
        setIssues([...issues, createdIssue]);
        setSelectedIssue(createdIssue);
        setShowNewIssueForm(false);
        setSaveStatus('saved');
      } else {
        setSaveStatus('error');
      }
    } catch (error) {
      console.error('Error creating issue:', error);
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteIssue = async (issueId: string) => {
    if (!confirm('Are you sure you want to delete this issue?')) return;
    
    setIsSaving(true);
    try {
      const success = await magazineEditorService.deleteIssue(issueId);
      if (success) {
        setIssues(issues.filter(i => i.id !== issueId));
        if (selectedIssue?.id === issueId) {
          setSelectedIssue(issues.find(i => i.id !== issueId) || null);
        }
      }
    } catch (error) {
      console.error('Error deleting issue:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleVisibility = async (issueId: string, visible: boolean, isEmpty: boolean) => {
    magazineEditorService.updateVisibility(issueId, visible, isEmpty);
    setIssues(issues.map(i => 
      i.id === issueId ? { ...i, visible, isEmpty } : i
    ));
    if (selectedIssue?.id === issueId) {
      setSelectedIssue({ ...selectedIssue, visible, isEmpty });
    }
  };

  const handleToggleFeatured = async (issueId: string) => {
    setIsSaving(true);
    try {
      const success = await magazineEditorService.toggleFeatured(issueId);
      if (success) {
        await loadIssues();
      }
    } catch (error) {
      console.error('Error toggling featured:', error);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-glamlink-teal mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading magazine editor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Menu Overlay */}
      {showMobileMenu && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setShowMobileMenu(false)} />
          <div className="fixed right-0 top-0 bottom-0 w-80 bg-white shadow-xl">
            <div className="p-4 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Select Issue</h2>
                <button
                  onClick={() => setShowMobileMenu(false)}
                  className="p-2 hover:bg-gray-100 rounded-md"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-4 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 80px)' }}>
              <div className="space-y-2">
                {issues.map(issue => (
                  <button
                    key={issue.id}
                    onClick={() => {
                      setSelectedIssue(issue);
                      setShowMobileMenu(false);
                    }}
                    className={`w-full text-left p-3 rounded-md transition-colors ${
                      selectedIssue?.id === issue.id
                        ? 'bg-glamlink-teal text-white'
                        : 'hover:bg-gray-100'
                    }`}
                  >
                    <div className="font-medium">Issue #{issue.issueNumber}</div>
                    <div className="text-sm opacity-75">{issue.title}</div>
                    <div className="flex items-center gap-2 mt-1">
                      {issue.featured && <span className="text-xs">⭐ Featured</span>}
                      {!issue.visible && <span className="text-xs">(Hidden)</span>}
                      {issue.isEmpty && <span className="text-xs">(Empty)</span>}
                    </div>
                  </button>
                ))}
              </div>
              <button
                onClick={() => {
                  setShowNewIssueForm(true);
                  setShowMobileMenu(false);
                }}
                className="w-full mt-4 px-4 py-2 bg-glamlink-teal text-white rounded-md hover:bg-glamlink-teal-dark transition-colors"
              >
                Create New Issue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 md:space-x-4 flex-1">
              <h1 className="text-lg md:text-xl font-semibold text-gray-900">Magazine Editor</h1>
              
              {/* Issue Selector - Desktop */}
              <div className="hidden md:flex items-center space-x-2">
                <select
                  value={selectedIssue?.id || ''}
                  onChange={(e) => {
                    const issue = issues.find(i => i.id === e.target.value);
                    setSelectedIssue(issue || null);
                  }}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                >
                  <option value="">Select an issue...</option>
                  {issues.map(issue => (
                    <option key={issue.id} value={issue.id}>
                      Issue #{issue.issueNumber} - {issue.title}
                      {issue.featured && ' ⭐'}
                      {!issue.visible && ' (Hidden)'}
                      {issue.isEmpty && ' (Empty)'}
                    </option>
                  ))}
                </select>
                
                <button
                  onClick={() => setShowManageModal(true)}
                  className="px-3 py-1 bg-glamlink-teal text-white text-sm rounded-md hover:bg-glamlink-teal-dark transition-colors"
                >
                  Manage
                </button>
              </div>

              {/* Mobile Issue Button */}
              <button
                onClick={() => setShowMobileMenu(true)}
                className="md:hidden flex items-center space-x-2 px-3 py-1 bg-gray-100 rounded-md text-sm"
              >
                <span className="truncate max-w-[150px]">
                  {selectedIssue ? `#${selectedIssue.issueNumber}` : 'Select Issue'}
                </span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
            
            {/* Save Status */}
            <div className="flex items-center space-x-2 md:space-x-4">
              {saveStatus === 'saving' && (
                <span className="text-xs md:text-sm text-gray-500">Saving...</span>
              )}
              {saveStatus === 'saved' && (
                <span className="text-xs md:text-sm text-green-600">✓ Saved</span>
              )}
              {saveStatus === 'error' && (
                <span className="text-xs md:text-sm text-red-600">Error</span>
              )}
            </div>
          </div>
        </div>
        
        {/* Mode Tabs */}
        <div className="px-4 border-t">
          <div className="flex space-x-1 overflow-x-auto">
            {(isMobile ? ['edit', 'preview', 'download'] : ['preview', 'edit', 'both', 'download'] as EditorMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m as EditorMode)}
                className={`px-3 md:px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  mode === m
                    ? 'text-glamlink-teal border-b-2 border-glamlink-teal'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {m === 'both' ? 'Split View' : m === 'download' ? 'Magazine Download' : m.charAt(0).toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1">
        {!selectedIssue && !showNewIssueForm ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-center p-6">
              <p className="text-gray-500 mb-4">
                {issues.length === 0 
                  ? 'No magazine issues found. Create your first issue to get started.'
                  : 'Select an issue to edit or preview.'}
              </p>
              <button
                onClick={() => setShowNewIssueForm(true)}
                className="px-4 py-2 bg-glamlink-teal text-white rounded-md hover:bg-glamlink-teal-dark transition-colors"
              >
                Create New Issue
              </button>
            </div>
          </div>
        ) : showNewIssueForm ? (
          <div className="max-w-4xl mx-auto p-4 md:p-6">
            <div className="bg-white rounded-lg shadow-sm p-4 md:p-6">
              <h2 className="text-xl font-semibold mb-4">Create New Issue</h2>
              <IssueEditForm
                issue={undefined}
                onSave={handleCreateIssue}
                onCancel={() => setShowNewIssueForm(false)}
                isSaving={isSaving}
                isMobile={isMobile}
              />
            </div>
          </div>
        ) : (
          <div className={`h-[calc(100vh-128px)] ${mode === 'both' && !isMobile ? 'flex' : ''}`}>
            {/* Edit Panel */}
            {(mode === 'edit' || (mode === 'both' && !isMobile)) && editingIssue && (
              <div className={`${
                mode === 'both' && !isMobile ? 'w-2/5 border-r' : 'w-full'
              } overflow-y-auto bg-white`}>
                <div className="p-4 md:p-6">
                  <div className="flex items-center justify-between mb-4 md:mb-6">
                    <h2 className="text-lg font-semibold">Edit Issue</h2>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleToggleFeatured(editingIssue.id)}
                        disabled={isSaving}
                        className={`px-2 md:px-3 py-1 text-xs md:text-sm rounded-md transition-colors ${
                          editingIssue.featured
                            ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        } disabled:opacity-50`}
                      >
                        {editingIssue.featured ? '⭐ Featured' : 'Feature'}
                      </button>
                      <button
                        onClick={() => handleDeleteIssue(editingIssue.id)}
                        disabled={isSaving}
                        className="px-2 md:px-3 py-1 text-xs md:text-sm bg-red-100 text-red-600 rounded-md hover:bg-red-200 transition-colors disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  
                  {/* Visibility Controls */}
                  <div className="mb-4 md:mb-6 p-4 bg-gray-50 rounded-lg">
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Visibility Settings</h3>
                    <div className="flex flex-col md:flex-row md:items-center space-y-2 md:space-y-0 md:space-x-6">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={editingIssue.visible}
                          onChange={(e) => handleToggleVisibility(
                            editingIssue.id,
                            e.target.checked,
                            editingIssue.isEmpty
                          )}
                          className="mr-2 h-4 w-4 text-glamlink-teal focus:ring-glamlink-teal border-gray-300 rounded"
                        />
                        <span className="text-sm text-gray-600">Visible on magazine page</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={editingIssue.isEmpty}
                          onChange={(e) => handleToggleVisibility(
                            editingIssue.id,
                            editingIssue.visible,
                            e.target.checked
                          )}
                          className="mr-2 h-4 w-4 text-glamlink-teal focus:ring-glamlink-teal border-gray-300 rounded"
                        />
                        <span className="text-sm text-gray-600">Mark as empty (no content)</span>
                      </label>
                    </div>
                  </div>
                  
                  <IssueEditForm
                    issue={editingIssue}
                    onChange={handleLiveUpdate}
                    onSave={handleSaveIssue}
                    onCancel={() => setSelectedIssue(null)}
                    isSaving={isSaving}
                    isMobile={isMobile}
                    onBreakpointSelect={(breakpoint) => {
                      // Switch to preview mode and set cover tab with selected breakpoint
                      // Important: Do NOT update form data when just changing preview breakpoint
                      if (mode === 'edit') {
                        setMode('preview');
                      }
                      setSelectedPreviewMode('cover');
                      setSelectedCoverBreakpoint(breakpoint);
                    }}
                    onCoverModeChange={() => {
                      // Only update preview when in Split View mode
                      if (mode === 'both') {
                        setSelectedPreviewMode('cover');
                      }
                    }}
                    onSectionNavigation={() => {
                      // Only update preview when in Split View mode
                      if (mode === 'both') {
                        setSelectedPreviewMode('pages');
                      }
                    }}
                    onSectionEdit={(sectionId, sectionIndex) => {
                      // Only switch to preview when in Split View mode
                      if (mode === 'both') {
                        setSelectedPreviewMode('sections');
                        setSelectedSectionId(sectionId);
                      }
                      // In Edit mode, just set the section ID for when user manually switches to Preview
                      else {
                        setSelectedSectionId(sectionId);
                      }
                    }}
                  />
                </div>
              </div>
            )}
            
            {/* Preview Panel */}
            {(mode === 'preview' || (mode === 'both' && !isMobile)) && editingIssue && (
              <div className={`${
                mode === 'both' && !isMobile ? 'w-3/5' : 'w-full'
              } overflow-y-auto bg-gray-100`}>
                <IssuePreview
                  issue={editingIssue}
                  showCoverPreview={true}
                  containerMode={mode === 'both' && !isMobile ? 'split' : 'full'}
                  onPositionUpdate={(updates) => {
                    handleLiveUpdate(updates);
                  }}
                  controlledPreviewMode={selectedPreviewMode}
                  onPreviewModeChange={setSelectedPreviewMode}
                  controlledCoverBreakpoint={selectedCoverBreakpoint}
                  onCoverBreakpointChange={setSelectedCoverBreakpoint}
                  selectedSectionId={selectedSectionId}
                  onSelectedSectionChange={setSelectedSectionId}
                />
              </div>
            )}
            
            {/* Download Panel */}
            {mode === 'download' && (
              <div className="w-full overflow-y-auto bg-gray-50">
                <MagazineDownloadPanel 
                  issue={editingIssue}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mobile Floating Action Button */}
      {isMobile && editingIssue && (
        <div className="fixed bottom-4 right-4 z-30">
          <button
            onClick={handleSaveIssue}
            disabled={isSaving}
            className="w-14 h-14 bg-glamlink-teal text-white rounded-full shadow-lg hover:bg-glamlink-teal-dark transition-colors disabled:opacity-50 flex items-center justify-center"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </button>
        </div>
      )}

      {/* Manage Issues Modal */}
      <ManageIssuesModal
        isOpen={showManageModal}
        onClose={() => setShowManageModal(false)}
        issues={issues}
        onIssueCreated={() => {
          loadIssues();
          setShowManageModal(false);
        }}
        onIssueUpdated={() => {
          loadIssues();
          setShowManageModal(false);
        }}
      />
    </div>
  );
}