const display = document.getElementById("display");
const exprDisplay = document.getElementById("expression");
const historyList = document.getElementById("historyList");

let displayValue = "0";
let expression = "";
let lastWasEquals = false;
let memory = 0;
let history = [];

function updateDisplay() {
  display.textContent = displayValue;
  exprDisplay.textContent = expression;
}

function addToHistory(expr, result) {
  history.unshift({ expr, result });
  history = history.slice(0, 5);
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = "";
  history.forEach((h) => {
    const row = document.createElement("div");
    row.className = "history-row";
    row.innerHTML = `<span>${h.expr}</span><span>= ${h.result}</span>`;
    historyList.appendChild(row);
  });
}

function inputDigit(d) {
  if (lastWasEquals) {
    displayValue = d;
    expression = "";
    lastWasEquals = false;
  } else if (displayValue === "0") displayValue = d;
  else displayValue += d;
  updateDisplay();
}

function inputDot() {
  if (lastWasEquals) {
    displayValue = "0.";
    expression = "";
    lastWasEquals = false;
  } else if (!displayValue.includes(".")) displayValue += ".";
  updateDisplay();
}

function handleOperator(op) {
  if (lastWasEquals) {
    expression = displayValue + op;
    lastWasEquals = false;
    displayValue = "0";
    updateDisplay();
    return;
  }

  if (expression !== "") {
    const lastChar = expression.slice(-1);
    if (["+", "-", "*", "/"].includes(lastChar)) {
      expression = expression.slice(0, -1) + op;
      updateDisplay();
      return;
    }
  }

  expression += displayValue + op;
  displayValue = "0";
  updateDisplay();
}

function clearAll() {
  displayValue = "0";
  expression = "";
  lastWasEquals = false;
  updateDisplay();
}

function clearEntry() {
  displayValue = "0";
  updateDisplay();
}

function backspace() {
  if (displayValue.length <= 1) displayValue = "0";
  else displayValue = displayValue.slice(0, -1);
  updateDisplay();
}

function evaluateExpression(exprStr) {
  try {
    const result = Function(`return (${exprStr})`)();
    if (!isFinite(result)) return "Error";
    return +result.toFixed(12);
  } catch {
    return "Error";
  }
}

function handleEquals() {
  let fullExpr = expression + displayValue;

  const result = evaluateExpression(fullExpr);

  if (result === "Error") {
    displayValue = "Error";
    expression = "";
    updateDisplay();
    lastWasEquals = true;
    return;
  }

  displayValue = String(result);
  addToHistory(fullExpr, displayValue);
  expression = "";
  lastWasEquals = true;
  updateDisplay();
}

function memoryClear() { memory = 0; }
function memoryRecall() { displayValue = String(memory); updateDisplay(); }
function memoryAdd() { memory += parseFloat(displayValue) || 0; }
function memorySub() { memory -= parseFloat(displayValue) || 0; }

document.addEventListener("click", (e) => {
  const btn = e.target;
  if (btn.dataset.val) {
    const v = btn.dataset.val;
    if (v === ".") inputDot();
    else inputDigit(v);
  }

  if (btn.dataset.act) {
    switch (btn.dataset.act) {
      case "C": clearAll(); break;
      case "CE": clearEntry(); break;
      case "BACK": backspace(); break;
      case "EQUALS": handleEquals(); break;
      case "MC": memoryClear(); break;
      case "MR": memoryRecall(); break;
      case "M+": memoryAdd(); break;
      case "M-": memorySub(); break;
    }
  }
});

document.addEventListener("keydown", (e) => {
  const key = e.key;

  if (!isNaN(key)) inputDigit(key);
  else if (key === ".") inputDot();
  else if (["+", "-", "*", "/"].includes(key)) handleOperator(key);
  else if (key === "Enter") handleEquals();
  else if (key === "Backspace") backspace();
  else if (key === "Escape") clearAll();

  updateDisplay();
});

updateDisplay();