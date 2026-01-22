document.addEventListener('DOMContentLoaded', () => {
    // Register GSAP plugins
    gsap.registerPlugin(ScrollTrigger);

    // Text Splitting and Animation logic matching user request

    const animateHeroText = () => {
        const title = document.querySelector('.hero-title');
        if (!title) return;

        // Helper to split text into words and chars
        const splitText = (node) => {
            if (node.nodeType === 3) { // Text node
                const text = node.textContent;
                // Avoid messing with empty or pure whitespace text nodes excessively, 
                // but we need to handle mixed content correctly. 
                if (!text.trim()) return;

                const fragment = document.createDocumentFragment();
                const parts = text.split(/(\s+)/);

                parts.forEach(part => {
                    if (!part) return;

                    if (part.match(/^\s+$/)) {
                        // Preserve whitespace
                        fragment.appendChild(document.createTextNode(part));
                    } else {
                        // Wrap word
                        const wordSpan = document.createElement('span');
                        wordSpan.className = 'split-word';
                        wordSpan.style.display = 'inline-block';
                        wordSpan.style.whiteSpace = 'nowrap';

                        part.split('').forEach(char => {
                            const charSpan = document.createElement('span');
                            charSpan.textContent = char;
                            charSpan.className = 'split-char';
                            charSpan.style.display = 'inline-block';
                            wordSpan.appendChild(charSpan);
                        });
                        fragment.appendChild(wordSpan);
                    }
                });
                node.replaceWith(fragment);
            } else if (node.nodeType === 1 && node.tagName !== 'BR') {
                Array.from(node.childNodes).forEach(splitText);
            }
        };

        // Perform split
        Array.from(title.childNodes).forEach(splitText);

        // Animation
        const chars = title.querySelectorAll('.split-char');
        gsap.fromTo(chars,
            {
                opacity: 0,
                y: 40
            },
            {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out',
                stagger: 0.02,
                scrollTrigger: {
                    trigger: title,
                    start: 'top 90%',
                    once: true
                }
            }
        );
    };

    // Ensure fonts are loaded
    document.fonts.ready.then(() => {
        animateHeroText();
    });

    // Entrance animations removed as per user request

    // Video Sync Logic
    const mainVideo = document.querySelector('.main-video');
    const ambientVideo = document.querySelector('.ambient-video');

    if (mainVideo && ambientVideo) {
        const syncVideos = () => {
            if (Math.abs(mainVideo.currentTime - ambientVideo.currentTime) > 0.1) {
                ambientVideo.currentTime = mainVideo.currentTime;
            }
            if (mainVideo.paused && !ambientVideo.paused) ambientVideo.pause();
            if (!mainVideo.paused && ambientVideo.paused) ambientVideo.play();
        };

        // Sync periodically and on events
        mainVideo.addEventListener('play', () => ambientVideo.play());
        mainVideo.addEventListener('pause', () => ambientVideo.pause());
        mainVideo.addEventListener('seeking', () => ambientVideo.currentTime = mainVideo.currentTime);
        mainVideo.addEventListener('seeked', () => ambientVideo.currentTime = mainVideo.currentTime);

        // RAF for tighter loop sync
        const loopSync = () => {
            syncVideos();
            requestAnimationFrame(loopSync);
        };
        requestAnimationFrame(loopSync);
    }
});
