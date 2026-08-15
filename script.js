(function () {
    const expressionEl = document.getElementById('expression');
    const resultEl = document.getElementById('result');
    const buttons = document.querySelectorAll('.btn');
    const degreesCheckbox = document.getElementById('degrees');

    let expr = '';
    let memory = 0;

    function updateDisplay() {
        expressionEl.textContent = expr || '0';
        try {
            const r = safeEval(expr);
            resultEl.textContent = (r === undefined || r === null || isNaN(r)) ? '—' : String(floatFormat(r));
        } catch (e) {
            resultEl.textContent = 'Error';
        }
    }

    function floatFormat(n) {
        if (!isFinite(n)) return n;
        if (Math.abs(n) < 1e-6) return 0;
        return Math.round((n + Number.EPSILON) * 1e12) / 1e12;
    }

    function push(val) {
        expr += val;
        updateDisplay();
    }

    function clearAll() { expr = ''; updateDisplay(); }
    function back() { expr = expr.slice(0, -1); updateDisplay(); }

    function evaluate() {
        try {
            const r = safeEval(expr);
            expr = String(r);
            updateDisplay();
        } catch (e) {
            resultEl.textContent = 'Error';
        }
    }

    function safeEval(input) {
        if (!input) return 0;
        let sanitized = String(input);
        sanitized = sanitized.replace(/\^/g, '**');
        // convert percentage like 50% => (50*0.01)
        sanitized = sanitized.replace(/(\d+(?:\.\d+)?)%/g, '($1*0.01)');

        // allow only certain characters (digits, operators, letters, parentheses, dot, comma, spaces)
        if (/[^0-9+\-*/().,%\s\w\*\^]/.test(sanitized)) throw new Error('Invalid characters');

        const deg = degreesCheckbox.checked;

        // helper wrappers
        const helpers = {
            sin: (x) => deg ? Math.sin(x * Math.PI / 180) : Math.sin(x),
            cos: (x) => deg ? Math.cos(x * Math.PI / 180) : Math.cos(x),
            tan: (x) => deg ? Math.tan(x * Math.PI / 180) : Math.tan(x),
            asin: (x) => deg ? Math.asin(x) * 180 / Math.PI : Math.asin(x),
            acos: (x) => deg ? Math.acos(x) * 180 / Math.PI : Math.acos(x),
            atan: (x) => deg ? Math.atan(x) * 180 / Math.PI : Math.atan(x),
            sqrt: Math.sqrt,
            pow: Math.pow,
            abs: Math.abs,
            ln: Math.log,
            log: (x) => Math.log10 ? Math.log10(x) : Math.log(x) / Math.LN10,
            exp: Math.exp,
            PI: Math.PI,
            E: Math.E
        };

        // create function with helpers in scope
        const names = Object.keys(helpers);
        const args = names.join(',');
        const vals = names.map(n => helpers[n]);

        const fnBody = 'return (' + sanitized + ');';
        const func = new Function(args, fnBody);
        return func.apply(null, vals);
    }

    buttons.forEach(b => {
        b.addEventListener('click', () => {
            const v = b.dataset.value;
            const action = b.dataset.action;
            if (action) {
                if (action === 'clear') clearAll();
                else if (action === 'back') back();
                else if (action === 'equals') evaluate();
                else if (action === 'mem-clear') { memory = 0; }
                else if (action === 'mem-recall') { expr += String(memory); updateDisplay(); }
                else if (action === 'mem-add') { memory += Number(resultEl.textContent) || 0; }
                else if (action === 'mem-sub') { memory -= Number(resultEl.textContent) || 0; }
            } else if (v) {
                push(v);
            }
        });
    });

    // keyboard support
    window.addEventListener('keydown', (e) => {
        if (e.key >= '0' && e.key <= '9') { push(e.key); e.preventDefault(); }
        else if ('+-*/().%'.includes(e.key)) { push(e.key); e.preventDefault(); }
        else if (e.key === 'Enter') { evaluate(); e.preventDefault(); }
        else if (e.key === 'Backspace') { back(); e.preventDefault(); }
        else if (e.key === 'Escape') { clearAll(); }
        else if (e.key === '^') { push('^'); }
        else if (e.key === '.') { push('.'); }
        else {
            // support function shortcuts: s=sin, c=cos, t=tan, l=ln
            const map = { s: 'sin(', c: 'cos(', t: 'tan(', l: 'log(' };
            const k = e.key.toLowerCase();
            if (map[k]) { push(map[k]); e.preventDefault(); }
        }
    });

    // initial
    updateDisplay();
})();