class Calculator {
    constructor() {
        this.display = document.getElementById('display');
        this.history = document.getElementById('history');
        this.currentValue = '0';
        this.previousValue = '';
        this.operator = null;
        this.shouldResetDisplay = false;
        this.mode = 'standard';

        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // 모드 전환 버튼
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchMode(e.target.dataset.mode));
        });

        // 숫자 버튼
        document.querySelectorAll('.num-btn').forEach(btn => {
            btn.addEventListener('click', () => this.appendNumber(btn.dataset.num));
        });

        // 연산자 버튼
        document.querySelectorAll('.operator-btn').forEach(btn => {
            btn.addEventListener('click', () => this.setOperator(btn.dataset.op));
        });

        // 함수 버튼 (표준)
        document.querySelectorAll('.function-btn').forEach(btn => {
            btn.addEventListener('click', () => this.executeFunction(btn.dataset.func));
        });

        // 함수 버튼 (공학용)
        document.querySelectorAll('.sci-func-btn').forEach(btn => {
            btn.addEventListener('click', () => this.executeScientificFunction(btn.dataset.func));
        });

        // 등호 버튼
        document.querySelectorAll('[data-func="equals"]').forEach(btn => {
            btn.addEventListener('click', () => this.calculate());
        });

        // 키보드 지원
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    switchMode(mode) {
        this.mode = mode;
        this.reset();

        // UI 업데이트
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`.mode-btn[data-mode="${mode}"]`).classList.add('active');

        const standardButtons = document.getElementById('standard-buttons');
        const scientificButtons = document.getElementById('scientific-buttons');

        if (mode === 'standard') {
            standardButtons.style.display = 'grid';
            scientificButtons.style.display = 'none';
        } else {
            standardButtons.style.display = 'none';
            scientificButtons.style.display = 'grid';
        }
    }

    appendNumber(num) {
        if (this.shouldResetDisplay) {
            this.currentValue = num;
            this.shouldResetDisplay = false;
        } else {
            if (num === '.') {
                if (this.currentValue.includes('.')) return;
                this.currentValue += num;
            } else {
                if (this.currentValue === '0') {
                    this.currentValue = num;
                } else {
                    this.currentValue += num;
                }
            }
        }
        this.updateDisplay();
    }

    setOperator(op) {
        if (this.operator && !this.shouldResetDisplay) {
            this.calculate();
        }
        this.previousValue = this.currentValue;
        this.operator = op;
        this.shouldResetDisplay = true;
        this.updateHistory();
    }

    calculate() {
        if (!this.operator || this.shouldResetDisplay) return;

        const prev = parseFloat(this.previousValue);
        const current = parseFloat(this.currentValue);
        let result;

        switch (this.operator) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '*':
                result = prev * current;
                break;
            case '/':
                result = current !== 0 ? prev / current : 0;
                break;
            default:
                return;
        }

        this.currentValue = this.formatResult(result);
        this.operator = null;
        this.previousValue = '';
        this.shouldResetDisplay = true;
        this.updateDisplay();
        this.history.textContent = '';
    }

    executeFunction(func) {
        switch (func) {
            case 'clear':
                this.reset();
                break;
            case 'toggle-sign':
                const num = parseFloat(this.currentValue);
                this.currentValue = this.formatResult(-num);
                this.updateDisplay();
                break;
            case 'percent':
                const value = parseFloat(this.currentValue);
                if (this.previousValue && this.operator) {
                    const prev = parseFloat(this.previousValue);
                    this.currentValue = this.formatResult((value * prev) / 100);
                } else {
                    this.currentValue = this.formatResult(value / 100);
                }
                this.updateDisplay();
                break;
            case 'backspace':
                if (!this.shouldResetDisplay) {
                    this.currentValue = this.currentValue.toString().slice(0, -1) || '0';
                    this.updateDisplay();
                }
                break;
            case 'equals':
                this.calculate();
                break;
        }
    }

    executeScientificFunction(func) {
        const value = parseFloat(this.currentValue);

        switch (func) {
            case 'sin':
                this.currentValue = this.formatResult(Math.sin(this.toRadians(value)));
                break;
            case 'cos':
                this.currentValue = this.formatResult(Math.cos(this.toRadians(value)));
                break;
            case 'tan':
                this.currentValue = this.formatResult(Math.tan(this.toRadians(value)));
                break;
            case 'asin':
                if (value >= -1 && value <= 1) {
                    this.currentValue = this.formatResult(this.toDegrees(Math.asin(value)));
                }
                break;
            case 'acos':
                if (value >= -1 && value <= 1) {
                    this.currentValue = this.formatResult(this.toDegrees(Math.acos(value)));
                }
                break;
            case 'atan':
                this.currentValue = this.formatResult(this.toDegrees(Math.atan(value)));
                break;
            case 'sqrt':
                if (value >= 0) {
                    this.currentValue = this.formatResult(Math.sqrt(value));
                }
                break;
            case 'cbrt':
                this.currentValue = this.formatResult(Math.cbrt(value));
                break;
            case 'log':
                if (value > 0) {
                    this.currentValue = this.formatResult(Math.log10(value));
                }
                break;
            case 'ln':
                if (value > 0) {
                    this.currentValue = this.formatResult(Math.log(value));
                }
                break;
            case 'factorial':
                if (value >= 0 && Number.isInteger(value)) {
                    this.currentValue = this.formatResult(this.factorial(value));
                }
                break;
            case 'reciprocal':
                if (value !== 0) {
                    this.currentValue = this.formatResult(1 / value);
                }
                break;
            case 'pi':
                this.currentValue = this.formatResult(Math.PI);
                this.shouldResetDisplay = true;
                break;
            case 'e':
                this.currentValue = this.formatResult(Math.E);
                this.shouldResetDisplay = true;
                break;
            case 'exp':
                this.currentValue = this.formatResult(Math.exp(value));
                break;
            case 'exp10':
                this.currentValue = this.formatResult(Math.pow(10, value));
                break;
            case 'pow':
                this.operator = '^';
                this.previousValue = this.currentValue;
                this.shouldResetDisplay = true;
                this.updateHistory();
                return;
        }

        this.shouldResetDisplay = true;
        this.updateDisplay();
    }

    toRadians(degrees) {
        return degrees * (Math.PI / 180);
    }

    toDegrees(radians) {
        return radians * (180 / Math.PI);
    }

    factorial(n) {
        if (n > 170) return Infinity;
        if (n === 0 || n === 1) return 1;
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }

    handleKeyboard(e) {
        if (e.key >= '0' && e.key <= '9') {
            this.appendNumber(e.key);
        } else if (e.key === '.') {
            this.appendNumber('.');
        } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
            e.preventDefault();
            this.setOperator(e.key);
        } else if (e.key === 'Enter' || e.key === '=') {
            e.preventDefault();
            this.calculate();
        } else if (e.key === 'Backspace') {
            e.preventDefault();
            this.executeFunction('backspace');
        } else if (e.key === 'Escape') {
            e.preventDefault();
            this.executeFunction('clear');
        }
    }

    formatResult(num) {
        // 부동소수점 오류 처리
        const rounded = Math.round(num * 100000000) / 100000000;

        // 매우 큰 수는 과학 기수법으로
        if (Math.abs(rounded) >= 1e10) {
            return rounded.toExponential(10);
        }

        // 정수인 경우
        if (Number.isInteger(rounded)) {
            return rounded.toString();
        }

        // 소수는 최대 10자리까지
        return parseFloat(rounded.toPrecision(12)).toString();
    }

    updateDisplay() {
        this.display.value = this.currentValue;
    }

    updateHistory() {
        if (this.operator) {
            this.history.textContent = `${this.previousValue} ${this.operator}`;
        } else {
            this.history.textContent = '';
        }
    }

    reset() {
        this.currentValue = '0';
        this.previousValue = '';
        this.operator = null;
        this.shouldResetDisplay = false;
        this.updateDisplay();
        this.history.textContent = '';
    }
}

// 초기화
document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
});
