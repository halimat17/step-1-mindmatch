// Memory Game - Phase 1: Game Board Setup
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const gameBoard = document.getElementById('gameBoard');
    const movesEl = document.getElementById('moves');
    const timerEl = document.getElementById('timer');
    const matchesEl = document.getElementById('matches');
    const restartBtn = document.getElementById('restartBtn');
    const gameOver = document.getElementById('gameOver');
    const playAgainBtn = document.getElementById('playAgainBtn');
    const finalTime = document.getElementById('finalTime');
    const finalMoves = document.getElementById('finalMoves');
    const finalScore = document.getElementById('finalScore');
    
    // Game state variables
    const gameState = {
        cards: [],
        flippedCards: [],
        matchedPairs: 0,
        moves: 0,
        time: 0,
        timerInterval: null,
        canFlip: true,
        totalPairs: 8
    };
    
    // Card symbols (emoji set)
    const cardSymbols = [
        '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼',
        '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔'
    ];
    
    // Initialize the game
    function init() {
        createCards();
        renderGameBoard();
        startTimer();
        setupEventListeners();
    }
    
    // Create cards with random symbols
    function createCards() {
        // Reset game state
        gameState.cards = [];
        gameState.flippedCards = [];
        gameState.matchedPairs = 0;
        gameState.moves = 0;
        gameState.time = 0;
        gameState.canFlip = true;
        
        // Update UI
        movesEl.textContent = '0';
        matchesEl.textContent = '0';
        timerEl.textContent = '00:00';
        
        // Clear any existing timer
        if (gameState.timerInterval) {
            clearInterval(gameState.timerInterval);
            gameState.timerInterval = null;
        }
        
        // Hide game over screen
        gameOver.style.display = 'none';
        
        // Select random symbols for this game
        const selectedSymbols = cardSymbols.slice(0, gameState.totalPairs);
        
        // Create pairs of cards
        gameState.cards = [];
        selectedSymbols.forEach(symbol => {
            gameState.cards.push({ symbol, matched: false, id: Math.random() });
            gameState.cards.push({ symbol, matched: false, id: Math.random() });
        });
        
        // Shuffle cards using Fisher-Yates algorithm
        shuffleCards(gameState.cards);
    }
    
    // Shuffle array using Fisher-Yates algorithm
    function shuffleCards(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    
    // Render game board with cards
    function renderGameBoard() {
        // Clear game board
        gameBoard.innerHTML = '';
        
        // Create card elements
        gameState.cards.forEach((card, index) => {
            const cardElement = document.createElement('div');
            cardElement.className = 'card';
            cardElement.dataset.index = index;
            
            // Set card content based on matched state
            if (card.matched) {
                cardElement.classList.add('flipped', 'matched');
            }
            
            cardElement.innerHTML = `
                <div class="card-face card-front">
                    <div class="card-content">${card.symbol}</div>
                </div>
                <div class="card-face card-back">
                    <i class="fas fa-question"></i>
                </div>
            `;
            
            // Add click event if card is not matched
            if (!card.matched) {
                cardElement.addEventListener('click', () => flipCard(index));
            }
            
            gameBoard.appendChild(cardElement);
        });
    }
    
    // Flip a card
    function flipCard(index) {
        // Don't flip if game is paused, card is already flipped/matched, or can't flip
        if (gameState.cards[index].matched || 
            gameState.flippedCards.includes(index) || 
            !gameState.canFlip) {
            return;
        }
        
        // Don't flip more than 2 cards
        if (gameState.flippedCards.length >= 2) {
            return;
        }
        
        // Add to flipped cards
        gameState.flippedCards.push(index);
        
        // Flip the card
        const cardElement = document.querySelector(`.card[data-index="${index}"]`);
        cardElement.classList.add('flipped');
        
        // Check for match if two cards are flipped
        if (gameState.flippedCards.length === 2) {
            gameState.canFlip = false;
            gameState.moves++;
            movesEl.textContent = gameState.moves;
            
            // Check for match after a short delay
            setTimeout(checkMatch, 800);
        }
    }
    
    // Check if flipped cards match
    function checkMatch() {
        const [index1, index2] = gameState.flippedCards;
        const card1 = gameState.cards[index1];
        const card2 = gameState.cards[index2];
        
        if (card1.symbol === card2.symbol) {
            // Match found
            card1.matched = true;
            card2.matched = true;
            gameState.matchedPairs++;
            matchesEl.textContent = gameState.matchedPairs;
            
            // Mark cards as matched
            document.querySelector(`.card[data-index="${index1}"]`).classList.add('matched');
            document.querySelector(`.card[data-index="${index2}"]`).classList.add('matched');
            
            // Check if game is complete
            if (gameState.matchedPairs === gameState.totalPairs) {
                endGame();
            }
        } else {
            // No match - flip cards back
            const cardElement1 = document.querySelector(`.card[data-index="${index1}"]`);
            const cardElement2 = document.querySelector(`.card[data-index="${index2}"]`);
            
            // Flip cards back after delay
            setTimeout(() => {
                cardElement1.classList.remove('flipped');
                cardElement2.classList.remove('flipped');
            }, 800);
        }
        
        // Clear flipped cards and allow flipping again
        gameState.flippedCards = [];
        gameState.canFlip = true;
    }
    
    // Start timer
    function startTimer() {
        gameState.timerInterval = setInterval(() => {
            gameState.time++;
            updateTimerDisplay();
        }, 1000);
    }
    
    // Update timer display
    function updateTimerDisplay() {
        const minutes = Math.floor(gameState.time / 60);
        const seconds = gameState.time % 60;
        timerEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    // End the game
    function endGame() {
        // Stop timer
        clearInterval(gameState.timerInterval);
        
        // Update final stats
        finalTime.textContent = timerEl.textContent;
        finalMoves.textContent = gameState.moves;
        
        // Calculate score
        const score = calculateScore();
        finalScore.textContent = score;
        
        // Show game over screen after delay
        setTimeout(() => {
            gameOver.style.display = 'flex';
        }, 1000);
    }
    
    // Calculate final score
    function calculateScore() {
        // Base score calculation
        const timeBonus = Math.max(0, 1000 - gameState.time * 10);
        const moveBonus = Math.max(0, 100 - gameState.moves * 2);
        return Math.floor(timeBonus + moveBonus);
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // Restart button
        restartBtn.addEventListener('click', () => {
            createCards();
            renderGameBoard();
            startTimer();
        });
        
        // Play again button
        playAgainBtn.addEventListener('click', () => {
            createCards();
            renderGameBoard();
            startTimer();
        });
    }
    
    // Initialize the game
    init();
});