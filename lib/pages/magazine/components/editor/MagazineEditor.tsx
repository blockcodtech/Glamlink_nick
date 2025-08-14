'use client';

import { useState, useEffect } from 'react';
import magazineEditorService, { EditorIssue } from '../../services/magazineEditorService';
import IssueEditForm from './IssueEditForm';
import CoverPreview from './CoverPreview';
import IssuePreview from './IssuePreview';

type EditorMode = 'preview' | 'edit' | 'both';

export default function MagazineEditor() {
  const [mode, setMode] = useState<EditorMode>('edit');
  const [isMobile, setIsMobile] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [issues, setIssues] = useState<EditorIssue[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<EditorIssue | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showNewIssueForm, setShowNewIssueForm] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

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
      setIsMobile(window.innerWidth < 768);
      // Set default mode based on screen size
      if (window.innerWidth < 768) {
        setMode('edit');
      } else if (window.innerWidth < 1024) {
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

  const handleSaveIssue = async (updates: Partial<EditorIssue>) => {
    if (!selectedIssue) return;
    
    setIsSaving(true);
    setSaveStatus('saving');
    
    try {
      const updatedIssue = await magazineEditorService.updateIssue(selectedIssue.id, updates);
      if (updatedIssue) {
        setSelectedIssue(updatedIssue);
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
        await loadIssues(); // Reload to get updated featured states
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
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-semibold text-gray-900">Magazine Editor</h1>
              
              {/* Issue Selector */}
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
                onClick={() => setShowNewIssueForm(true)}
                className="px-3 py-1 bg-glamlink-teal text-white text-sm rounded-md hover:bg-glamlink-teal-dark transition-colors"
              >
                New Issue
              </button>
            </div>
            
            {/* Save Status */}
            <div className="flex items-center space-x-4">
              {saveStatus === 'saving' && (
                <span className="text-sm text-gray-500">Saving...</span>
              )}
              {saveStatus === 'saved' && (
                <span className="text-sm text-green-600">✓ Saved</span>
              )}
              {saveStatus === 'error' && (
                <span className="text-sm text-red-600">Error saving</span>
              )}
            </div>
          </div>
        </div>
        
        {/* Mode Tabs */}
        <div className="px-4 border-t">
          <div className="flex space-x-1">
            {(['preview', 'edit', 'both'] as EditorMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${
                  mode === m
                    ? 'text-glamlink-teal border-b-2 border-glamlink-teal'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1">
        {!selectedIssue && !showNewIssueForm ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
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
          <div className="max-w-4xl mx-auto p-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Create New Issue</h2>
              <IssueEditForm
                issue={undefined}
                onSave={handleCreateIssue}
                onCancel={() => setShowNewIssueForm(false)}
                isSaving={isSaving}
              />
            </div>
          </div>
        ) : (
          <div className={`h-[calc(100vh-128px)] ${mode === 'both' ? 'flex' : ''}`}>
            {/* Edit Panel */}
            {(mode === 'edit' || mode === 'both') && selectedIssue && (
              <div className={`${mode === 'both' ? 'w-2/5 border-r' : 'w-full'} overflow-y-auto bg-white`}>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold">Edit Issue</h2>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleToggleFeatured(selectedIssue.id)}
                        disabled={isSaving}
                        className={`px-3 py-1 text-sm rounded-md transition-colors ${
                          selectedIssue.featured
                            ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        } disabled:opacity-50`}
                      >
                        {selectedIssue.featured ? '⭐ Featured' : 'Feature'}
                      </button>
                      <button
                        onClick={() => handleDeleteIssue(selectedIssue.id)}
                        disabled={isSaving}
                        className="px-3 py-1 text-sm bg-red-100 text-red-600 rounded-md hover:bg-red-200 transition-colors disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  
                  {/* Visibility Controls */}
                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Visibility Settings</h3>
                    <div className="flex items-center space-x-6">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedIssue.visible}
                          onChange={(e) => handleToggleVisibility(
                            selectedIssue.id,
                            e.target.checked,
                            selectedIssue.isEmpty
                          )}
                          className="mr-2 h-4 w-4 text-glamlink-teal focus:ring-glamlink-teal border-gray-300 rounded"
                        />
                        <span className="text-sm text-gray-600">Visible on magazine page</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedIssue.isEmpty}
                          onChange={(e) => handleToggleVisibility(
                            selectedIssue.id,
                            selectedIssue.visible,
                            e.target.checked
                          )}
                          className="mr-2 h-4 w-4 text-glamlink-teal focus:ring-glamlink-teal border-gray-300 rounded"
                        />
                        <span className="text-sm text-gray-600">Mark as empty (no content)</span>
                      </label>
                    </div>
                  </div>
                  
                  <IssueEditForm
                    issue={selectedIssue}
                    onSave={handleSaveIssue}
                    onCancel={() => setSelectedIssue(null)}
                    isSaving={isSaving}
                  />
                </div>
              </div>
            )}
            
            {/* Preview Panel */}
            {(mode === 'preview' || mode === 'both') && selectedIssue && (
              <div className={`${mode === 'both' ? 'w-3/5' : 'w-full'} overflow-y-auto bg-gray-100`}>
                <IssuePreview
                  issue={selectedIssue}
                  showCoverPreview={true}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}