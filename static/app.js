/**
 * Cylingua - Frontend JavaScript
 * Handles all interactive functionality for the web app
 */

// ==================== UTILITY FUNCTIONS ====================

/**
 * Show loading spinner and hide content
 */
function showLoading() {
    document.querySelectorAll('.spinner').forEach(spinner => {
        spinner.classList.remove('hidden');
    });
    document.querySelectorAll('[id$="-spinner"]').forEach(spinner => {
        spinner.classList.remove('hidden');
    });
}

/**
 * Hide all loading spinners
 */
function hideLoading() {
    document.querySelectorAll('.spinner').forEach(spinner => {
        spinner.classList.add('hidden');
    });
    document.querySelectorAll('[id$="-spinner"]').forEach(spinner => {
        spinner.classList.add('hidden');
    });
}

/**
 * Show error message
 */
function showError(message) {
    const errorDiv = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');
    
    if (errorDiv && errorText) {
        errorText.textContent = message;
        errorDiv.classList.remove('hidden');
        
        // Scroll to error message
        errorDiv.scrollIntoView({ behavior: 'smooth', block: 'top' });
    }
}

/**
 * Hide error message
 */
function hideError() {
    const errorDiv = document.getElementById('error-message');
    if (errorDiv) {
        errorDiv.classList.add('hidden');
    }
}

/**
 * Get severity badge color
 */
function getSeverityColor(severity) {
    const colors = {
        'Low': 'bg-green-500',
        'Medium': 'bg-yellow-500',
        'High': 'bg-orange-500',
        'Critical': 'bg-red-500'
    };
    return colors[severity] || 'bg-gray-500';
}

/**
 * Get urgency badge color
 */
function getUrgencyColor(urgency) {
    const colors = {
        'Low': 'bg-green-500',
        'Medium': 'bg-yellow-500',
        'High': 'bg-orange-500',
        'Critical': 'bg-red-500'
    };
    return colors[urgency] || 'bg-gray-500';
}

// ==================== MOBILE MENU ====================

/**
 * Toggle mobile menu
 */
document.addEventListener('DOMContentLoaded', function() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            mobileMenu.classList.toggle('hidden');
        });
    }
});

// ==================== JARGON TRANSLATOR ====================

/**
 * Handle jargon translator form submission
 */
document.addEventListener('DOMContentLoaded', function() {
    const translateForm = document.getElementById('translate-form');
    
    if (translateForm) {
        translateForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            hideError();
            
            const termInput = document.getElementById('term-input');
            const term = termInput.value.trim();
            
            if (!term) {
                showError('Please enter a cybersecurity term.');
                return;
            }
            
            // Show loading
            showLoading();
            
            // Hide previous results
            document.getElementById('results-card').classList.add('hidden');
            
            try {
                const response = await fetch('/api/translate-term', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ term: term })
                });
                
                const data = await response.json();
                
                if (!response.ok) {
                    throw new Error(data.error || 'Failed to translate term');
                }
                
                // Display results
                displayTranslationResults(data, term);
                
            } catch (error) {
                showError(error.message || 'An error occurred. Please try again.');
            } finally {
                hideLoading();
            }
        });
    }
});

/**
 * Display translation results in the results card
 */
function displayTranslationResults(data, term) {
    const resultsCard = document.getElementById('results-card');
    const resultTerm = document.getElementById('result-term');
    const resultDefinition = document.getElementById('result-definition');
    const resultAnalogy = document.getElementById('result-analogy');
    const severityBadge = document.getElementById('severity-badge');
    const resultAction = document.getElementById('result-action');
    
    // Set term
    resultTerm.textContent = term;
    
    // Set definition
    resultDefinition.textContent = data.definition || 'No definition available.';
    
    // Set analogy
    resultAnalogy.textContent = data.analogy || 'No analogy available.';
    
    // Set severity badge
    const severity = data.severity || 'Medium';
    severityBadge.textContent = severity;
    severityBadge.className = `px-4 py-2 rounded-lg font-bold text-navy-900 ${getSeverityColor(severity)}`;
    
    // Set action
    resultAction.textContent = data.action || 'No action steps available.';
    
    // Show results card with animation
    resultsCard.classList.remove('hidden');
    resultsCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ==================== INCIDENT REPORT TRANSLATOR ====================

/**
 * Handle incident report form submission
 */
document.addEventListener('DOMContentLoaded', function() {
    const incidentForm = document.getElementById('incident-form');
    
    if (incidentForm) {
        incidentForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            hideError();
            
            const reportInput = document.getElementById('report-input');
            const report = reportInput.value.trim();
            
            if (!report) {
                showError('Please paste an incident report.');
                return;
            }
            
            // Show loading
            showLoading();
            
            // Hide previous results
            document.getElementById('results-card').classList.add('hidden');
            
            try {
                const response = await fetch('/api/translate-incident', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ report: report })
                });
                
                const data = await response.json();
                
                if (!response.ok) {
                    throw new Error(data.error || 'Failed to translate incident report');
                }
                
                // Display results
                displayIncidentResults(data);
                
            } catch (error) {
                showError(error.message || 'An error occurred. Please try again.');
            } finally {
                hideLoading();
            }
        });
    }
});

/**
 * Display incident report results
 */
function displayIncidentResults(data) {
    const resultsCard = document.getElementById('results-card');
    const resultSummary = document.getElementById('result-summary');
    const resultImpact = document.getElementById('result-impact');
    const resultActions = document.getElementById('result-actions');
    const urgencyBadge = document.getElementById('urgency-badge');
    
    // Set summary
    resultSummary.textContent = data.summary || 'No summary available.';
    
    // Set impact
    resultImpact.textContent = data.impact || 'No impact information available.';
    
    // Set actions (handle multi-line)
    resultActions.textContent = data.actions || 'No action steps available.';
    
    // Set urgency badge
    const urgency = data.urgency || 'Medium';
    urgencyBadge.textContent = urgency;
    urgencyBadge.className = `px-4 py-2 rounded-lg font-bold text-navy-900 ${getUrgencyColor(urgency)}`;
    
    // Show results card with animation
    resultsCard.classList.remove('hidden');
    resultsCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ==================== PHISHING QUIZ ====================

// Global variable to store current quiz questions
let currentQuizQuestions = [];

/**
 * Handle quiz generation
 */
document.addEventListener('DOMContentLoaded', function() {
    const generateQuizBtn = document.getElementById('generate-quiz-btn');
    const newQuizBtn = document.getElementById('new-quiz-btn');
    
    if (generateQuizBtn) {
        generateQuizBtn.addEventListener('click', generateQuiz);
    }
    
    if (newQuizBtn) {
        newQuizBtn.addEventListener('click', function() {
            // Reset quiz state
            document.getElementById('quiz-container').classList.add('hidden');
            document.getElementById('submit-container').classList.add('hidden');
            document.getElementById('results-container').classList.add('hidden');
            document.getElementById('start-quiz').classList.remove('hidden');
            currentQuizQuestions = [];
            
            // Generate new quiz
            generateQuiz();
        });
    }
    
    // Handle quiz submission
    const submitQuizBtn = document.getElementById('submit-quiz-btn');
    if (submitQuizBtn) {
        submitQuizBtn.addEventListener('click', submitQuiz);
    }
});

/**
 * Generate a new quiz
 */
async function generateQuiz() {
    hideError();
    
    // Show loading
    showLoading();
    
    // Hide previous content
    document.getElementById('start-quiz').classList.add('hidden');
    document.getElementById('quiz-container').classList.add('hidden');
    document.getElementById('submit-container').classList.add('hidden');
    document.getElementById('results-container').classList.add('hidden');
    
    try {
        const response = await fetch('/api/generate-quiz', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Failed to generate quiz');
        }
        
        if (!data.questions || !Array.isArray(data.questions)) {
            throw new Error('Invalid quiz data received');
        }
        
        // Store questions
        currentQuizQuestions = data.questions;
        
        // Display quiz
        displayQuiz(data.questions);
        
    } catch (error) {
        showError(error.message || 'An error occurred. Please try again.');
        document.getElementById('start-quiz').classList.remove('hidden');
    } finally {
        hideLoading();
    }
}

/**
 * Display quiz questions
 */
function displayQuiz(questions) {
    const quizContainer = document.getElementById('quiz-container');
    const submitContainer = document.getElementById('submit-container');
    
    // Clear previous questions
    quizContainer.innerHTML = '';
    
    // Create question cards
    questions.forEach((question, index) => {
        const questionCard = createQuestionCard(question, index);
        quizContainer.appendChild(questionCard);
    });
    
    // Show quiz and submit button
    quizContainer.classList.remove('hidden');
    submitContainer.classList.remove('hidden');
    
    // Scroll to first question
    quizContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * Create a question card element
 */
function createQuestionCard(question, index) {
    const template = document.getElementById('question-template');
    const clone = template.content.cloneNode(true);
    
    const questionCard = clone.querySelector('.question-card');
    const questionText = clone.querySelector('.question-text');
    const optionsContainer = clone.querySelector('.options-container');
    
    // Set question index
    questionCard.setAttribute('data-question-index', index);
    
    // Set question text
    questionText.textContent = `${index + 1}. ${question.question}`;
    
    // Create options
    question.options.forEach((option, optionIndex) => {
        const optionTemplate = document.getElementById('option-template');
        const optionClone = optionTemplate.content.cloneNode(true);
        
        const optionLabel = optionClone.querySelector('.option-label');
        const optionRadio = optionClone.querySelector('.option-radio');
        const optionText = optionClone.querySelector('.option-text');
        
        // Set option attributes
        optionRadio.name = `question-${index}`;
        optionRadio.value = optionIndex;
        optionText.textContent = option;
        
        // Add to options container
        optionsContainer.appendChild(optionClone);
    });
    
    return questionCard;
}

/**
 * Submit quiz answers
 */
async function submitQuiz() {
    hideError();
    
    // Collect answers
    const answers = [];
    let allAnswered = true;
    
    currentQuizQuestions.forEach((_, index) => {
        const selectedOption = document.querySelector(`input[name="question-${index}"]:checked`);
        
        if (selectedOption) {
            answers.push(parseInt(selectedOption.value));
        } else {
            allAnswered = false;
        }
    });
    
    if (!allAnswered) {
        showError('Please answer all questions before submitting.');
        return;
    }
    
    // Show loading
    showLoading();
    
    try {
        const response = await fetch('/api/check-quiz', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                answers: answers,
                questions: currentQuizQuestions
            })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Failed to check quiz');
        }
        
        // Display results
        displayQuizResults(data);
        
    } catch (error) {
        showError(error.message || 'An error occurred. Please try again.');
    } finally {
        hideLoading();
    }
}

/**
 * Display quiz results
 */
function displayQuizResults(data) {
    const resultsContainer = document.getElementById('results-container');
    const scoreDisplay = document.getElementById('score-display');
    const scoreMessage = document.getElementById('score-message');
    const detailedResults = document.getElementById('detailed-results');
    
    // Hide quiz and submit button
    document.getElementById('quiz-container').classList.add('hidden');
    document.getElementById('submit-container').classList.add('hidden');
    
    // Set score
    scoreDisplay.textContent = `${data.score} / ${data.total}`;
    
    // Set score message
    const percentage = (data.score / data.total) * 100;
    if (percentage === 100) {
        scoreMessage.textContent = 'Perfect! You\'re a cybersecurity expert!';
    } else if (percentage >= 80) {
        scoreMessage.textContent = 'Great job! You have excellent cybersecurity awareness!';
    } else if (percentage >= 60) {
        scoreMessage.textContent = 'Good effort! Keep learning to improve your skills.';
    } else if (percentage >= 40) {
        scoreMessage.textContent = 'Not bad, but there\'s room for improvement.';
    } else {
        scoreMessage.textContent = 'Keep practicing! Cybersecurity awareness is important.';
    }
    
    // Clear previous detailed results
    detailedResults.innerHTML = '';
    
    // Create result items
    data.results.forEach((result, index) => {
        const resultItem = createResultItem(result, index);
        detailedResults.appendChild(resultItem);
    });
    
    // Show results
    resultsContainer.classList.remove('hidden');
    resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * Create a result item element
 */
function createResultItem(result, index) {
    const template = document.getElementById('result-template');
    const clone = template.content.cloneNode(true);
    
    const resultItem = clone.querySelector('.result-item');
    const resultIcon = clone.querySelector('.result-icon');
    const resultQuestion = clone.querySelector('.result-question');
    const resultUserAnswer = clone.querySelector('.result-user-answer');
    const resultCorrectAnswer = clone.querySelector('.result-correct-answer');
    const resultExplanation = clone.querySelector('.result-explanation');
    
    // Set icon (checkmark or X)
    if (result.is_correct) {
        resultIcon.innerHTML = `
            <svg class="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
        `;
    } else {
        resultIcon.innerHTML = `
            <svg class="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
        `;
    }
    
    // Set question
    resultQuestion.textContent = `Question ${index + 1}: ${result.question}`;
    
    // Set user answer
    const userAnswerText = result.options[result.user_answer];
    resultUserAnswer.innerHTML = `<span class="font-semibold">Your answer:</span> ${userAnswerText}`;
    if (!result.is_correct) {
        resultUserAnswer.classList.add('text-red-400');
    }
    
    // Set correct answer
    const correctAnswerText = result.options[result.correct_answer];
    resultCorrectAnswer.innerHTML = `<span class="font-semibold">Correct answer:</span> ${correctAnswerText}`;
    
    // Set explanation
    resultExplanation.textContent = result.explanation;
    
    return resultItem;
}

// ==================== SMOOTH SCROLL FOR NAVIGATION ====================

/**
 * Add smooth scrolling to all navigation links
 */
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});