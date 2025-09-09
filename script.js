class TypingTrainer {
    constructor() {
        this.words = [];
        this.currentWordIndex = 0;
        this.correctWords = 0;
        this.incorrectWords = 0;
        this.totalChars = 0;
        this.startTime = 0;
        this.timerInterval = null;
        this.isPlaying = false;

        this.initializeElements();
        this.loadWords();
        this.bindEvents();
    }

    initializeElements() {
        this.elements = {
            languageSelect: document.getElementById('languageSelect'),
            timeSelect: document.getElementById('timeSelect'),
            startBtn: document.getElementById('startBtn'),
            gameArea: document.querySelector('.game-area'),
            results: document.querySelector('.results'),
            timer: document.getElementById('timer'),
            wordsCount: document.getElementById('wordsCount'),
            speed: document.getElementById('speed'),
            accuracy: document.getElementById('accuracy'),
            currentWord: document.getElementById('currentWord'),
            wordInput: document.getElementById('wordInput'),
            inputStatus: document.getElementById('inputStatus'),
            nextWords: document.getElementById('nextWords'),
            resultSpeed: document.getElementById('resultSpeed'),
            resultAccuracy: document.getElementById('resultAccuracy'),
            resultWords: document.getElementById('resultWords'),
            correctWords: document.getElementById('correctWords'),
            incorrectWords: document.getElementById('incorrectWords'),
            totalChars: document.getElementById('totalChars'),
            restartBtn: document.getElementById('restartBtn')
        };
    }

    async loadWords() {
        try {
            const response = await fetch('words.json');
            this.allWords = await response.json();
        } catch (error) {
            console.error('Error loading words:', error);
        }
    }

    bindEvents() {
        this.elements.startBtn.addEventListener('click', () => this.startGame());
        this.elements.wordInput.addEventListener('input', (e) => this.checkInput(e));
        this.elements.restartBtn.addEventListener('click', () => this.restartGame());
    }

    startGame() {
        const language = this.elements.languageSelect.value;
        const time = parseInt(this.elements.timeSelect.value);
        
        this.words = this.shuffleArray([...this.allWords[language]]).slice(0, 50);
        this.currentWordIndex = 0;
        this.correctWords = 0;
        this.incorrectWords = 0;
        this.totalChars = 0;
        this.isPlaying = true;

        this.elements.gameArea.classList.remove('hidden');
        this.elements.results.classList.add('hidden');
        document.querySelector('.settings').classList.add('hidden');

        this.displayCurrentWord();
        this.showNextWords();
        this.elements.wordInput.value = '';
        this.elements.wordInput.focus();

        // Устанавливаем начальное значение таймера
        this.elements.timer.textContent = time;
        this.startTimer(time);
    }

    startTimer(time) {
        this.startTime = Date.now();
        let remainingTime = time;

        this.timerInterval = setInterval(() => {
            remainingTime--;
            this.elements.timer.textContent = remainingTime;

            if (remainingTime <= 0) {
                this.endGame();
            }
        }, 1000);
    }

    checkInput(e) {
        if (!this.isPlaying) return;

        const input = e.target.value;
        const currentWord = this.words[this.currentWordIndex];

        if (input === currentWord) {
            this.handleCorrectInput();
        } else if (currentWord.startsWith(input)) {
            this.elements.inputStatus.textContent = '';
            this.elements.inputStatus.className = 'input-status';
        } else {
            this.elements.inputStatus.textContent = 'Неверно!';
            this.elements.inputStatus.className = 'input-status incorrect';
        }
    }

    handleCorrectInput() {
        this.correctWords++;
        this.totalChars += this.words[this.currentWordIndex].length;
        
        this.elements.inputStatus.textContent = 'Правильно! ✓';
        this.elements.inputStatus.className = 'input-status correct';

        this.elements.wordInput.value = '';
        this.currentWordIndex++;

        if (this.currentWordIndex >= this.words.length) {
            this.words = this.shuffleArray([...this.words]);
            this.currentWordIndex = 0;
        }

        this.updateStats();
        this.displayCurrentWord();
        this.showNextWords();
    }

    updateStats() {
        const elapsedTime = (Date.now() - this.startTime) / 1000;
        const minutes = elapsedTime / 60;
        const speed = Math.round(this.totalChars / minutes);
        const accuracy = Math.round((this.correctWords / (this.correctWords + this.incorrectWords)) * 100);

        this.elements.wordsCount.textContent = this.correctWords;
        this.elements.speed.textContent = speed;
        this.elements.accuracy.textContent = isNaN(accuracy) ? 100 : accuracy;
    }

    displayCurrentWord() {
        this.elements.currentWord.textContent = this.words[this.currentWordIndex];
    }

    showNextWords() {
        const nextWords = this.words.slice(this.currentWordIndex + 1, this.currentWordIndex + 6);
        this.elements.nextWords.innerHTML = nextWords.map(word => 
            `<span>${word}</span>`
        ).join('');
    }

    endGame() {
        this.isPlaying = false;
        clearInterval(this.timerInterval);

        const elapsedTime = (Date.now() - this.startTime) / 1000;
        const minutes = elapsedTime / 60;
        const speed = Math.round(this.totalChars / minutes);
        const accuracy = Math.round((this.correctWords / (this.correctWords + this.incorrectWords)) * 100);

        this.elements.resultSpeed.textContent = speed;
        this.elements.resultAccuracy.textContent = accuracy;
        this.elements.resultWords.textContent = this.correctWords;
        this.elements.correctWords.textContent = this.correctWords;
        this.elements.incorrectWords.textContent = this.incorrectWords;
        this.elements.totalChars.textContent = this.totalChars;

        this.elements.gameArea.classList.add('hidden');
        this.elements.results.classList.remove('hidden');
    }

    restartGame() {
        this.elements.results.classList.add('hidden');
        document.querySelector('.settings').classList.remove('hidden');
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    new TypingTrainer();
});