/**
 * Study Mode Features
 * Language learning with text selection, flashcards, and keyboard shortcuts
 */

import { storage } from './storage.js';
import { getCurrentTime } from './youtube-api.js';

let studyModeActive = false;
let currentVideoId = null;
let currentPlayer = null;
let selectedText = '';

/**
 * Initialize study mode
 */
export function initStudyMode(videoId, player) {
    currentVideoId = videoId;
    currentPlayer = player;

    // Add keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);

    return true;
}

/**
 * Toggle study mode
 */
export function toggleStudyMode(isActive) {
    studyModeActive = isActive;

    const container = document.getElementById('transcriptViewer');
    if (container) {
        if (isActive) {
            container.classList.add('study-mode-active');
            enableTextSelection(container);
        } else {
            container.classList.remove('study-mode-active');
            disableTextSelection(container);
        }
    }

    updateStudyModeUI(isActive);
}

/**
 * Enable text selection in transcript
 */
function enableTextSelection(container) {
    container.style.userSelect = 'text';
    container.addEventListener('mouseup', handleTextSelection);
}

/**
 * Disable text selection
 */
function disableTextSelection(container) {
    container.style.userSelect = 'none';
    container.removeEventListener('mouseup', handleTextSelection);
}

/**
 * Handle text selection
 */
function handleTextSelection(e) {
    const selection = window.getSelection();
    selectedText = selection.toString().trim();

    if (selectedText) {
        showSelectionMenu(e);
    } else {
        hideSelectionMenu();
    }
}

/**
 * Show selection menu with actions
 */
function showSelectionMenu(e) {
    hideSelectionMenu(); // Remove existing menu

    const menu = document.createElement('div');
    menu.id = 'selectionMenu';
    menu.className = 'selection-menu';
    menu.style.position = 'absolute';
    menu.style.left = `${e.pageX}px`;
    menu.style.top = `${e.pageY - 50}px`;

    menu.innerHTML = `
    <button class="btn btn-small btn-primary" id="saveFlashcard">
      💾 Save as Flashcard (S)
    </button>
    <button class="btn btn-small btn-secondary" id="addToNote">
      📝 Add to Notes (N)
    </button>
  `;

    document.body.appendChild(menu);

    // Add event listeners
    document.getElementById('saveFlashcard').addEventListener('click', () => {
        saveAsFlashcard(selectedText);
        hideSelectionMenu();
    });

    document.getElementById('addToNote').addEventListener('click', () => {
        addToNotes(selectedText);
        hideSelectionMenu();
    });

    // Close menu on outside click
    setTimeout(() => {
        document.addEventListener('click', hideSelectionMenu, { once: true });
    }, 100);
}

/**
 * Hide selection menu
 */
function hideSelectionMenu() {
    const menu = document.getElementById('selectionMenu');
    if (menu) {
        menu.remove();
    }
}

/**
 * Save selected text as flashcard
 */
async function saveAsFlashcard(text) {
    if (!text || !currentVideoId) return;

    const currentTime = currentPlayer ? getCurrentTime(currentPlayer) : 0;

    try {
        await storage.addFlashcard({
            videoId: currentVideoId,
            timestampSeconds: currentTime,
            sentence: text,
            translation: '' // User can add later
        });

        showNotification('✅ Flashcard saved!');

        // Refresh flashcard list if visible
        const event = new CustomEvent('flashcardAdded');
        document.dispatchEvent(event);
    } catch (error) {
        console.error('Error saving flashcard:', error);
        showNotification('❌ Error saving flashcard');
    }
}

/**
 * Add selected text to notes
 */
async function addToNotes(text) {
    if (!text || !currentVideoId) return;

    const currentTime = currentPlayer ? getCurrentTime(currentPlayer) : null;

    try {
        await storage.addNote(currentVideoId, text, currentTime);

        showNotification('✅ Added to notes!');

        // Refresh notes list if visible
        const event = new CustomEvent('noteAdded');
        document.dispatchEvent(event);
    } catch (error) {
        console.error('Error adding note:', error);
        showNotification('❌ Error adding note');
    }
}

/**
 * Handle keyboard shortcuts
 */
function handleKeyboardShortcuts(e) {
    if (!studyModeActive) return;

    // Only trigger if not in input/textarea
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
    }

    if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (selectedText) {
            saveAsFlashcard(selectedText);
            window.getSelection().removeAllRanges();
        }
    } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        if (selectedText) {
            addToNotes(selectedText);
            window.getSelection().removeAllRanges();
        }
    }
}

/**
 * Update study mode UI
 */
function updateStudyModeUI(isActive) {
    const toggle = document.getElementById('studyModeToggle');
    if (toggle) {
        if (isActive) {
            toggle.classList.add('active');
            toggle.textContent = '📚 Study Mode: ON';
        } else {
            toggle.classList.remove('active');
            toggle.textContent = '📚 Study Mode: OFF';
        }
    }

    const hint = document.getElementById('studyModeHint');
    if (hint) {
        hint.style.display = isActive ? 'block' : 'none';
    }
}

/**
 * Show notification
 */
function showNotification(message, duration = 2000) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 1rem 1.5rem;
    background: var(--bg-glass);
    backdrop-filter: blur(10px);
    border: 1px solid var(--border-color);
    border-radius: var(--border-radius);
    color: var(--text-primary);
    font-weight: 600;
    box-shadow: var(--shadow-lg);
    z-index: 10000;
    animation: slideInRight 0.3s ease;
  `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, duration);
}

/**
 * Cleanup study mode
 */
export function cleanupStudyMode() {
    document.removeEventListener('keydown', handleKeyboardShortcuts);
    hideSelectionMenu();
    studyModeActive = false;
    currentVideoId = null;
    currentPlayer = null;
}

/**
 * Add study mode styles
 */
export function addStudyModeStyles() {
    const style = document.createElement('style');
    style.textContent = `
    .study-mode-active {
      cursor: text !important;
    }
    
    .study-mode-active .transcript-line {
      cursor: text !important;
    }
    
    .selection-menu {
      display: flex;
      gap: var(--spacing-xs);
      padding: var(--spacing-xs);
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius);
      box-shadow: var(--shadow-lg);
      z-index: 1000;
    }
    
    @keyframes slideInRight {
      from {
        opacity: 0;
        transform: translateX(100px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }
    
    @keyframes slideOutRight {
      from {
        opacity: 1;
        transform: translateX(0);
      }
      to {
        opacity: 0;
        transform: translateX(100px);
      }
    }
    
    #studyModeToggle.active {
      background: linear-gradient(135deg, var(--accent) 0%, #059669 100%);
    }
    
    .study-mode-hint {
      padding: var(--spacing-md);
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.3);
      border-radius: var(--border-radius);
      margin-top: var(--spacing-md);
      color: var(--text-secondary);
      font-size: 0.875rem;
    }
    
    .study-mode-hint strong {
      color: var(--accent);
    }
  `;

    document.head.appendChild(style);
}
