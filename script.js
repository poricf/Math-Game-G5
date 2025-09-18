// Game state
let currentQuestion = null;
let score = 0;
let streak = 0;
let correctCount = 0;
let totalCount = 0;
let currentQuestionNumber = 0;
let totalQuestions = 10;
let gameCompleted = false;
let questionPool = [];

// DOM elements
const questionText = document.getElementById('question-text');
const answerInput = document.getElementById('answer-input');
const submitBtn = document.getElementById('submit-btn');
const newQuestionBtn = document.getElementById('new-question-btn');
const resetScoreBtn = document.getElementById('reset-score-btn');
const feedback = document.getElementById('feedback');
const scoreElement = document.getElementById('score');
const streakElement = document.getElementById('streak');
const correctCountElement = document.getElementById('correct-count');
const totalCountElement = document.getElementById('total-count');
const accuracyElement = document.getElementById('accuracy');
const progressFill = document.getElementById('progress-fill');

// Question types - focusing on multiples of 10 with decimals and fractions
const questionTypes = [
    {
        type: 'division_by_10',
        generate: () => {
            const dividend = Math.floor(Math.random() * 900) + 100; // 100-999
            return {
                question: `${dividend} ÷ 10`,
                answer: dividend / 10,
                type: 'division'
            };
        }
    },
    {
        type: 'division_by_100',
        generate: () => {
            const dividend = Math.floor(Math.random() * 9000) + 1000; // 1000-9999
            return {
                question: `${dividend} ÷ 100`,
                answer: dividend / 100,
                type: 'division'
            };
        }
    },
    {
        type: 'division_by_1000',
        generate: () => {
            const dividend = Math.floor(Math.random() * 90000) + 10000; // 10000-99999
            return {
                question: `${dividend} ÷ 1000`,
                answer: dividend / 1000,
                type: 'division'
            };
        }
    },
    {
        type: 'fraction_division',
        generate: () => {
            const numerator = Math.floor(Math.random() * 90) + 10; // 10-99
            return {
                question: `${numerator}/1000`,
                answer: numerator / 1000,
                type: 'division'
            };
        }
    },
    {
        type: 'decimal_division',
        generate: () => {
            const decimal = (Math.random() * 9 + 1).toFixed(3); // 1.000-9.999
            return {
                question: `${decimal} ÷ 100`,
                answer: parseFloat(decimal) / 100,
                type: 'division'
            };
        }
    },
    {
        type: 'multiplication_by_10',
        generate: () => {
            const multiplier = Math.floor(Math.random() * 90) + 10; // 10-99
            return {
                question: `${multiplier} × 10`,
                answer: multiplier * 10,
                type: 'multiplication'
            };
        }
    },
    {
        type: 'multiplication_by_100',
        generate: () => {
            const multiplier = Math.floor(Math.random() * 90) + 10; // 10-99
            return {
                question: `${multiplier} × 100`,
                answer: multiplier * 100,
                type: 'multiplication'
            };
        }
    },
    {
        type: 'multiplication_by_1000',
        generate: () => {
            const multiplier = (Math.random() * 90 + 10).toFixed(1); // 10.0-99.9 with 1 decimal
            return {
                question: `${multiplier} × 1000`,
                answer: parseFloat(multiplier) * 1000,
                type: 'multiplication'
            };
        }
    },
    {
        type: 'decimal_multiplication_small',
        generate: () => {
            const decimal = (Math.random() * 0.009 + 0.001).toFixed(3); // 0.001-0.009
            return {
                question: `${decimal} × 1000`,
                answer: parseFloat(decimal) * 1000,
                type: 'multiplication'
            };
        }
    },
    {
        type: 'decimal_multiplication_medium',
        generate: () => {
            const decimal = (Math.random() * 0.09 + 0.01).toFixed(2); // 0.01-0.09
            return {
                question: `${decimal} × 100`,
                answer: parseFloat(decimal) * 100,
                type: 'multiplication'
            };
        }
    },
    {
        type: 'multiplication_10_by_numbers',
        generate: () => {
            const multiplier = Math.floor(Math.random() * 90) + 10; // 10-99
            return {
                question: `10 × ${multiplier}`,
                answer: 10 * multiplier,
                type: 'multiplication'
            };
        }
    },
    {
        type: 'fraction_multiplication',
        generate: () => {
            const numerator = Math.floor(Math.random() * 90) + 10; // 10-99
            return {
                question: `${numerator}/100 × 100`,
                answer: numerator,
                type: 'multiplication'
            };
        }
    }
];

// Initialize game
function initGame() {
    generateQuestionPool();
    startNewGame();
    updateDisplay();
    setupEventListeners();
}

// Generate exactly 10 questions: 5 division, 5 multiplication
function generateQuestionPool() {
    questionPool = [];
    
    // Generate 5 division questions
    const divisionTypes = questionTypes.filter(q => q.type.includes('division'));
    for (let i = 0; i < 5; i++) {
        const randomType = divisionTypes[Math.floor(Math.random() * divisionTypes.length)];
        questionPool.push(randomType.generate());
    }
    
    // Generate 5 multiplication questions
    const multiplicationTypes = questionTypes.filter(q => q.type.includes('multiplication'));
    for (let i = 0; i < 5; i++) {
        const randomType = multiplicationTypes[Math.floor(Math.random() * multiplicationTypes.length)];
        questionPool.push(randomType.generate());
    }
    
    // Shuffle the questions
    questionPool = shuffleArray(questionPool);
}

// Shuffle array function
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Start a new game
function startNewGame() {
    currentQuestionNumber = 0;
    correctCount = 0;
    totalCount = 0;
    score = 0;
    streak = 0;
    gameCompleted = false;
    generateQuestionPool();
    showNextQuestion();
}

// Show the next question
function showNextQuestion() {
    if (currentQuestionNumber >= totalQuestions) {
        showFinalScore();
        return;
    }
    
    currentQuestion = questionPool[currentQuestionNumber];
    questionText.textContent = `Question ${currentQuestionNumber + 1}/${totalQuestions}: ${currentQuestion.question}`;
    answerInput.value = '';
    answerInput.focus();
    clearFeedback();
    
    // Update submit button text
    submitBtn.textContent = currentQuestionNumber === totalQuestions - 1 ? 'Finish Game' : 'Submit';
}

// Check answer
function checkAnswer() {
    const userAnswer = parseFloat(answerInput.value);
    
    if (isNaN(userAnswer)) {
        showFeedback('Please enter a valid number!', 'incorrect');
        return;
    }
    
    totalCount++;
    
    // Allow small rounding differences for decimal answers
    const tolerance = 0.01;
    const isCorrect = Math.abs(userAnswer - currentQuestion.answer) < tolerance;
    
    if (isCorrect) {
        correctCount++;
        streak++;
        score++;
        showFeedback(`🎉 Correct! Great job! 🎉`, 'correct');
    } else {
        streak = 0;
        showFeedback(`❌ Not quite! The answer is ${currentQuestion.answer}`, 'incorrect');
    }
    
    updateDisplay();
    
    // Move to next question after a short delay
    setTimeout(() => {
        currentQuestionNumber++;
        showNextQuestion();
    }, 2000);
}

// Show final score screen
function showFinalScore() {
    gameCompleted = true;
    const percentage = Math.round((correctCount / totalQuestions) * 100);
    
    let message = '';
    let emoji = '';
    
    if (percentage === 100) {
        message = 'Perfect Score! You\'re a math champion! 🌟';
        emoji = '🏆';
    } else if (percentage >= 80) {
        message = 'Excellent work! You\'re doing great! 🎉';
        emoji = '⭐';
    } else if (percentage >= 60) {
        message = 'Good job! Keep practicing! 👍';
        emoji = '👏';
    } else {
        message = 'Nice try! Practice makes perfect! 💪';
        emoji = '📚';
    }
    
    questionText.innerHTML = `
        <div style="text-align: center;">
            <h2>${emoji} Game Complete! ${emoji}</h2>
            <p style="font-size: 1.5em; margin: 20px 0;">Final Score: ${correctCount}/${totalQuestions}</p>
            <p style="font-size: 1.2em; margin: 10px 0;">Accuracy: ${percentage}%</p>
            <p style="font-size: 1.1em; margin: 20px 0;">${message}</p>
        </div>
    `;
    
    answerInput.style.display = 'none';
    submitBtn.style.display = 'none';
    
    showFeedback('Game completed! Click "New Game" to play again! 🎮', 'neutral');
}

// Show feedback
function showFeedback(message, type) {
    feedback.textContent = message;
    feedback.className = `feedback ${type}`;
}

// Clear feedback
function clearFeedback() {
    feedback.textContent = '';
    feedback.className = 'feedback';
}

// Update display
function updateDisplay() {
    scoreElement.textContent = correctCount;
    streakElement.textContent = streak;
    correctCountElement.textContent = correctCount;
    totalCountElement.textContent = totalQuestions;
    
    const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    accuracyElement.textContent = `${accuracy}%`;
    
    // Update progress bar
    const progress = (currentQuestionNumber / totalQuestions) * 100;
    progressFill.style.width = `${progress}%`;
}

// Reset score and start new game
function resetScore() {
    startNewGame();
    answerInput.style.display = 'block';
    submitBtn.style.display = 'block';
    showFeedback('New game started! Good luck! 🌟', 'neutral');
}

// Setup event listeners
function setupEventListeners() {
    submitBtn.addEventListener('click', () => {
        if (!gameCompleted) {
            checkAnswer();
        }
    });
    
    newQuestionBtn.addEventListener('click', resetScore);
    resetScoreBtn.addEventListener('click', resetScore);
    
    // Allow Enter key to submit
    answerInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !gameCompleted) {
            checkAnswer();
        }
    });
    
    // Focus input when clicking anywhere in the question area
    questionText.addEventListener('click', () => {
        if (!gameCompleted) {
            answerInput.focus();
        }
    });
}

// Add some fun animations and sound effects (visual only)
function addFunEffects() {
    // Add confetti effect for correct answers
    const confettiColors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3'];
    
    function createConfetti() {
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            confetti.style.backgroundColor = confettiColors[Math.floor(Math.random() * confettiColors.length)];
            confetti.style.left = Math.random() * window.innerWidth + 'px';
            confetti.style.top = '-10px';
            confetti.style.zIndex = '1000';
            confetti.style.borderRadius = '50%';
            confetti.style.pointerEvents = 'none';
            
            document.body.appendChild(confetti);
            
            // Animate confetti falling
            const animation = confetti.animate([
                { transform: 'translateY(0px) rotate(0deg)', opacity: 1 },
                { transform: `translateY(${window.innerHeight + 100}px) rotate(360deg)`, opacity: 0 }
            ], {
                duration: 3000,
                easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            });
            
            animation.onfinish = () => confetti.remove();
        }
    }
    
    // Override the checkAnswer function to add confetti for correct answers
    const originalCheckAnswer = checkAnswer;
    checkAnswer = function() {
        const userAnswer = parseFloat(answerInput.value);
        
        if (isNaN(userAnswer)) {
            showFeedback('Please enter a valid number!', 'incorrect');
            return;
        }
        
        totalCount++;
        
        const tolerance = 0.01;
        const isCorrect = Math.abs(userAnswer - currentQuestion.answer) < tolerance;
        
        if (isCorrect) {
            correctCount++;
            streak++;
            score++;
            showFeedback(`🎉 Correct! Great job! 🎉`, 'correct');
            createConfetti(); // Add confetti for correct answers
        } else {
            streak = 0;
            showFeedback(`❌ Not quite! The answer is ${currentQuestion.answer}`, 'incorrect');
        }
        
        updateDisplay();
        
        setTimeout(() => {
            currentQuestionNumber++;
            showNextQuestion();
        }, 2000);
    };
}

// Start the game when page loads
document.addEventListener('DOMContentLoaded', () => {
    initGame();
    addFunEffects();
    
    // Show welcome message
    setTimeout(() => {
        showFeedback('Welcome to Math Adventure! Ready to solve 10 questions? 🚀', 'neutral');
    }, 500);
});