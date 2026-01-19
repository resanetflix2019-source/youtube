/**
 * Storage Management for Video Learning App
 * Handles localStorage with IndexedDB fallback for large data
 */

import { generateId } from './utils.js';

const STORAGE_KEY = 'videoLearningApp';
const VERSION = 2;

/**
 * Video Model:
 * {
 *   id: string,
 *   url: string,
 *   videoId: string (YouTube ID),
 *   title: string,
 *   tags: string[],
 *   notes: Array<{ id, text, timestamp?, createdAt }>,
 *   transcriptSource: "none" | "youtube" | "manual",
 *   transcriptText: string | null,
 *   transcriptLanguage: string | null,
 *   transcriptUpdatedAt: Date | null,
 *   addedAt: Date
 * }
 */

class Storage {
    constructor() {
        this.storageType = 'localStorage';
        this.db = null;
        this.initPromise = this.init();
    }

    async init() {
        try {
            const data = this.getFromLocalStorage();
            // Check if we need migration
            if (data.version < VERSION) {
                await this.migrate(data);
            }
        } catch (error) {
            console.error('Storage init error:', error);
        }
    }

    /**
     * Get data from localStorage
     */
    getFromLocalStorage() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : { version: VERSION, videos: [], flashcards: [] };
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return { version: VERSION, videos: [], flashcards: [] };
        }
    }

    /**
     * Save data to localStorage
     */
    saveToLocalStorage(data) {
        try {
            data.version = VERSION;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
            return true;
        } catch (error) {
            if (error.name === 'QuotaExceededError') {
                console.warn('localStorage quota exceeded, consider IndexedDB');
                // In V2, we'll just alert user. IndexedDB implementation can be added later
                alert('Storage limit reached. Please delete some videos or transcripts.');
            }
            console.error('Error saving to localStorage:', error);
            return false;
        }
    }

    /**
     * Migrate from V1 to V2 schema
     */
    async migrate(data) {
        console.log('Migrating data from version', data.version, 'to', VERSION);

        if (data.version < 2) {
            // Add transcript fields to all videos
            data.videos = (data.videos || []).map(video => ({
                ...video,
                transcriptSource: video.transcriptSource || 'none',
                transcriptText: video.transcriptText || null,
                transcriptLanguage: video.transcriptLanguage || null,
                transcriptUpdatedAt: video.transcriptUpdatedAt || null
            }));

            // Initialize flashcards if not exists
            data.flashcards = data.flashcards || [];
        }

        data.version = VERSION;
        this.saveToLocalStorage(data);
        console.log('Migration complete');
    }

    // ==================== VIDEO OPERATIONS ====================

    /**
     * Get all videos
     */
    async getAllVideos() {
        await this.initPromise;
        const data = this.getFromLocalStorage();
        return data.videos || [];
    }

    /**
     * Get video by ID
     */
    async getVideoById(id) {
        const videos = await this.getAllVideos();
        return videos.find(v => v.id === id);
    }

    /**
     * Add new video
     */
    async addVideo(videoData) {
        await this.initPromise;
        const data = this.getFromLocalStorage();

        const newVideo = {
            id: generateId(),
            videoId: videoData.videoId,
            url: videoData.url,
            title: videoData.title || 'Untitled Video',
            tags: videoData.tags || [],
            notes: [],
            transcriptSource: 'none',
            transcriptText: null,
            transcriptLanguage: null,
            transcriptUpdatedAt: null,
            addedAt: new Date().toISOString()
        };

        data.videos.push(newVideo);
        this.saveToLocalStorage(data);
        return newVideo;
    }

    /**
     * Update video
     */
    async updateVideo(id, updates) {
        await this.initPromise;
        const data = this.getFromLocalStorage();
        const index = data.videos.findIndex(v => v.id === id);

        if (index === -1) return null;

        data.videos[index] = { ...data.videos[index], ...updates };
        this.saveToLocalStorage(data);
        return data.videos[index];
    }

    /**
     * Delete video
     */
    async deleteVideo(id) {
        await this.initPromise;
        const data = this.getFromLocalStorage();
        data.videos = data.videos.filter(v => v.id !== id);
        // Also delete associated flashcards
        data.flashcards = data.flashcards.filter(f => f.videoId !== id);
        this.saveToLocalStorage(data);
        return true;
    }

    /**
     * Update transcript for a video
     */
    async updateTranscript(videoId, transcriptData) {
        return this.updateVideo(videoId, {
            transcriptSource: transcriptData.source,
            transcriptText: transcriptData.text,
            transcriptLanguage: transcriptData.language || 'en',
            transcriptUpdatedAt: new Date().toISOString()
        });
    }

    /**
     * Add note to video
     */
    async addNote(videoId, noteText, timestamp = null) {
        const video = await this.getVideoById(videoId);
        if (!video) return null;

        const newNote = {
            id: generateId(),
            text: noteText,
            timestamp: timestamp,
            createdAt: new Date().toISOString()
        };

        video.notes.push(newNote);
        return this.updateVideo(videoId, { notes: video.notes });
    }

    /**
     * Delete note from video
     */
    async deleteNote(videoId, noteId) {
        const video = await this.getVideoById(videoId);
        if (!video) return null;

        video.notes = video.notes.filter(n => n.id !== noteId);
        return this.updateVideo(videoId, { notes: video.notes });
    }

    // ==================== FLASHCARD OPERATIONS ====================

    /**
     * Get all flashcards
     */
    async getAllFlashcards() {
        await this.initPromise;
        const data = this.getFromLocalStorage();
        return data.flashcards || [];
    }

    /**
     * Get flashcards for a specific video
     */
    async getFlashcardsByVideo(videoId) {
        const flashcards = await this.getAllFlashcards();
        return flashcards.filter(f => f.videoId === videoId);
    }

    /**
     * Add flashcard
     */
    async addFlashcard(flashcardData) {
        await this.initPromise;
        const data = this.getFromLocalStorage();

        const newFlashcard = {
            id: generateId(),
            videoId: flashcardData.videoId,
            timestampSeconds: flashcardData.timestampSeconds || 0,
            sentence: flashcardData.sentence,
            translation: flashcardData.translation || '',
            createdAt: new Date().toISOString(),
            reviewCount: 0
        };

        data.flashcards.push(newFlashcard);
        this.saveToLocalStorage(data);
        return newFlashcard;
    }

    /**
     * Update flashcard
     */
    async updateFlashcard(id, updates) {
        await this.initPromise;
        const data = this.getFromLocalStorage();
        const index = data.flashcards.findIndex(f => f.id === id);

        if (index === -1) return null;

        data.flashcards[index] = { ...data.flashcards[index], ...updates };
        this.saveToLocalStorage(data);
        return data.flashcards[index];
    }

    /**
     * Delete flashcard
     */
    async deleteFlashcard(id) {
        await this.initPromise;
        const data = this.getFromLocalStorage();
        data.flashcards = data.flashcards.filter(f => f.id !== id);
        this.saveToLocalStorage(data);
        return true;
    }

    /**
     * Increment review count
     */
    async incrementReviewCount(id) {
        const flashcard = (await this.getAllFlashcards()).find(f => f.id === id);
        if (!flashcard) return null;

        return this.updateFlashcard(id, {
            reviewCount: (flashcard.reviewCount || 0) + 1,
            lastReviewed: new Date().toISOString()
        });
    }

    // ==================== SEARCH OPERATIONS ====================

    /**
     * Search across all videos
     */
    async search(query) {
        if (!query || query.trim() === '') return [];

        const videos = await this.getAllVideos();
        const searchTerm = query.toLowerCase().trim();
        const results = [];

        videos.forEach(video => {
            // Search in title
            if (video.title.toLowerCase().includes(searchTerm)) {
                results.push({
                    videoId: video.id,
                    matchType: 'title',
                    snippet: video.title,
                    timestamp: null
                });
            }

            // Search in tags
            const matchingTags = video.tags.filter(tag =>
                tag.toLowerCase().includes(searchTerm)
            );
            if (matchingTags.length > 0) {
                results.push({
                    videoId: video.id,
                    matchType: 'tags',
                    snippet: matchingTags.join(', '),
                    timestamp: null
                });
            }

            // Search in notes
            video.notes.forEach(note => {
                if (note.text.toLowerCase().includes(searchTerm)) {
                    results.push({
                        videoId: video.id,
                        matchType: 'note',
                        snippet: note.text,
                        timestamp: note.timestamp
                    });
                }
            });

            // Search in transcript
            if (video.transcriptText) {
                const lines = video.transcriptText.split('\n');
                lines.forEach(line => {
                    if (line.toLowerCase().includes(searchTerm)) {
                        // Extract timestamp if present (format: "12:34 text" or just "text")
                        const timestampMatch = line.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+(.+)$/);
                        results.push({
                            videoId: video.id,
                            matchType: 'transcript',
                            snippet: timestampMatch ? timestampMatch[2] : line,
                            timestamp: timestampMatch ? timestampMatch[1] : null,
                            transcriptLine: line
                        });
                    }
                });
            }
        });

        return results;
    }
}

// Export singleton instance
export const storage = new Storage();
