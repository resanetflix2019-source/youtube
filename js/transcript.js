/**
 * Transcript Management System
 * Handles YouTube captions, manual input, parsing, and display
 */

import { parseTimestamp, formatTimestamp, sanitizeHTML } from './utils.js';
import { storage } from './storage.js';

/**
 * Parse manual transcript input
 * Supports formats:
 * - "12:34 text here"
 * - "1:23:45 text here"
 * - "text here" (no timestamp)
 */
export function parseManualTranscript(text) {
    if (!text) return [];

    const lines = text.split('\n').filter(line => line.trim());
    const parsed = [];

    lines.forEach(line => {
        const trimmed = line.trim();
        // Try to match timestamp at start: "12:34 text" or "1:23:45 text"
        const match = trimmed.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+(.+)$/);

        if (match) {
            parsed.push({
                timestamp: match[1],
                seconds: parseTimestamp(match[1]),
                text: match[2]
            });
        } else {
            // No timestamp, just add as plain text
            parsed.push({
                timestamp: null,
                seconds: null,
                text: trimmed
            });
        }
    });

    return parsed;
}

/**
 * Format parsed transcript for storage
 */
export function formatTranscriptForStorage(parsedLines) {
    return parsedLines.map(line => {
        if (line.timestamp) {
            return `${line.timestamp} ${line.text}`;
        }
        return line.text;
    }).join('\n');
}

/**
 * Render transcript as HTML with clickable timestamps
 */
export function renderTranscript(transcriptText, onTimestampClick) {
    if (!transcriptText) {
        return '<div class="empty-state"><p class="empty-state-text">No transcript available</p></div>';
    }

    const lines = parseManualTranscript(transcriptText);

    if (lines.length === 0) {
        return '<div class="empty-state"><p class="empty-state-text">No transcript content</p></div>';
    }

    const html = lines.map((line, index) => {
        const timestampHTML = line.timestamp
            ? `<span class="transcript-timestamp" data-seconds="${line.seconds}">${line.timestamp}</span>`
            : '';

        const textHTML = `<span class="transcript-text">${sanitizeHTML(line.text)}</span>`;

        return `<div class="transcript-line" data-index="${index}" data-seconds="${line.seconds || 0}">
      ${timestampHTML}
      ${textHTML}
    </div>`;
    }).join('');

    return `<div class="transcript-container" id="transcriptViewer">${html}</div>`;
}

/**
 * Attach click handlers to transcript lines
 */
export function attachTranscriptClickHandlers(containerElement, onTimestampClick) {
    if (!containerElement) return;

    const lines = containerElement.querySelectorAll('.transcript-line');

    lines.forEach(line => {
        line.addEventListener('click', () => {
            const seconds = parseFloat(line.dataset.seconds);
            if (seconds >= 0 && onTimestampClick) {
                onTimestampClick(seconds);
            }
        });
    });
}

/**
 * Try to get YouTube captions (requires YouTube Player API)
 * This is a placeholder - actual implementation depends on iframe API capabilities
 */
export async function getYouTubeCaptions(player) {
    try {
        // Note: YouTube Iframe API has limited caption access
        // This would require the player to have captions enabled
        // For V2, we'll return null and rely on manual input

        // In reality, to get captions, you'd need:
        // 1. YouTube Data API key
        // 2. Make request to: https://www.googleapis.com/youtube/v3/captions
        // This is beyond iframe API and requires server-side implementation

        console.log('YouTube caption fetching requires YouTube Data API (server-side)');
        return null;
    } catch (error) {
        console.error('Error fetching YouTube captions:', error);
        return null;
    }
}

/**
 * Save transcript to video
 */
export async function saveTranscript(videoId, transcriptText, source = 'manual', language = 'en') {
    try {
        await storage.updateTranscript(videoId, {
            source: source,
            text: transcriptText,
            language: language
        });
        return true;
    } catch (error) {
        console.error('Error saving transcript:', error);
        return false;
    }
}

/**
 * Search within transcript
 */
export function searchTranscript(transcriptText, searchTerm) {
    if (!transcriptText || !searchTerm) return [];

    const lines = parseManualTranscript(transcriptText);
    const results = [];
    const lowerSearch = searchTerm.toLowerCase();

    lines.forEach((line, index) => {
        if (line.text.toLowerCase().includes(lowerSearch)) {
            results.push({
                index,
                timestamp: line.timestamp,
                seconds: line.seconds,
                text: line.text
            });
        }
    });

    return results;
}

/**
 * Get transcript excerpt around a specific time
 */
export function getTranscriptExcerpt(transcriptText, targetSeconds, contextLines = 2) {
    if (!transcriptText) return null;

    const lines = parseManualTranscript(transcriptText);

    // Find closest line to target time
    let closestIndex = 0;
    let closestDiff = Infinity;

    lines.forEach((line, index) => {
        if (line.seconds !== null) {
            const diff = Math.abs(line.seconds - targetSeconds);
            if (diff < closestDiff) {
                closestDiff = diff;
                closestIndex = index;
            }
        }
    });

    // Get context lines around the target
    const startIndex = Math.max(0, closestIndex - contextLines);
    const endIndex = Math.min(lines.length - 1, closestIndex + contextLines);

    return {
        lines: lines.slice(startIndex, endIndex + 1),
        targetIndex: closestIndex - startIndex
    };
}

/**
 * Validate transcript format
 */
export function validateTranscript(text) {
    if (!text || text.trim() === '') {
        return { valid: false, error: 'Transcript is empty' };
    }

    const lines = text.split('\n').filter(l => l.trim());

    if (lines.length === 0) {
        return { valid: false, error: 'No valid lines found' };
    }

    return { valid: true, lineCount: lines.length };
}
