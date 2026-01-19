/**
 * YouTube Player API Integration
 * Handles player initialization, controls, and events
 */

let YT;
let players = {};

/**
 * Load YouTube Iframe API
 */
export function loadYouTubeAPI() {
    return new Promise((resolve, reject) => {
        // Check if already loaded
        if (window.YT && window.YT.Player) {
            YT = window.YT;
            resolve(YT);
            return;
        }

        // Load API script
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';

        // API ready callback
        window.onYouTubeIframeAPIReady = () => {
            YT = window.YT;
            resolve(YT);
        };

        tag.onerror = () => reject(new Error('Failed to load YouTube API'));

        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    });
}

/**
 * Create YouTube player
 */
export async function createPlayer(containerId, videoId, options = {}) {
    if (!YT) {
        await loadYouTubeAPI();
    }

    return new Promise((resolve, reject) => {
        const player = new YT.Player(containerId, {
            height: options.height || '390',
            width: options.width || '640',
            videoId: videoId,
            playerVars: {
                autoplay: options.autoplay ? 1 : 0,
                controls: 1,
                modestbranding: 1,
                rel: 0,
                ...options.playerVars
            },
            events: {
                onReady: (event) => {
                    players[containerId] = player;
                    if (options.onReady) options.onReady(event);
                    resolve(player);
                },
                onStateChange: options.onStateChange || null,
                onError: (event) => {
                    console.error('YouTube player error:', event);
                    if (options.onError) options.onError(event);
                    reject(event);
                }
            }
        });
    });
}

/**
 * Get player instance
 */
export function getPlayer(containerId) {
    return players[containerId];
}

/**
 * Seek to specific time in seconds
 */
export function seekTo(player, seconds) {
    if (player && player.seekTo) {
        player.seekTo(seconds, true);
        player.playVideo();
    }
}

/**
 * Play video
 */
export function playVideo(player) {
    if (player && player.playVideo) {
        player.playVideo();
    }
}

/**
 * Pause video
 */
export function pauseVideo(player) {
    if (player && player.pauseVideo) {
        player.pauseVideo();
    }
}

/**
 * Get current time
 */
export function getCurrentTime(player) {
    if (player && player.getCurrentTime) {
        return player.getCurrentTime();
    }
    return 0;
}

/**
 * Get duration
 */
export function getDuration(player) {
    if (player && player.getDuration) {
        return player.getDuration();
    }
    return 0;
}

/**
 * Get player state
 */
export function getPlayerState(player) {
    if (player && player.getPlayerState) {
        return player.getPlayerState();
    }
    return -1;
}

/**
 * Player states
 */
export const PlayerState = {
    UNSTARTED: -1,
    ENDED: 0,
    PLAYING: 1,
    PAUSED: 2,
    BUFFERING: 3,
    CUED: 5
};

/**
 * Destroy player
 */
export function destroyPlayer(containerId) {
    const player = players[containerId];
    if (player && player.destroy) {
        player.destroy();
        delete players[containerId];
    }
}

/**
 * Load new video
 */
export function loadVideo(player, videoId, autoplay = false) {
    if (player) {
        if (autoplay) {
            player.loadVideoById(videoId);
        } else {
            player.cueVideoById(videoId);
        }
    }
}
