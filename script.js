document.addEventListener('DOMContentLoaded', () => {
    const storiesContainer = document.querySelector('.stories-container');
    const storyViewer = document.getElementById('story-viewer');
    const storyImage = storyViewer.querySelector('.story-image');
    const storyHeaderAvatar = storyViewer.querySelector('.story-header .user-avatar');
    const storyHeaderUsername = storyViewer.querySelector('.story-header .username');
    const progressBarsContainer = storyViewer.querySelector('.progress-bars');
    const closeBtn = storyViewer.querySelector('.close-btn');
    const navPrev = storyViewer.querySelector('.nav-prev');
    const navNext = storyViewer.querySelector('.nav-next');
    const loader = storyViewer.querySelector('.loader');
    const likeBtn = storyViewer.querySelector('.like-btn'); // <-- ADD THIS LINE


    let storiesData = [];
    let currentUserIndex = 0;
    let currentStoryIndex = 0;
    let storyTimer;

    // Fetch story data from JSON file
    const fetchStories = async () => {
        try {
            const response = await fetch('stories.json');
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            storiesData = await response.json();
            renderStories();
        } catch (error) {
            console.error('Failed to fetch stories:', error);
            storiesContainer.innerHTML = '<p>Could not load stories.</p>';
        }
    };

    // Render the stories tray on the main page
    const renderStories = () => {
        storiesContainer.innerHTML = '';
        storiesData.forEach((user, index) => {
            const storyItem = document.createElement('div');
            storyItem.classList.add('story-item');
            storyItem.dataset.userIdx = index;
            storyItem.innerHTML = `
                <div class="story-avatar">
                    <img src="${user.user_avatar}" alt="${user.username}'s avatar">
                </div>
                <span class="username">${user.username}</span>
            `;
            storyItem.addEventListener('click', () => openStoryViewer(index));
            storiesContainer.appendChild(storyItem);
        });
    };

    // Open the story viewer modal
    const openStoryViewer = (userIndex) => {
        currentUserIndex = userIndex;
        currentStoryIndex = 0;
        storyViewer.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
        playStory();
    };

    // Close the story viewer
    const closeStoryViewer = () => {
        storyViewer.classList.remove('active');
        document.body.style.overflow = '';
        clearTimeout(storyTimer);
        // Reset progress bars
        progressBarsContainer.querySelectorAll('.progress-bar-fill').forEach(fill => {
            fill.style.animation = 'none';
        });
    };

    // Play the current story
    // Inside the playStory() function
const playStory = () => {
    clearTimeout(storyTimer);
    likeBtn.classList.remove('liked'); // <-- ADD THIS LINE to reset the heart

    if (currentUserIndex >= storiesData.length) {
        closeStoryViewer();
        return;
    }
// ... rest of the function continues

        const user = storiesData[currentUserIndex];
        
        if (currentStoryIndex >= user.stories.length) {
            // Move to the next user's stories
            currentUserIndex++;
            currentStoryIndex = 0;
            if (currentUserIndex >= storiesData.length) {
                closeStoryViewer();
                return;
            }
            playStory(); // Start next user's stories
            return;
        }

        updateHeaderAndProgressBars();
        
        loader.classList.add('active');
        storyImage.classList.remove('loaded');
        
        // Preload the image
        const img = new Image();
        img.src = user.stories[currentStoryIndex];
        img.onload = () => {
            loader.classList.remove('active');
            storyImage.src = img.src;
            storyImage.classList.add('loaded');
            startProgressBar();
            storyTimer = setTimeout(nextStory, 5000);
        };
        img.onerror = () => {
            console.error("Failed to load story image:", img.src);
            loader.classList.remove('active');
            nextStory(); // Skip to next story on error
        };
    };

    // Update header and create progress bars
    const updateHeaderAndProgressBars = () => {
        const user = storiesData[currentUserIndex];
        storyHeaderAvatar.src = user.user_avatar;
        storyHeaderUsername.textContent = user.username;
        
        progressBarsContainer.innerHTML = '';
        user.stories.forEach((_, index) => {
            const bar = document.createElement('div');
            bar.classList.add('progress-bar');
            const fill = document.createElement('div');
            fill.classList.add('progress-bar-fill');
            
            if (index < currentStoryIndex) {
                fill.style.width = '100%';
            } else {
                fill.style.width = '0%';
            }
            
            bar.appendChild(fill);
            progressBarsContainer.appendChild(bar);
        });
    };
    
    // Start the current progress bar animation
    const startProgressBar = () => {
        const fills = progressBarsContainer.querySelectorAll('.progress-bar-fill');
        if (fills[currentStoryIndex]) {
            // Force reflow to restart animation
            fills[currentStoryIndex].style.animation = 'none';
            void fills[currentStoryIndex].offsetWidth; 
            fills[currentStoryIndex].style.animation = '';
            fills[currentStoryIndex].classList.add('active');
        }
    };

    // Navigate to the next story
    const nextStory = () => {
        currentStoryIndex++;
        playStory();
    };

    // Navigate to the previous story
    const prevStory = () => {
        if (currentStoryIndex > 0) {
            currentStoryIndex--;
        } else if (currentUserIndex > 0) {
            // Go to the previous user's last story
            currentUserIndex--;
            currentStoryIndex = storiesData[currentUserIndex].stories.length - 1;
        } else {
            // At the very first story, do nothing or close
            return; 
        }
        playStory();
    };




    // Event Listeners
    closeBtn.addEventListener('click', closeStoryViewer);
    navNext.addEventListener('click', nextStory);
    navPrev.addEventListener('click', prevStory);
    
    // At the bottom of app.js, with the other event listeners

// Event Listeners
closeBtn.addEventListener('click', closeStoryViewer);
navNext.addEventListener('click', nextStory);
navPrev.addEventListener('click', prevStory);

// --- ADD THE CODE BELOW ---
const toggleLike = () => {
    likeBtn.classList.toggle('liked');
};

likeBtn.addEventListener('click', toggleLike);
// --- END OF NEW CODE ---
    
// Initialize the app
fetchStories();

    // Initialize the app
    fetchStories();
});