import { useState } from 'react';
import Editor from '@monaco-editor/react';
import axios from 'axios';
import './App.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

function App() {
  const [oldCode, setOldCode] = useState('');
  const [newCode, setNewCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [diffResult, setDiffResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentChangeIndex, setCurrentChangeIndex] = useState(0);
  const [parsedDiff, setParsedDiff] = useState([]);
  const [oldEditor, setOldEditor] = useState(null);
  const [newEditor, setNewEditor] = useState(null);
  const [mergeMode, setMergeMode] = useState(false);
  const [mergedCode, setMergedCode] = useState('');
  const [currentMergeIndex, setCurrentMergeIndex] = useState(0);
  const [mergeDecisions, setMergeDecisions] = useState({});
  const [mergeDecorations, setMergeDecorations] = useState({ old: [], new: [] });

  const BrandIcon = () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M12 3L4 7v10l8 4 8-4V7l-8-4z" fill="url(#g1)"/>
      <path d="M7 9h10v2H7V9zm0 4h6v2H7v-2z" fill="#fff"/>
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2D9CDB"/>
          <stop offset="1" stopColor="#27AE60"/>
        </linearGradient>
      </defs>
    </svg>
  );

  const SearchIcon = ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/>
    </svg>
  );

  const TrashIcon = ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M3 6h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M8 6V4h8v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M19 6l-1 14H6L5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );

  const ChartIcon = ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M4 20V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M10 20V10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M16 20v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M22 20V4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );

  const SimilarityIcon = ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M12 2a10 10 0 100 20 10 10 0 000-20z" stroke="currentColor" strokeWidth="2"/>
      <path d="M7 12a5 5 0 009.9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );

  const DiffIcon = ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M4 4h7v7H4V4z" stroke="currentColor" strokeWidth="2"/>
      <path d="M13 13h7v7h-7v-7z" stroke="currentColor" strokeWidth="2"/>
      <path d="M8 12v4m0 0l-2-2m2 2l2-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M16 12V8m0 0l2 2m-2-2l-2 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );

  const PythonIcon = ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M12 3c2.5 0 4.5 2 4.5 4.5V10H8.5C6 10 4 12 4 14.5S6 19 8.5 19H11v-2.5H8.5a2 2 0 110-4H16V7.5C16 5 14 3 11.5 3H10V5.5h2z" fill="#3776AB"/>
      <path d="M12 21c-2.5 0-4.5-2-4.5-4.5V14H15.5C18 14 20 12 20 9.5S18 5 15.5 5H13v2.5h2.5a2 2 0 110 4H8V16.5C8 19 10 21 12.5 21H14V18.5h-2z" fill="#FFD43B"/>
    </svg>
  );

  const MergeIcon = ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0z" stroke="currentColor" strokeWidth="2"/>
      <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );

  const CheckIcon = ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );

  const XIcon = ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );

  const handleCompare = async () => {
    if (!oldCode.trim() || !newCode.trim()) {
      setError('Please provide both old and new code to compare');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/compare`, {
        old_code: oldCode,
        new_code: newCode,
        language: language
      });

      setDiffResult(response.data);
      parseDiff(response.data.diff_unified);
      
      // Apply decorations after a short delay to ensure editors are ready
      setTimeout(() => {
        applyInlineDiffDecorations(response.data.diff_unified);
      }, 100);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to compare code. Please check if the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const parseDiff = (diffText) => {
    const lines = diffText.split('\n');
    const parsed = [];
    let currentHunk = null;
    
    lines.forEach((line, index) => {
      if (line.startsWith('@@')) {
        if (currentHunk) parsed.push(currentHunk);
        currentHunk = {
          header: line,
          changes: [],
          startLine: index
        };
      } else if (currentHunk) {
        const change = {
          type: line.startsWith('+') ? 'added' : 
                line.startsWith('-') ? 'removed' : 'context',
          content: line,
          lineNumber: index
        };
        currentHunk.changes.push(change);
      }
    });
    
    if (currentHunk) parsed.push(currentHunk);
    setParsedDiff(parsed);
    setCurrentChangeIndex(0);
  };

  const navigateToChange = (direction) => {
    const changes = parsedDiff.flatMap(hunk => 
      hunk.changes.filter(change => change.type === 'added' || change.type === 'removed')
    );
    
    if (direction === 'next') {
      setCurrentChangeIndex(prev => 
        prev < changes.length - 1 ? prev + 1 : prev
      );
    } else {
      setCurrentChangeIndex(prev => 
        prev > 0 ? prev - 1 : prev
      );
    }
  };

  const applyInlineDiffDecorations = (diffText) => {
    if (!oldEditor || !newEditor) {
      console.log('Editors not ready:', { oldEditor: !!oldEditor, newEditor: !!newEditor });
      return;
    }

    console.log('Applying diff decorations:', diffText);
    const lines = diffText.split('\n');
    const oldDecorations = [];
    const newDecorations = [];
    let oldLineNumber = 1;
    let newLineNumber = 1;

    // Clear existing decorations first
    oldEditor.deltaDecorations([], []);
    newEditor.deltaDecorations([], []);

    lines.forEach((line, index) => {
      if (line.startsWith('@@')) {
        // Parse hunk header to get line numbers: @@ -old_start,old_count +new_start,new_count @@
        const match = line.match(/@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/);
        if (match) {
          oldLineNumber = parseInt(match[1]);
          newLineNumber = parseInt(match[3]);
          console.log(`Hunk header: old=${oldLineNumber}, new=${newLineNumber}`);
        }
      } else if (line.startsWith('-')) {
        // Removed line - highlight in red in old editor
        console.log(`Removed line ${oldLineNumber}: ${line}`);
        oldDecorations.push({
          range: {
            startLineNumber: oldLineNumber,
            startColumn: 1,
            endLineNumber: oldLineNumber,
            endColumn: 1
          },
          options: {
            isWholeLine: true,
            className: 'removed-line',
            glyphMarginClassName: 'removed-gutter'
          }
        });
        oldLineNumber++;
      } else if (line.startsWith('+')) {
        // Added line - highlight in green in new editor
        console.log(`Added line ${newLineNumber}: ${line}`);
        newDecorations.push({
          range: {
            startLineNumber: newLineNumber,
            startColumn: 1,
            endLineNumber: newLineNumber,
            endColumn: 1
          },
          options: {
            isWholeLine: true,
            className: 'added-line',
            glyphMarginClassName: 'added-gutter'
          }
        });
        newLineNumber++;
      } else if (line.startsWith(' ')) {
        // Context line - increment both
        oldLineNumber++;
        newLineNumber++;
      }
    });

    console.log(`Applying ${oldDecorations.length} old decorations and ${newDecorations.length} new decorations`);
    
    // Apply decorations
    oldEditor.deltaDecorations([], oldDecorations);
    newEditor.deltaDecorations([], newDecorations);
  };

  const handleClear = () => {
    setOldCode('');
    setNewCode('');
    setDiffResult(null);
    setError(null);
    setParsedDiff([]);
    setCurrentChangeIndex(0);
    setMergeMode(false);
    setMergedCode('');
    setCurrentMergeIndex(0);
    setMergeDecisions({});
    
    // Clear decorations
    if (oldEditor) oldEditor.deltaDecorations([], []);
    if (newEditor) newEditor.deltaDecorations([], []);
  };

  const toggleMergeMode = () => {
    if (!diffResult) return;
    
    setMergeMode(!mergeMode);
    if (!mergeMode) {
      // Initialize merge with original code
      setMergedCode(oldCode);
      setCurrentMergeIndex(0);
      setMergeDecisions({});
      applyMergeDecorations();
    } else {
      // Clear merge decorations when exiting merge mode
      clearMergeDecorations();
    }
  };

  const getChanges = () => {
    return parsedDiff.flatMap(hunk => 
      hunk.changes.filter(change => change.type === 'added' || change.type === 'removed')
    );
  };

  const navigateMergeChange = (direction) => {
    const changes = getChanges();
    if (direction === 'next') {
      setCurrentMergeIndex(prev => 
        prev < changes.length - 1 ? prev + 1 : prev
      );
    } else {
      setCurrentMergeIndex(prev => 
        prev > 0 ? prev - 1 : prev
      );
    }
  };

  const acceptChange = (changeIndex) => {
    const changes = getChanges();
    const change = changes[changeIndex];
    if (!change) return;

    const newDecisions = { ...mergeDecisions };
    newDecisions[changeIndex] = 'accept';
    setMergeDecisions(newDecisions);

    // Apply the change to merged code
    if (change.type === 'added') {
      // Add the new line to merged code
      const lines = mergedCode.split('\n');
      const newLine = change.content.substring(1); // Remove the '+' prefix
      lines.splice(change.lineNumber - 1, 0, newLine);
      setMergedCode(lines.join('\n'));
    } else if (change.type === 'removed') {
      // Remove the line from merged code
      const lines = mergedCode.split('\n');
      lines.splice(change.lineNumber - 1, 1);
      setMergedCode(lines.join('\n'));
    }
  };

  const rejectChange = (changeIndex) => {
    const newDecisions = { ...mergeDecisions };
    newDecisions[changeIndex] = 'reject';
    setMergeDecisions(newDecisions);
  };

  const applyMergeDecorations = () => {
    if (!oldEditor || !newEditor || !diffResult) return;

    const lines = diffResult.diff_unified.split('\n');
    const oldDecorations = [];
    const newDecorations = [];
    let oldLineNumber = 1;
    let newLineNumber = 1;
    let changeIndex = 0;

    // Clear existing decorations first
    oldEditor.deltaDecorations([], []);
    newEditor.deltaDecorations([], []);

    lines.forEach(line => {
      if (line.startsWith('@@')) {
        const match = line.match(/@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/);
        if (match) {
          oldLineNumber = parseInt(match[1]);
          newLineNumber = parseInt(match[3]);
        }
      } else if (line.startsWith('-')) {
        // Removed line - highlight in red in old editor with merge controls
        oldDecorations.push({
          range: {
            startLineNumber: oldLineNumber,
            startColumn: 1,
            endLineNumber: oldLineNumber,
            endColumn: 1
          },
          options: {
            isWholeLine: true,
            className: 'merge-removed-line',
            glyphMarginClassName: 'merge-removed-gutter',
            hoverMessage: { value: 'Click to accept/reject this removal' }
          }
        });
        oldLineNumber++;
        changeIndex++;
      } else if (line.startsWith('+')) {
        // Added line - highlight in green in new editor with merge controls
        newDecorations.push({
          range: {
            startLineNumber: newLineNumber,
            startColumn: 1,
            endLineNumber: newLineNumber,
            endColumn: 1
          },
          options: {
            isWholeLine: true,
            className: 'merge-added-line',
            glyphMarginClassName: 'merge-added-gutter',
            hoverMessage: { value: 'Click to accept/reject this addition' }
          }
        });
        newLineNumber++;
        changeIndex++;
      } else if (line.startsWith(' ')) {
        oldLineNumber++;
        newLineNumber++;
      }
    });

    // Apply decorations
    oldEditor.deltaDecorations([], oldDecorations);
    newEditor.deltaDecorations([], newDecorations);
    
    setMergeDecorations({ old: oldDecorations, new: newDecorations });
  };

  const clearMergeDecorations = () => {
    if (oldEditor) oldEditor.deltaDecorations([], []);
    if (newEditor) newEditor.deltaDecorations([], []);
    setMergeDecorations({ old: [], new: [] });
  };

  const handleLineClick = (editor, lineNumber, changeType) => {
    if (!mergeMode) return;
    
    // Find the change index for this line
    const changes = getChanges();
    const changeIndex = changes.findIndex(change => 
      (changeType === 'removed' && change.type === 'removed') ||
      (changeType === 'added' && change.type === 'added')
    );
    
    if (changeIndex !== -1) {
      const decision = mergeDecisions[changeIndex];
      if (!decision) {
        // Show accept/reject options
        showMergeOptions(changeIndex, lineNumber, changeType);
      }
    }
  };

  const showMergeOptions = (changeIndex, lineNumber, changeType) => {
    // Create a simple modal or use browser confirm for now
    const change = getChanges()[changeIndex];
    const action = changeType === 'added' ? 'add' : 'remove';
    const accept = window.confirm(
      `${action === 'add' ? 'Accept' : 'Reject'} this ${action}?\n\n${change.content.substring(1)}`
    );
    
    if (accept) {
      acceptChange(changeIndex);
    } else {
      rejectChange(changeIndex);
    }
  };

  const languages = [
    { value: 'javascript', label: 'JavaScript' },
    { value: 'python', label: 'Python' },
    { value: 'typescript', label: 'TypeScript' },
    { value: 'java', label: 'Java' },
    { value: 'cpp', label: 'C++' },
    { value: 'csharp', label: 'C#' },
    { value: 'go', label: 'Go' },
    { value: 'rust', label: 'Rust' },
    { value: 'php', label: 'PHP' },
    { value: 'ruby', label: 'Ruby' }
  ];

  return (
    <div className="app">
      <header className="app-header">
        <div className="container">
          <h1 className="app-title">
            <span className="title-icon"><BrandIcon /></span>
            Diff Checker
          </h1>
          <p className="app-subtitle">Compare code changes with detailed analysis</p>
        </div>
      </header>

      <main className="container">
        {/* Controls */}
        <div className="card">
          <div className="controls">
            <div className="language-selector">
              <label htmlFor="language">Language:</label>
              <select
                id="language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="language-select"
              >
                {languages.map(lang => (
                  <option key={lang.value} value={lang.value}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="action-buttons">
              <button
                onClick={handleCompare}
                disabled={loading}
                className="btn btn-primary btn-gradient"
              >
                {loading ? <div className="spinner"></div> : <SearchIcon />}
                {loading ? 'Comparing...' : 'Compare'}
              </button>
              {diffResult && (
                <button
                  onClick={toggleMergeMode}
                  className={`btn ${mergeMode ? 'btn-secondary' : 'btn-outline'}`}
                >
                  <MergeIcon />
                  {mergeMode ? 'Exit Merge' : 'Merge Changes'}
                </button>
              )}
              <button
                onClick={handleClear}
                className="btn btn-outline"
              >
                <TrashIcon />
                Clear
              </button>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="card error-card">
            <div className="error-message">
              <span className="error-icon" aria-hidden="true">!</span>
              {error}
            </div>
          </div>
        )}

        {/* Code Editors */}
        <div className="editors-container">
          <div className="editor-section">
            <div className="card">
              <h3 className="editor-title">Original Code</h3>
              <div className="editor-wrapper">
                <Editor
                  height="45vh"
                  language={language}
                  value={oldCode}
                  onChange={(value) => setOldCode(value || '')}
                  onMount={(editor) => {
                    setOldEditor(editor);
                    editor.onMouseDown((e) => {
                      if (mergeMode && e.target.type === 2) { // Line number click
                        handleLineClick(editor, e.target.lineNumber, 'removed');
                      }
                    });
                  }}
                  theme="vs-light"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: 'on',
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    wordWrap: 'on',
                    glyphMargin: true
                  }}
                />
              </div>
            </div>
          </div>

          <div className="editor-section">
            <div className="card">
              <h3 className="editor-title">Modified Code</h3>
              <div className="editor-wrapper">
                <Editor
                  height="45vh"
                  language={language}
                  value={newCode}
                  onChange={(value) => setNewCode(value || '')}
                  onMount={(editor) => {
                    setNewEditor(editor);
                    editor.onMouseDown((e) => {
                      if (mergeMode && e.target.type === 2) { // Line number click
                        handleLineClick(editor, e.target.lineNumber, 'added');
                      }
                    });
                  }}
                  theme="vs-light"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: 'on',
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    wordWrap: 'on',
                    glyphMargin: true
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Diff Editor */}
        {diffResult && (
          <div className="diff-editor-section">
            <div className="card">
              <div className="diff-header">
                <h3 className="editor-title">
                  <DiffIcon />
                  Diff View
                </h3>
                {parsedDiff.length > 0 && (
                  <div className="diff-navigation">
                    <button 
                      onClick={() => navigateToChange('prev')}
                      disabled={currentChangeIndex === 0}
                      className="btn btn-outline btn-sm"
                    >
                      ← Previous
                    </button>
                    <span className="change-counter">
                      {currentChangeIndex + 1} of {parsedDiff.flatMap(h => h.changes.filter(c => c.type === 'added' || c.type === 'removed')).length}
                    </span>
                    <button 
                      onClick={() => navigateToChange('next')}
                      disabled={currentChangeIndex >= parsedDiff.flatMap(h => h.changes.filter(c => c.type === 'added' || c.type === 'removed')).length - 1}
                      className="btn btn-outline btn-sm"
                    >
                      Next →
                    </button>
                  </div>
                )}
              </div>
              <div className="diff-editor-wrapper">
                <div className="diff-content">
                  {parsedDiff.map((hunk, hunkIndex) => (
                    <div key={hunkIndex} className="diff-hunk">
                      <div className="diff-hunk-header">{hunk.header}</div>
                      {hunk.changes.map((change, changeIndex) => (
                        <div 
                          key={changeIndex}
                          className={`diff-line ${change.type} ${change.type === 'added' || change.type === 'removed' ? 'clickable' : ''}`}
                          onClick={() => {
                            if (change.type === 'added' || change.type === 'removed') {
                              const allChanges = parsedDiff.flatMap(h => h.changes.filter(c => c.type === 'added' || c.type === 'removed'));
                              const targetIndex = allChanges.findIndex(c => c.lineNumber === change.lineNumber);
                              if (targetIndex !== -1) setCurrentChangeIndex(targetIndex);
                            }
                          }}
                        >
                          <span className="diff-line-prefix">
                            {change.type === 'added' ? '+' : change.type === 'removed' ? '-' : ' '}
                          </span>
                          <span className="diff-line-content">{change.content}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Merge Mode Indicator */}
        {mergeMode && diffResult && (
          <div className="merge-indicator">
            <div className="card">
              <div className="merge-header">
                <h3 className="editor-title">
                  <MergeIcon />
                  Merge Mode - Click highlighted lines to accept/reject changes
                </h3>
                <div className="merge-stats">
                  <span className="merge-stat">
                    <span className="stat-label">Changes:</span>
                    <span className="stat-value">{getChanges().length}</span>
                  </span>
                  <span className="merge-stat">
                    <span className="stat-label">Decided:</span>
                    <span className="stat-value">{Object.keys(mergeDecisions).length}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {diffResult && (
          <div className="results-section">
            {/* Statistics */}
            <div className="card">
              <h3 className="section-title"><ChartIcon /> Change Summary</h3>
              <div className="stats-grid">
                <div className="stat-item added">
                  <div className="stat-number">{diffResult.added_lines}</div>
                  <div className="stat-label">Added Lines</div>
                </div>
                <div className="stat-item removed">
                  <div className="stat-number">{diffResult.removed_lines}</div>
                  <div className="stat-label">Removed Lines</div>
                </div>
                <div className="stat-item changed">
                  <div className="stat-number">{diffResult.changed_lines}</div>
                  <div className="stat-label">Changed Lines</div>
                </div>
                <div className="stat-item novelty">
                  <div className="stat-number">{(diffResult.novelty * 100).toFixed(1)}%</div>
                  <div className="stat-label">Novelty Score</div>
                </div>
              </div>
            </div>

            {/* Similarity Metrics */}
            <div className="card">
              <h3 className="section-title"><SimilarityIcon /> Similarity Analysis</h3>
              <div className="similarity-grid">
                <div className="similarity-item">
                  <div className="similarity-label">Sequence Match</div>
                  <div className="similarity-bar">
                    <div 
                      className="similarity-fill"
                      style={{ width: `${diffResult.similarity.sequence_matcher_pct}%` }}
                    ></div>
                  </div>
                  <div className="similarity-value">{diffResult.similarity.sequence_matcher_pct}%</div>
                </div>
                <div className="similarity-item">
                  <div className="similarity-label">Token Jaccard</div>
                  <div className="similarity-bar">
                    <div 
                      className="similarity-fill"
                      style={{ width: `${diffResult.similarity.token_jaccard_pct}%` }}
                    ></div>
                  </div>
                  <div className="similarity-value">{diffResult.similarity.token_jaccard_pct}%</div>
                </div>
                <div className="similarity-item">
                  <div className="similarity-label">Token Cosine</div>
                  <div className="similarity-bar">
                    <div 
                      className="similarity-fill"
                      style={{ width: `${diffResult.similarity.token_cosine_pct}%` }}
                    ></div>
                  </div>
                  <div className="similarity-value">{diffResult.similarity.token_cosine_pct}%</div>
                </div>
              </div>
            </div>

            {/* Unified Diff */}
            <div className="card">
              <h3 className="section-title"><DiffIcon /> Unified Diff</h3>
              <div className="diff-container">
                <pre className="diff-content">{diffResult.diff_unified}</pre>
              </div>
            </div>

            {/* Python Analysis (if available) */}
            {diffResult.python_analysis && (
              <div className="card">
                <h3 className="section-title"><PythonIcon /> Python Analysis</h3>
                <div className="python-analysis">
                  <pre>{JSON.stringify(diffResult.python_analysis, null, 2)}</pre>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="app-footer">
        <div className="container">
          <p className="text-muted">
            Built with React, Monaco Editor, and FastAPI
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
