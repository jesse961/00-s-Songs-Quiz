class QuoteGenerator {
    constructor() {
        this.songs = [];
        this.currentFilters = {
            genre: 'all',
            year: 'all'
        };
        this.quotesGenerated = 0;
        this.currentQuoteIndex = -1;
        
        // Quiz mode properties
        this.isQuizMode = false;
        this.currentQuizSong = null;
        this.quizScore = 0;
        this.quizStreak = 0;
        this.bestStreak = parseInt(localStorage.getItem('bestStreak') || '0');
        this.quizAttempts = 0;
        this.hintUsed = false;
        
        this.initializeElements();
        this.loadSongs();
        this.bindEvents();
    }

    initializeElements() {
        this.elements = {
            // Generator mode elements
            generateBtn: document.getElementById('generateBtn'),
            quoteText: document.getElementById('quoteText'),
            songTitle: document.getElementById('songTitle'),
            artistName: document.getElementById('artistName'),
            year: document.getElementById('year'),
            genreFilter: document.getElementById('genreFilter'),
            yearFilter: document.getElementById('yearFilter'),
            totalQuotes: document.getElementById('totalQuotes'),
            quotesGenerated: document.getElementById('quotesGenerated'),
            
            // Mode toggle elements
            generatorModeBtn: document.getElementById('generatorModeBtn'),
            quizModeBtn: document.getElementById('quizModeBtn'),
            generatorControls: document.getElementById('generatorControls'),
            quizControls: document.getElementById('quizControls'),
            generatorStats: document.getElementById('generatorStats'),
            quizStats: document.getElementById('quizStats'),
            
            // Quiz mode elements
            quizInput: document.getElementById('quizInput'),
            guessBtn: document.getElementById('guessBtn'),
            skipBtn: document.getElementById('skipBtn'),
            newQuizBtn: document.getElementById('newQuizBtn'),
            hintBtn: document.getElementById('hintBtn'),
            quizResult: document.getElementById('quizResult'),
            currentScore: document.getElementById('currentScore'),
            currentStreak: document.getElementById('currentStreak'),
            bestStreak: document.getElementById('bestStreak')
        };
    }

    async loadSongs() {
        try {
            const response = await fetch('songs.json');
            const data = await response.json();
            this.songs = data.songs;
            this.updateTotalQuotes();
        } catch (error) {
            console.error('Failed to load songs:', error);
            // Fallback data in case the JSON file fails to load
            this.songs = this.getFallbackData();
            this.updateTotalQuotes();
        }
    }

    getFallbackData() {
        return [
            {
                id: 1,
                title: "Hey Ya!",
                artist: "OutKast",
                year: 2003,
                genre: "hip-hop",
                quote: "Shake it like a Polaroid picture",
                context: "Famous hook from the infectious dance hit"
            },
            {
                id: 2,
                title: "Mr. Brightside",
                artist: "The Killers",
                year: 2004,
                genre: "rock",
                quote: "It started out with a kiss, how did it end up like this?",
                context: "Opening line of the iconic rock anthem"
            },
            {
                id: 3,
                title: "Crazy",
                artist: "Gnarls Barkley",
                year: 2006,
                genre: "alternative",
                quote: "I remember when, I remember when I lost my mind",
                context: "Memorable opening from the soulful hit"
            }
        ];
    }

    bindEvents() {
        // Generator mode events
        this.elements.generateBtn.addEventListener('click', () => this.generateQuote());
        this.elements.genreFilter.addEventListener('change', (e) => {
            this.currentFilters.genre = e.target.value;
            this.resetStats();
        });
        this.elements.yearFilter.addEventListener('change', (e) => {
            this.currentFilters.year = e.target.value;
            this.resetStats();
        });

        // Mode toggle events
        this.elements.generatorModeBtn.addEventListener('click', () => this.switchToGeneratorMode());
        this.elements.quizModeBtn.addEventListener('click', () => this.switchToQuizMode());
        
        // Quiz mode events
        this.elements.guessBtn.addEventListener('click', () => this.submitGuess());
        this.elements.skipBtn.addEventListener('click', () => this.skipQuestion());
        this.elements.newQuizBtn.addEventListener('click', () => this.startNewQuiz());
        this.elements.hintBtn.addEventListener('click', () => this.showHint());
        
        // Quiz input events
        this.elements.quizInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.submitGuess();
            }
        });

        // Add keyboard support
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && !this.isQuizMode) {
                e.preventDefault();
                this.generateQuote();
            }
        });

        // Add some Easter eggs
        let konamiCode = [];
        const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA'];
        
        document.addEventListener('keydown', (e) => {
            konamiCode.push(e.code);
            if (konamiCode.length > konamiSequence.length) {
                konamiCode = konamiCode.slice(-konamiSequence.length);
            }
            
            if (JSON.stringify(konamiCode) === JSON.stringify(konamiSequence)) {
                this.activateEasterEgg();
                konamiCode = [];
            }
        });
    }

    getFilteredSongs() {
        return this.songs.filter(song => {
            const genreMatch = this.currentFilters.genre === 'all' || song.genre === this.currentFilters.genre;
            
            let yearMatch = true;
            if (this.currentFilters.year !== 'all') {
                const yearRange = this.currentFilters.year.split('-');
                const startYear = parseInt(yearRange[0]);
                const endYear = parseInt(yearRange[1]);
                yearMatch = song.year >= startYear && song.year <= endYear;
            }
            
            return genreMatch && yearMatch;
        });
    }

    generateQuote() {
        const filteredSongs = this.getFilteredSongs();
        
        if (filteredSongs.length === 0) {
            this.showNoResultsMessage();
            return;
        }

        // Add button animation
        this.elements.generateBtn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.elements.generateBtn.style.transform = '';
        }, 150);

        // Get a random song that's different from the current one
        let randomIndex;
        do {
            randomIndex = Math.floor(Math.random() * filteredSongs.length);
        } while (randomIndex === this.currentQuoteIndex && filteredSongs.length > 1);

        this.currentQuoteIndex = randomIndex;
        const selectedSong = filteredSongs[randomIndex];

        this.displayQuote(selectedSong);
        this.quotesGenerated++;
        this.updateQuotesGenerated();
    }

    displayQuote(song) {
        // Add fade out effect
        const quoteCard = document.querySelector('.quote-card');
        quoteCard.style.opacity = '0';
        quoteCard.style.transform = 'translateY(20px)';

        setTimeout(() => {
            this.elements.quoteText.textContent = song.quote;
            this.elements.songTitle.textContent = song.title;
            this.elements.artistName.textContent = song.artist;
            this.elements.year.textContent = song.year;

            // Add fade in effect
            quoteCard.style.opacity = '1';
            quoteCard.style.transform = 'translateY(0)';
        }, 300);
    }

    showNoResultsMessage() {
        const quoteCard = document.querySelector('.quote-card');
        quoteCard.style.opacity = '0';
        
        setTimeout(() => {
            this.elements.quoteText.textContent = "No songs match your current filters. Try adjusting your selection!";
            this.elements.songTitle.textContent = "";
            this.elements.artistName.textContent = "";
            this.elements.year.textContent = "";
            
            quoteCard.style.opacity = '1';
        }, 300);
    }

    updateTotalQuotes() {
        this.elements.totalQuotes.textContent = this.songs.length;
    }

    updateQuotesGenerated() {
        this.elements.quotesGenerated.textContent = this.quotesGenerated;
        
        // Add a little celebration animation
        const counter = this.elements.quotesGenerated;
        counter.style.transform = 'scale(1.2)';
        counter.style.color = '#FFD700';
        
        setTimeout(() => {
            counter.style.transform = 'scale(1)';
            counter.style.color = '';
        }, 200);
    }

    resetStats() {
        this.quotesGenerated = 0;
        this.updateQuotesGenerated();
        this.currentQuoteIndex = -1;
    }

    activateEasterEgg() {
        // Special disco mode!
        document.body.style.animation = 'disco 0.5s infinite';
        
        // Add some CSS for the disco effect
        if (!document.getElementById('discoStyles')) {
            const style = document.createElement('style');
            style.id = 'discoStyles';
            style.textContent = `
                @keyframes disco {
                    0% { filter: hue-rotate(0deg); }
                    25% { filter: hue-rotate(90deg); }
                    50% { filter: hue-rotate(180deg); }
                    75% { filter: hue-rotate(270deg); }
                    100% { filter: hue-rotate(360deg); }
                }
            `;
            document.head.appendChild(style);
        }

        setTimeout(() => {
            document.body.style.animation = '';
        }, 5000);

        // Show special message
        setTimeout(() => {
            const quoteCard = document.querySelector('.quote-card');
            quoteCard.style.opacity = '0';
            
            setTimeout(() => {
                this.elements.quoteText.textContent = "🕺 DISCO MODE ACTIVATED! Welcome to the 2000s dance floor! 💃";
                this.elements.songTitle.textContent = "Easter Egg";
                this.elements.artistName.textContent = "You found it!";
                this.elements.year.textContent = "2025";
                
                quoteCard.style.opacity = '1';
            }, 300);
        }, 1000);
    }

    // Quiz Mode Methods
    switchToGeneratorMode() {
        this.isQuizMode = false;
        this.elements.generatorModeBtn.classList.add('active');
        this.elements.quizModeBtn.classList.remove('active');
        this.elements.generatorControls.classList.remove('hidden');
        this.elements.quizControls.classList.add('hidden');
        this.elements.generatorStats.classList.remove('hidden');
        this.elements.quizStats.classList.add('hidden');
        
        // Reset quote display
        this.elements.quoteText.textContent = "Click the button below to generate your first quote!";
        this.elements.songTitle.textContent = "";
        this.elements.artistName.textContent = "";
        this.elements.year.textContent = "";
        this.elements.quizResult.textContent = "";
        this.elements.quizResult.className = "quiz-result";
    }

    switchToQuizMode() {
        this.isQuizMode = true;
        this.elements.generatorModeBtn.classList.remove('active');
        this.elements.quizModeBtn.classList.add('active');
        this.elements.generatorControls.classList.add('hidden');
        this.elements.quizControls.classList.remove('hidden');
        this.elements.generatorStats.classList.add('hidden');
        this.elements.quizStats.classList.remove('hidden');
        
        // Initialize quiz stats
        this.elements.bestStreak.textContent = this.bestStreak;
        this.updateQuizStats();
        
        // Start first quiz question
        this.startNewQuiz();
    }

    startNewQuiz() {
        const filteredSongs = this.getFilteredSongs();
        
        if (filteredSongs.length === 0) {
            this.showNoResultsMessage();
            return;
        }

        // Select random song
        const randomIndex = Math.floor(Math.random() * filteredSongs.length);
        this.currentQuizSong = filteredSongs[randomIndex];
        
        // Display quote without revealing song info
        this.displayQuizQuestion();
        
        // Reset input and result
        this.elements.quizInput.value = "";
        this.elements.quizResult.textContent = "";
        this.elements.quizResult.className = "quiz-result";
        this.hintUsed = false;
        
        // Focus input
        setTimeout(() => this.elements.quizInput.focus(), 100);
    }

    displayQuizQuestion() {
        const quoteCard = document.querySelector('.quote-card');
        quoteCard.style.opacity = '0';
        quoteCard.style.transform = 'translateY(20px)';

        setTimeout(() => {
            this.elements.quoteText.textContent = `"${this.currentQuizSong.quote}"`; 
            this.elements.songTitle.textContent = "❓ Can you guess the song?";
            this.elements.artistName.textContent = "Type your answer below!";
            this.elements.year.textContent = this.currentQuizSong.year;

            quoteCard.style.opacity = '1';
            quoteCard.style.transform = 'translateY(0)';
        }, 300);
    }

    submitGuess() {
        const guess = this.elements.quizInput.value.trim().toLowerCase();
        
        if (!guess) {
            this.showQuizResult("Please enter a guess!", "");
            return;
        }

        const isCorrect = this.checkAnswer(guess);
        
        if (isCorrect) {
            this.handleCorrectAnswer();
        } else {
            this.handleIncorrectAnswer();
        }
    }

    checkAnswer(guess) {
        const songTitle = this.currentQuizSong.title.toLowerCase();
        const artist = this.currentQuizSong.artist.toLowerCase();
        
        // Clean up strings for comparison
        const cleanGuess = this.cleanString(guess);
        const cleanTitle = this.cleanString(songTitle);
        const cleanArtist = this.cleanString(artist);
        
        // Check various matching scenarios
        return (
            cleanGuess === cleanTitle ||
            cleanGuess === cleanArtist ||
            cleanGuess.includes(cleanTitle) ||
            cleanTitle.includes(cleanGuess) ||
            cleanGuess.includes(cleanArtist) ||
            cleanArtist.includes(cleanGuess) ||
            this.fuzzyMatch(cleanGuess, cleanTitle) ||
            this.fuzzyMatch(cleanGuess, cleanArtist)
        );
    }

    cleanString(str) {
        return str
            .toLowerCase()
            .replace(/[^\w\s]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    fuzzyMatch(str1, str2) {
        // Simple fuzzy matching for typos
        if (Math.abs(str1.length - str2.length) > 3) return false;
        
        let matches = 0;
        const minLength = Math.min(str1.length, str2.length);
        
        for (let i = 0; i < minLength; i++) {
            if (str1[i] === str2[i]) matches++;
        }
        
        return matches / minLength >= 0.8;
    }

    handleCorrectAnswer() {
        const points = this.hintUsed ? 1 : 2;
        this.quizScore += points;
        this.quizStreak += 1;
        
        if (this.quizStreak > this.bestStreak) {
            this.bestStreak = this.quizStreak;
            localStorage.setItem('bestStreak', this.bestStreak.toString());
        }
        
        this.updateQuizStats();
        
        const message = this.hintUsed ? 
            `Correct! +${points} point (hint used)` : 
            `Excellent! +${points} points!`;
            
        this.showQuizResult(message, "correct");
        this.revealAnswer();
        
        // Auto-start next question after delay
        setTimeout(() => this.startNewQuiz(), 3000);
    }

    handleIncorrectAnswer() {
        this.quizStreak = 0;
        this.updateQuizStats();
        
        this.showQuizResult(
            `Not quite right. The answer was "${this.currentQuizSong.title}" by ${this.currentQuizSong.artist}`, 
            "incorrect"
        );
        this.revealAnswer();
        
        // Auto-start next question after delay
        setTimeout(() => this.startNewQuiz(), 4000);
    }

    showHint() {
        if (this.hintUsed) {
            this.showQuizResult("You've already used the hint for this question!", "");
            return;
        }
        
        this.hintUsed = true;
        const songTitle = this.currentQuizSong.title;
        const artist = this.currentQuizSong.artist;
        
        // Show first letter of title and artist
        const titleHint = songTitle.charAt(0) + "...";
        const artistHint = artist.charAt(0) + "...";
        
        this.showQuizResult(`Hint: Song starts with "${titleHint}", Artist starts with "${artistHint}"`, "hint");
    }

    skipQuestion() {
        this.quizStreak = 0;
        this.updateQuizStats();
        
        this.showQuizResult(
            `Skipped! The answer was "${this.currentQuizSong.title}" by ${this.currentQuizSong.artist}`, 
            "incorrect"
        );
        this.revealAnswer();
        
        // Auto-start next question after delay
        setTimeout(() => this.startNewQuiz(), 3000);
    }

    showQuizResult(message, type) {
        this.elements.quizResult.textContent = message;
        this.elements.quizResult.className = `quiz-result ${type}`;
    }

    revealAnswer() {
        setTimeout(() => {
            const quoteCard = document.querySelector('.quote-card');
            quoteCard.style.opacity = '0';
            
            setTimeout(() => {
                this.elements.songTitle.textContent = this.currentQuizSong.title;
                this.elements.artistName.textContent = this.currentQuizSong.artist;
                this.elements.year.textContent = this.currentQuizSong.year;
                
                quoteCard.style.opacity = '1';
            }, 300);
        }, 1000);
    }

    updateQuizStats() {
        this.elements.currentScore.textContent = this.quizScore;
        this.elements.currentStreak.textContent = this.quizStreak;
        this.elements.bestStreak.textContent = this.bestStreak;
        
        // Add celebration animation for new records
        if (this.quizStreak === this.bestStreak && this.quizStreak > 0) {
            const bestStreakEl = this.elements.bestStreak;
            bestStreakEl.style.transform = 'scale(1.3)';
            bestStreakEl.style.color = '#FFD700';
            
            setTimeout(() => {
                bestStreakEl.style.transform = 'scale(1)';
                bestStreakEl.style.color = '';
            }, 500);
        }
    }
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new QuoteGenerator();
    
    // Add some nice loading animation
    document.querySelector('.quote-card').style.transition = 'all 0.3s ease';
    
    // Add welcome message after a short delay
    setTimeout(() => {
        const welcomeMessages = [
            "Ready to dive into 2000s nostalgia?",
            "Let's explore the decade's biggest hits!",
            "Time to discover some memorable quotes!",
            "Welcome to the millennium's musical journey!"
        ];
        
        const randomWelcome = welcomeMessages[Math.floor(Math.random() * welcomeMessages.length)];
        document.getElementById('quoteText').textContent = randomWelcome;
    }, 1000);
});

// Add some nice touches for better UX
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
        // Add a subtle welcome back animation
        const title = document.querySelector('.title');
        title.style.animation = 'none';
        setTimeout(() => {
            title.style.animation = 'glow 2s ease-in-out infinite alternate';
        }, 100);
    }
});
