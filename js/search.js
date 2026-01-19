/**
 * Search Functionality
 * Unified search across videos, notes, and transcripts
 */

import { storage } from './storage.js';
import { highlightText } from './utils.js';

/**
 * Perform unified search
 */
export async function search(query) {
    if (!query || query.trim() === '') {
        return [];
    }

    const results = await storage.search(query);
    return results;
}

/**
 * Group search results by match type
 */
export function groupResults(results) {
    const grouped = {
        title: [],
        tags: [],
        note: [],
        transcript: []
    };

    results.forEach(result => {
        if (grouped[result.matchType]) {
            grouped[result.matchType].push(result);
        }
    });

    return grouped;
}

/**
 * Format search results as HTML
 */
export function renderSearchResults(results, query, onResultClick) {
    if (!results || results.length === 0) {
        return '<div class="empty-state"><p class="empty-state-text">No results found</p></div>';
    }

    const grouped = groupResults(results);
    let html = '<div class="search-results">';

    const typeLabels = {
        title: 'Title Matches',
        tags: 'Tag Matches',
        note: 'Note Matches',
        transcript: 'Transcript Matches'
    };

    const typeIcons = {
        title: '📹',
        tags: '🏷️',
        note: '📝',
        transcript: '📄'
    };

    Object.keys(grouped).forEach(type => {
        if (grouped[type].length > 0) {
            html += `<div class="result-group">
        <h3 class="result-group-title">
          <span class="result-icon">${typeIcons[type]}</span>
          ${typeLabels[type]} (${grouped[type].length})
        </h3>
        <div class="result-items">`;

            grouped[type].forEach((result, index) => {
                const highlightedSnippet = highlightText(result.snippet, query);
                const timestampBadge = result.timestamp
                    ? `<span class="timestamp-badge">⏱️ ${result.timestamp}</span>`
                    : '';

                html += `<div class="result-item" data-video-id="${result.videoId}" data-timestamp="${result.timestamp || ''}" data-index="${index}">
          <div class="result-content">
            <div class="result-snippet">${highlightedSnippet}</div>
            ${timestampBadge}
          </div>
          <button class="btn btn-small btn-primary result-action" data-video-id="${result.videoId}" data-timestamp="${result.timestamp || ''}">
            ${result.timestamp ? 'Jump to Time' : 'View Video'}
          </button>
        </div>`;
            });

            html += '</div></div>';
        }
    });

    html += '</div>';
    return html;
}

/**
 * Attach click handlers to search results
 */
export function attachSearchResultHandlers(containerElement, onResultClick) {
    if (!containerElement) return;

    const buttons = containerElement.querySelectorAll('.result-action');

    buttons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const videoId = button.dataset.videoId;
            const timestamp = button.dataset.timestamp;

            if (onResultClick) {
                onResultClick(videoId, timestamp);
            }
        });
    });
}

/**
 * Navigate to video with timestamp
 */
export function navigateToVideo(videoId, timestamp = null) {
    if (timestamp) {
        window.location.href = `video.html?id=${videoId}&t=${timestamp}`;
    } else {
        window.location.href = `video.html?id=${videoId}`;
    }
}

/**
 * Add search result styles
 */
export function addSearchResultStyles() {
    const style = document.createElement('style');
    style.textContent = `
    .search-results {
      margin-top: var(--spacing-md);
    }
    
    .result-group {
      margin-bottom: var(--spacing-lg);
    }
    
    .result-group-title {
      display: flex;
      align-items: center;
      gap: var(--spacing-xs);
      color: var(--text-secondary);
      font-size: 1.125rem;
      margin-bottom: var(--spacing-md);
      padding-bottom: var(--spacing-xs);
      border-bottom: 2px solid var(--border-color);
    }
    
    .result-icon {
      font-size: 1.5rem;
    }
    
    .result-items {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-sm);
    }
    
    .result-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--spacing-md);
      background: var(--bg-glass);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius);
      transition: all var(--transition-base);
    }
    
    .result-item:hover {
      background: var(--bg-glass-hover);
      border-color: var(--primary);
      transform: translateX(4px);
    }
    
    .result-content {
      flex: 1;
      margin-right: var(--spacing-md);
    }
    
    .result-snippet {
      color: var(--text-primary);
      margin-bottom: var(--spacing-xs);
      line-height: 1.5;
    }
    
    .timestamp-badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      background: rgba(139, 92, 246, 0.2);
      border: 1px solid rgba(139, 92, 246, 0.4);
      border-radius: 9999px;
      font-size: 0.75rem;
      color: var(--primary-light);
      font-weight: 600;
    }
    
    .result-action {
      flex-shrink: 0;
    }
  `;

    document.head.appendChild(style);
}
