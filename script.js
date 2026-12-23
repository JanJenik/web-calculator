'use strict';
/* Kalkulačka: + - * /, závorky, desetinná čísla. Výraz počítá vlastní parser (bez eval). */

const PRIORITY = { '+': 1, '-': 1, '*': 2, '/': 2 };

/** Spočítá výraz. Při chybném zápisu nebo dělení nulou vyhodí Error s českou zprávou. */
function calculate(expr) {
  const tokens = expr.match(/\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|[-+*/()]/gi) || [];
  if (!tokens.length || tokens.join('') !== expr.replace(/\s/g, '')) throw new Error('Chybný výraz');
  let i = 0;

  function unary() {
    const t = tokens[i++];
    if (t === '-') return -unary();
    if (t === '+') return unary();
    if (t === '(') {
      const v = binary(1);
      if (tokens[i++] !== ')') throw new Error('Chybí závorka');
      return v;
    }
    if (t === undefined || !/^[\d.]/.test(t)) throw new Error('Chybný výraz');
    return Number(t);
  }

  function binary(min) {
    let left = unary();
    while (PRIORITY[tokens[i]] >= min) {
      const op = tokens[i++];
      const right = binary(PRIORITY[op] + 1);
      if (op === '+') left += right;
      else if (op === '-') left -= right;
      else if (op === '*') left *= right;
      else {
        if (right === 0) throw new Error('Nelze dělit nulou');
        left /= right;
      }
    }
    return left;
  }

  const result = binary(1);
  if (i !== tokens.length) throw new Error('Chybný výraz');
  if (!Number.isFinite(result)) throw new Error('Příliš velké číslo');
  return Number(result.toPrecision(12)); // skryje zaokrouhlení typu 0.1 + 0.2
}

/** Přidá znak k výrazu; nesmyslné pokračování ignoruje, operátor na konci nahradí. */
function append(expr, ch) {
  const last = expr.slice(-1);
  if (/[-+*/]/.test(ch)) {
    if (expr === '' || last === '(') return ch === '-' ? expr + ch : expr;
    if (/[-+*/]/.test(last)) {
      const base = expr.replace(/[-+*/]+$/, '');
      if (ch === '-' && /[*/]$/.test(expr)) return expr + ch; // 5*-3
      return base === '' || base.endsWith('(') ? (ch === '-' ? base + ch : expr) : base + ch;
    }
    return expr + ch;
  }
  if (ch === '.') {
    const number = expr.match(/[\d.]*$/)[0];
    if (number.includes('.')) return expr;
    if (last === ')') return expr + '*0.';
    return expr + (number === '' ? '0.' : '.');
  }
  if (ch === '(') return expr + (/[\d.)]/.test(last) ? '*(' : '(');
  if (ch === ')') {
    const open = expr.split('(').length - expr.split(')').length;
    return open > 0 && /[\d.)]/.test(last) ? expr + ch : expr;
  }
  return expr + (last === ')' ? '*' : '') + ch;
}

if (typeof document !== 'undefined') {
  const display = document.getElementById('display');
  let expr = '';
  let finished = false; // na displeji je výsledek: číslice začne nový výpočet, operátor naváže

  const show = (text) => {
    display.value = text;
    display.scrollLeft = display.scrollWidth;
  };

  function input(ch) {
    if (finished && /[\d.(]/.test(ch)) expr = '';
    finished = false;
    expr = append(expr, ch);
    show(expr);
  }

  const actions = {
    clear() { expr = ''; finished = false; show(''); },
    back() {
      expr = finished ? '' : expr.slice(0, -1);
      finished = false;
      show(expr);
    },
    equals() {
      if (!expr) return;
      try {
        expr = String(calculate(expr));
        show(expr);
      } catch (e) {
        expr = '';
        show(e.message);
      }
      finished = true;
    },
  };

  document.querySelector('.buttons').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.action) actions[b.dataset.action]();
    else input(b.dataset.value);
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key === ',' ? '.' : e.key;
    if (/^[\d.()+\-*/]$/.test(key)) input(key);
    else if (key === 'Enter' || key === '=') actions.equals();
    else if (key === 'Backspace') actions.back();
    else if (key === 'Escape' || key === 'Delete') actions.clear();
    else return;
    e.preventDefault(); // Enter jinak znovu stiskne tlačítko, "/" otevře hledání
  });
}

if (typeof module !== 'undefined') module.exports = { calculate, append };
