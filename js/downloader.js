/**
 * Video/Audio Downloader
 * Interface for downloading YouTube videos and MP3s via third-party services
 */

import { parseYouTubeURL } from './utils.js';

/**
 * Show download modal
 */
export function showDownloadModal(videoUrl) {
    const videoId = parseYouTubeURL(videoUrl);

    if (!videoId) {
        alert('Invalid YouTube URL');
        return;
    }

    const modal = createDownloadModal(videoId, videoUrl);
    document.body.appendChild(modal);
}

/**
 * Create download modal
 */
function createDownloadModal(videoId, videoUrl) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
    <div class="modal download-modal">
      <div class="modal-header">
        <h2 class="modal-title">📥 Download Video/Audio</h2>
        <button class="modal-close">&times;</button>
      </div>
      <div class="modal-body">
        <div class="download-warning">
          <strong>⚠️ Important:</strong> Please comply with YouTube's Terms of Service and copyright laws when downloading content. Downloads are handled by third-party services.
        </div>
        
        <div class="download-section">
          <h3>🎥 Video Download</h3>
          <p class="text-muted mb-sm">Select video quality:</p>
          <div class="quality-options">
            <button class="btn btn-secondary quality-btn" data-quality="1080" data-format="video">
              🎬 1080p (Full HD)
            </button>
            <button class="btn btn-secondary quality-btn" data-quality="720" data-format="video">
              📺 720p (HD)
            </button>
            <button class="btn btn-secondary quality-btn" data-quality="480" data-format="video">
              📹 480p (SD)
            </button>
            <button class="btn btn-secondary quality-btn" data-quality="360" data-format="video">
              📱 360p (Mobile)
            </button>
          </div>
        </div>
        
        <div class="download-section">
          <h3>🎵 Audio Download (MP3)</h3>
          <p class="text-muted mb-sm">Extract audio only:</p>
          <button class="btn btn-secondary quality-btn" data-format="audio">
            🎧 MP3 Audio
          </button>
        </div>
        
        <div class="download-info">
          <p class="text-muted">
            Clicking a button will open a third-party download service in a new tab.
            Available services: Y2Mate, SaveFrom.net, or YTMP3.
          </p>
        </div>
      </div>
    </div>
  `;

    // Close button
    overlay.querySelector('.modal-close').addEventListener('click', () => {
        overlay.remove();
    });

    // Close on overlay click
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.remove();
    });

    // Quality buttons
    overlay.querySelectorAll('.quality-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const format = btn.dataset.format;
            const quality = btn.dataset.quality;

            initiateDownload(videoUrl, format, quality);
            overlay.remove();
        });
    });

    return overlay;
}

/**
 * Initiate download via third-party service
 */
function initiateDownload(videoUrl, format, quality) {
    const encodedUrl = encodeURIComponent(videoUrl);

    let downloadUrl;

    if (format === 'audio') {
        // MP3 converter services
        downloadUrl = `https://ytmp3.nu/youtube-to-mp3/?url=${encodedUrl}`;
        // Alternative: https://yt1s.com/en13
    } else {
        // Video downloader services
        downloadUrl = `https://y2mate.com/en/youtube-to-video/${encodedUrl}`;
        // Alternative: https://savefrom.net/?url=${encodedUrl}
    }

    // Open in new tab
    window.open(downloadUrl, '_blank');

    // Show success notification
    showNotification(`Opening download service for ${format === 'audio' ? 'MP3' : quality + 'p video'}...`);
}

/**
 * Show notification
 */
function showNotification(message, duration = 3000) {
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
 * Add downloader styles
 */
export function addDownloaderStyles() {
    const style = document.createElement('style');
    style.textContent = `
    .download-modal .modal-body {
      max-width: 600px;
    }
    
    .download-warning {
      padding: var(--spacing-md);
      background: rgba(245, 158, 11, 0.1);
      border: 1px solid rgba(245, 158, 11, 0.3);
      border-radius: var(--border-radius);
      margin-bottom: var(--spacing-lg);
      color: var(--warning);
      font-size: 0.875rem;
    }
    
    .download-section {
      margin-bottom: var(--spacing-lg);
      padding-bottom: var(--spacing-lg);
      border-bottom: 1px solid var(--border-color);
    }
    
    .download-section:last-of-type {
      border-bottom: none;
    }
    
    .download-section h3 {
      margin-bottom: var(--spacing-sm);
      color: var(--text-primary);
    }
    
    .quality-options {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: var(--spacing-sm);
    }
    
    .quality-btn {
      padding: 0.75rem;
      font-weight: 600;
      transition: all var(--transition-base);
    }
    
    .quality-btn:hover {
      background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
      color: white;
      border-color: var(--primary);
      transform: translateY(-2px);
    }
    
    .download-info {
      margin-top: var(--spacing-md);
      padding: var(--spacing-md);
      background: var(--bg-glass);
      border-radius: var(--border-radius);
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
  `;

    document.head.appendChild(style);
}
