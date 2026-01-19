/**
 * Flashcard Management System
 * CRUD operations and review interface for flashcards
 */

import { storage } from './storage.js';
import { formatTimestamp, formatDate } from './utils.js';

/**
 * Get all flashcards for a video
 */
export async function getFlashcards(videoId) {
    return await storage.getFlashcardsByVideo(videoId);
}

/**
 * Render flashcards as HTML
 */
export async function renderFlashcards(videoId, onJumpToTime, onDelete, onEdit) {
    const flashcards = await getFlashcards(videoId);

    if (flashcards.length === 0) {
        return `
      <div class="empty-state">
        <div class="empty-state-icon">📚</div>
        <p class="empty-state-text">No flashcards yet</p>
        <p class="text-muted">Select text in the transcript and press 'S' to create flashcards</p>
      </div>
    `;
    }

    let html = '<div class="flashcard-list">';

    flashcards.forEach((card, index) => {
        html += `
      <div class="flashcard-item" data-id="${card.id}" style="--index: ${index}">
        <div class="flashcard-header">
          <span class="flashcard-timestamp" data-seconds="${card.timestampSeconds}">
            ⏱️ ${formatTimestamp(card.timestampSeconds)}
          </span>
          <span class="flashcard-meta">
            Reviews: ${card.reviewCount || 0}
          </span>
        </div>
        <div class="flashcard-content">
          <div class="flashcard-sentence">${card.sentence}</div>
          ${card.translation ? `<div class="flashcard-translation">${card.translation}</div>` : ''}
        </div>
        <div class="flashcard-actions">
          <button class="btn btn-small btn-secondary flashcard-jump" data-seconds="${card.timestampSeconds}">
            🎥 Jump to Video
          </button>
          <button class="btn btn-small btn-secondary flashcard-edit" data-id="${card.id}">
            ✏️ Edit
          </button>
          <button class="btn btn-small btn-danger flashcard-delete" data-id="${card.id}">
            🗑️ Delete
          </button>
        </div>
      </div>
    `;
    });

    html += '</div>';

    return html;
}

/**
 * Attach flashcard event handlers
 */
export function attachFlashcardHandlers(container, onJumpToTime, onDelete, onEdit) {
    if (!container) return;

    // Jump to time buttons
    container.querySelectorAll('.flashcard-jump').forEach(btn => {
        btn.addEventListener('click', () => {
            const seconds = parseFloat(btn.dataset.seconds);
            if (onJumpToTime) onJumpToTime(seconds);
        });
    });

    // Delete buttons
    container.querySelectorAll('.flashcard-delete').forEach(btn => {
        btn.addEventListener('click', async () => {
            const id = btn.dataset.id;
            if (confirm('Delete this flashcard?')) {
                await storage.deleteFlashcard(id);
                if (onDelete) onDelete(id);
            }
        });
    });

    // Edit buttons
    container.querySelectorAll('.flashcard-edit').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            if (onEdit) onEdit(id);
        });
    });
}

/**
 * Show edit flashcard modal
 */
export async function showEditModal(flashcardId, onSave) {
    const flashcards = await storage.getAllFlashcards();
    const card = flashcards.find(c => c.id === flashcardId);

    if (!card) return;

    const modal = createModal('Edit Flashcard', `
    <div class="form-group">
      <label class="label">Sentence</label>
      <textarea class="textarea" id="editSentence" rows="3">${card.sentence}</textarea>
    </div>
    <div class="form-group">
      <label class="label">Translation (optional)</label>
      <textarea class="textarea" id="editTranslation" rows="3">${card.translation || ''}</textarea>
    </div>
    <div class="flex gap-sm">
      <button class="btn btn-primary" id="saveFlashcard">💾 Save</button>
      <button class="btn btn-secondary" id="cancelEdit">Cancel</button>
    </div>
  `);

    document.body.appendChild(modal);

    // Event handlers
    document.getElementById('saveFlashcard').addEventListener('click', async () => {
        const sentence = document.getElementById('editSentence').value.trim();
        const translation = document.getElementById('editTranslation').value.trim();

        if (sentence) {
            await storage.updateFlashcard(flashcardId, {
                sentence,
                translation: translation || ''
            });

            modal.remove();
            if (onSave) onSave();
        }
    });

    document.getElementById('cancelEdit').addEventListener('click', () => {
        modal.remove();
    });

    // Close on overlay click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
}

/**
 * Create modal element
 */
function createModal(title, content) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">${title}</h2>
        <button class="modal-close">&times;</button>
      </div>
      <div class="modal-body">
        ${content}
      </div>
    </div>
  `;

    overlay.querySelector('.modal-close').addEventListener('click', () => {
        overlay.remove();
    });

    return overlay;
}

/**
 * Add flashcard styles
 */
export function addFlashcardStyles() {
    const style = document.createElement('style');
    style.textContent = `
    .flashcard-list {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-md);
    }
    
    .flashcard-item {
      background: var(--bg-glass);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius);
      padding: var(--spacing-md);
      transition: all var(--transition-base);
      animation: fadeInUp 0.4s ease both;
      animation-delay: calc(0.05s * var(--index, 0));
    }
    
    .flashcard-item:hover {
      background: var(--bg-glass-hover);
      border-color: var(--primary);
      transform: translateY(-2px);
    }
    
    .flashcard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--spacing-sm);
      padding-bottom: var(--spacing-xs);
      border-bottom: 1px solid var(--border-color);
    }
    
    .flashcard-timestamp {
      color: var(--primary-light);
      font-weight: 600;
      font-size: 0.875rem;
      cursor: pointer;
    }
    
    .flashcard-timestamp:hover {
      color: var(--primary);
      text-decoration: underline;
    }
    
    .flashcard-meta {
      color: var(--text-muted);
      font-size: 0.75rem;
    }
    
    .flashcard-content {
      margin-bottom: var(--spacing-md);
    }
    
    .flashcard-sentence {
      color: var(--text-primary);
      font-size: 1rem;
      line-height: 1.6;
      margin-bottom: var(--spacing-xs);
    }
    
    .flashcard-translation {
      color: var(--text-secondary);
      font-size: 0.875rem;
      font-style: italic;
      padding-left: var(--spacing-md);
      border-left: 3px solid var(--primary);
    }
    
    .flashcard-actions {
      display: flex;
      gap: var(--spacing-xs);
      flex-wrap: wrap;
    }
    
    .modal-body {
      margin-top: var(--spacing-md);
    }
  `;

    document.head.appendChild(style);
}
