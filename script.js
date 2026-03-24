class Calculator {
    constructor() {
        this.displayEl = document.getElementById('display');
        this.historyEl = document.getElementById('history');
        this.container = document.getElementById('calculator');

        this.currentValue = '0';
        this.previousValue = '';
        this.operator = null;
        this.shouldReset = false;
        this.lastResult = null;
        this.memory = 0;
        this.isSecondMode = false;
        this.angleMode = 'Deg'; // 'Deg' or 'Rad'
        this.mode = 'standard'; // 'standard' or 'scientific'

        this.init();
    }

    init() {
        // 버튼 이벤트
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleButton(btn));
        });

        // 키보드
        document.addEventListener('keydown', e => this.handleKey(e));

        // 스와이프로 모드 전환
        this.setupSwipe();

        // 시계
        this.updateClock();
        setInterval(() => this.updateClock(), 1000);

        // 디스플레이 스와이프 (백스페이스)
        this.setupDisplaySwipe();

        this.render();
    }

    // ── 스와이프 제스처로 표준/공학 전환 ──
    setupSwipe() {
        let startX = 0;
        const calc = this.container;

        calc.addEventListener('touchstart', e => {
            startX = e.touches[0].clientX;
        }, { passive: true });

        calc.addEventListener('touchend', e => {
            const dx = e.changedTouches[0].clientX - startX;
            if (Math.abs(dx) > 80) {
                if (dx < 0 && this.mode === 'standard') {
                    this.switchMode('scientific');
                } else if (dx > 0 && this.mode === 'scientific') {
                    this.switchMode('standard');
                }
            }
        }, { passive: true });

        // 데스크톱: 더블클릭으로 모드 전환
        this.displayEl.addEventListener('dblclick', () => {
            this.switchMode(this.mode === 'standard' ? 'scientific' : 'standard');
        });
    }

    switchMode(mode) {
        this.mode = mode;
        const std = document.getElementById('standard-buttons');
        const sci = document.getElementById('scientific-buttons');

        if (mode === 'scientific') {
            std.classList.add('hidden');
            sci.classList.remove('hidden');
            this.container.classList.add('scientific-mode');
        } else {
            std.classList.remove('hidden');
            sci.classList.add('hidden');
            this.container.classList.remove('scientific-mode');
        }
        this.render();
    }

    // ── 디스플레이 스와이프 = 백스페이스 ──
    setupDisplaySwipe() {
        let startX = 0;
        this.displayEl.addEventListener('touchstart', e => {
            startX = e.touches[0].clientX;
            e.stopPropagation();
        }, { passive: true });

        this.displayEl.addEventListener('touchend', e => {
            const dx = Math.abs(e.changedTouches[0].clientX - startX);
            if (dx > 40) {
                this.backspace();
                e.stopPropagation();
            }
        }, { passive: true });
    }

    // ── 버튼 핸들러 ──
    handleButton(btn) {
        const action = btn.dataset.action;

        switch (action) {
            case 'num':
                this.inputNumber(btn.dataset.num);
                break;
            case 'op':
                this.setOperator(btn.dataset.op);
                break;
            case 'equals':
                this.calculate();
                break;
            case 'clear':
                this.clear();
                break;
            case 'toggle-sign':
                this.toggleSign();
                break;
            case 'percent':
                this.percent();
                break;
            case 'sci-fn':
                this.scientificFn(btn.dataset.fn);
                break;
            case 'mc':
                this.memory = 0;
                break;
            case 'mr':
                this.currentValue = this.formatNum(this.memory);
                this.shouldReset = true;
                break;
            case 'm+':
                this.memory += parseFloat(this.currentValue);
                break;
            case 'm-':
                this.memory -= parseFloat(this.currentValue);
                break;
            case 'paren':
                this.inputNumber(btn.dataset.paren);
                break;
        }
        this.render();
    }

    // ── 숫자 입력 ──
    inputNumber(num) {
        if (this.shouldReset) {
            this.currentValue = num === '.' ? '0.' : num;
            this.shouldReset = false;
        } else {
            if (num === '.') {
                if (this.currentValue.includes('.')) return;
                this.currentValue += '.';
            } else if (this.currentValue === '0') {
                this.currentValue = num;
            } else {
                this.currentValue += num;
            }
        }
        // AC → C 전환
        this.updateClearButton();
    }

    // ── 연산자 ──
    setOperator(op) {
        if (this.operator && !this.shouldReset) {
            this.calculate();
        }
        this.previousValue = this.currentValue;
        this.operator = op;
        this.shouldReset = true;
        this.updateHistory();
        this.highlightOperator(op);
    }

    // ── 계산 ──
    calculate() {
        if (!this.operator || this.shouldReset) return;

        const a = parseFloat(this.previousValue);
        const b = parseFloat(this.currentValue);
        let result;

        switch (this.operator) {
            case '+': result = a + b; break;
            case '-': result = a - b; break;
            case '*': result = a * b; break;
            case '/': result = b !== 0 ? a / b : NaN; break;
            case '^': result = Math.pow(a, b); break;
            case 'yroot': result = Math.pow(a, 1 / b); break;
            case 'EE': result = a * Math.pow(10, b); break;
            default: return;
        }

        if (isNaN(result) || !isFinite(result)) {
            this.currentValue = '오류';
            this.shouldReset = true;
        } else {
            this.currentValue = this.formatNum(result);
            this.shouldReset = true;
        }

        this.lastResult = this.currentValue;
        this.operator = null;
        this.previousValue = '';
        this.historyEl.textContent = '';
        this.clearOperatorHighlight();
    }

    // ── 기능 버튼 ──
    clear() {
        if (this.currentValue !== '0' && !this.shouldReset) {
            // C: 현재 입력만 지움
            this.currentValue = '0';
        } else {
            // AC: 전체 초기화
            this.currentValue = '0';
            this.previousValue = '';
            this.operator = null;
            this.shouldReset = false;
            this.historyEl.textContent = '';
            this.clearOperatorHighlight();
        }
        this.updateClearButton();
    }

    toggleSign() {
        const val = parseFloat(this.currentValue);
        if (val !== 0) {
            this.currentValue = this.formatNum(-val);
        }
    }

    percent() {
        const val = parseFloat(this.currentValue);
        if (this.previousValue && this.operator) {
            const prev = parseFloat(this.previousValue);
            this.currentValue = this.formatNum((val * prev) / 100);
        } else {
            this.currentValue = this.formatNum(val / 100);
        }
        this.shouldReset = true;
    }

    backspace() {
        if (this.shouldReset || this.currentValue === '오류') return;
        this.currentValue = this.currentValue.slice(0, -1) || '0';
        this.render();
    }

    // ── 공학용 함수 ──
    scientificFn(fn) {
        const val = parseFloat(this.currentValue);

        // 2nd 모드 전환
        if (fn === '2nd') {
            this.isSecondMode = !this.isSecondMode;
            this.update2ndLabels();
            return;
        }

        // Rad/Deg 전환
        if (fn === 'Rad') {
            this.angleMode = this.angleMode === 'Deg' ? 'Rad' : 'Deg';
            this.updateAngleLabel();
            return;
        }

        // 2nd 모드일 때 대체 함수
        if (this.isSecondMode) {
            const altResult = this.secondFn(fn, val);
            if (altResult !== undefined) {
                this.currentValue = this.formatNum(altResult);
                this.shouldReset = true;
                return;
            }
        }

        // 이항 연산자
        if (fn === 'x^y') {
            this.setOperator('^');
            return;
        }
        if (fn === 'yroot') {
            this.setOperator('yroot');
            return;
        }
        if (fn === 'EE') {
            this.setOperator('EE');
            return;
        }

        // 단항 함수
        let result;
        switch (fn) {
            case 'x^2': result = val * val; break;
            case 'x^3': result = val * val * val; break;
            case 'e^x': result = Math.exp(val); break;
            case '10^x': result = Math.pow(10, val); break;
            case '1/x': result = val !== 0 ? 1 / val : NaN; break;
            case 'sqrt': result = val >= 0 ? Math.sqrt(val) : NaN; break;
            case 'cbrt': result = Math.cbrt(val); break;
            case 'ln': result = val > 0 ? Math.log(val) : NaN; break;
            case 'log10': result = val > 0 ? Math.log10(val) : NaN; break;
            case 'n!': result = (val >= 0 && Number.isInteger(val)) ? this.factorial(val) : NaN; break;
            case 'sin': result = Math.sin(this.toCalcAngle(val)); break;
            case 'cos': result = Math.cos(this.toCalcAngle(val)); break;
            case 'tan': result = Math.tan(this.toCalcAngle(val)); break;
            case 'sinh': result = Math.sinh(val); break;
            case 'cosh': result = Math.cosh(val); break;
            case 'tanh': result = Math.tanh(val); break;
            case 'pi': result = Math.PI; break;
            case 'e': result = Math.E; break;
            case 'Rand': result = Math.random(); break;
            default: return;
        }

        if (result === undefined) return;

        if (isNaN(result) || !isFinite(result)) {
            this.currentValue = '오류';
        } else {
            this.currentValue = this.formatNum(result);
        }
        this.shouldReset = true;
    }

    // 2nd 모드 대체 함수
    secondFn(fn, val) {
        switch (fn) {
            case 'x^2': return Math.sqrt(val >= 0 ? val : NaN);
            case 'x^3': return Math.cbrt(val);
            case 'e^x': return val > 0 ? Math.log(val) : NaN;
            case '10^x': return val > 0 ? Math.log10(val) : NaN;
            case 'sin': return this.fromCalcAngle(Math.asin(val));
            case 'cos': return this.fromCalcAngle(Math.acos(val));
            case 'tan': return this.fromCalcAngle(Math.atan(val));
            case 'sinh': return Math.asinh(val);
            case 'cosh': return Math.acosh(val);
            case 'tanh': return Math.atanh(val);
            case 'ln': return Math.exp(val);       // e^x
            case 'log10': return Math.pow(10, val); // 10^x
            case 'n!': return undefined; // no 2nd for factorial
            default: return undefined;
        }
    }

    update2ndLabels() {
        const btn2nd = document.querySelector('[data-fn="2nd"]');
        if (btn2nd) {
            btn2nd.classList.toggle('active-2nd', this.isSecondMode);
        }

        const labels = {
            'sin': ['sin', 'sin<sup>-1</sup>'],
            'cos': ['cos', 'cos<sup>-1</sup>'],
            'tan': ['tan', 'tan<sup>-1</sup>'],
            'sinh': ['sinh', 'sinh<sup>-1</sup>'],
            'cosh': ['cosh', 'cosh<sup>-1</sup>'],
            'tanh': ['tanh', 'tanh<sup>-1</sup>'],
            'x^2': ['x<sup>2</sup>', '&radic;x'],
            'x^3': ['x<sup>3</sup>', '<sup>3</sup>&radic;x'],
            'e^x': ['e<sup>x</sup>', 'ln'],
            '10^x': ['10<sup>x</sup>', 'log<sub>10</sub>'],
            'ln': ['ln', 'e<sup>x</sup>'],
            'log10': ['log<sub>10</sub>', '10<sup>x</sup>'],
        };

        for (const [fn, [normal, alt]] of Object.entries(labels)) {
            const el = document.querySelector(`[data-fn="${fn}"]`);
            if (el) {
                el.innerHTML = this.isSecondMode ? alt : normal;
            }
        }
    }

    updateAngleLabel() {
        const btn = document.querySelector('[data-fn="Rad"]');
        if (btn) {
            btn.textContent = this.angleMode === 'Deg' ? 'Rad' : 'Deg';
            btn.classList.toggle('angle-mode', this.angleMode === 'Rad');
        }
    }

    // ── 각도 변환 ──
    toCalcAngle(val) {
        return this.angleMode === 'Deg' ? val * Math.PI / 180 : val;
    }

    fromCalcAngle(val) {
        return this.angleMode === 'Deg' ? val * 180 / Math.PI : val;
    }

    // ── 팩토리얼 ──
    factorial(n) {
        if (n > 170) return Infinity;
        if (n <= 1) return 1;
        let r = 1;
        for (let i = 2; i <= n; i++) r *= i;
        return r;
    }

    // ── 키보드 ──
    handleKey(e) {
        if (e.key >= '0' && e.key <= '9') this.inputNumber(e.key);
        else if (e.key === '.') this.inputNumber('.');
        else if (['+', '-', '*', '/'].includes(e.key)) {
            e.preventDefault();
            this.setOperator(e.key);
        }
        else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); this.calculate(); }
        else if (e.key === 'Backspace') { e.preventDefault(); this.backspace(); }
        else if (e.key === 'Escape') { e.preventDefault(); this.clear(); }
        else if (e.key === '%') { e.preventDefault(); this.percent(); }
        else return;

        this.render();
    }

    // ── 포맷 ──
    formatNum(num) {
        if (typeof num === 'string') return num;
        const rounded = Math.round(num * 1e10) / 1e10;

        if (!isFinite(rounded)) return '오류';

        if (Math.abs(rounded) >= 1e16) {
            return rounded.toExponential(8);
        }

        if (Number.isInteger(rounded)) {
            return rounded.toString();
        }

        return parseFloat(rounded.toPrecision(12)).toString();
    }

    // 천 단위 콤마
    formatDisplay(val) {
        if (val === '오류') return '오류';

        // 과학적 표기법이면 그대로
        if (val.includes('e')) return val;

        const parts = val.split('.');
        const intPart = parts[0];
        const sign = intPart.startsWith('-') ? '-' : '';
        const digits = intPart.replace('-', '');

        const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

        let result = sign + formatted;
        if (parts.length > 1) {
            result += '.' + parts[1];
        }
        return result;
    }

    // ── 렌더 ──
    render() {
        const formatted = this.formatDisplay(this.currentValue);
        this.displayEl.textContent = formatted;

        // 글자 수에 따라 크기 조절
        const len = formatted.replace(/,/g, '').length;
        this.displayEl.classList.remove('shrink-1', 'shrink-2', 'shrink-3');
        if (this.mode === 'scientific') {
            if (len > 8) this.displayEl.classList.add('shrink-1');
            if (len > 11) this.displayEl.classList.add('shrink-2');
            if (len > 14) this.displayEl.classList.add('shrink-3');
        } else {
            if (len > 6) this.displayEl.classList.add('shrink-1');
            if (len > 9) this.displayEl.classList.add('shrink-2');
            if (len > 12) this.displayEl.classList.add('shrink-3');
        }

        this.updateClearButton();
    }

    updateClearButton() {
        document.querySelectorAll('[data-action="clear"]').forEach(btn => {
            btn.textContent = (this.currentValue === '0' || this.shouldReset) ? 'AC' : 'C';
        });
    }

    updateHistory() {
        const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷', '^': '^', 'yroot': 'ʸ√', 'EE': 'E' };
        if (this.operator) {
            this.historyEl.textContent = `${this.formatDisplay(this.previousValue)} ${opSymbols[this.operator] || this.operator}`;
        }
    }

    highlightOperator(op) {
        this.clearOperatorHighlight();
        const currentPanel = this.mode === 'standard'
            ? document.getElementById('standard-buttons')
            : document.getElementById('scientific-buttons');
        const opBtn = currentPanel.querySelector(`.op[data-op="${op}"]`);
        if (opBtn) opBtn.classList.add('active');
    }

    clearOperatorHighlight() {
        document.querySelectorAll('.btn.op.active').forEach(b => b.classList.remove('active'));
    }

    updateClock() {
        const now = new Date();
        const h = now.getHours();
        const m = now.getMinutes().toString().padStart(2, '0');
        document.getElementById('clock').textContent = `${h}:${m}`;
    }
}

// 초기화
document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
});
