// USD per 1M standard text tokens. Checked against official pricing pages on 2026-12-09.
const models = [
  { provider: 'OpenAI', name: 'GPT-5.4 mini', inputPrice: 0.75, outputPrice: 4.5, checked: '2026-12-09', source: 'https://platform.openai.com/docs/pricing' },
  { provider: 'OpenAI', name: 'GPT-5.4', inputPrice: 2.5, outputPrice: 15, checked: '2026-12-09', source: 'https://platform.openai.com/docs/pricing' },
  { provider: 'Anthropic', name: 'Claude Sonnet 4.6', inputPrice: 3, outputPrice: 15, checked: '2026-12-09', source: 'https://platform.claude.com/docs/en/about-claude/pricing' }
];

const form = document.querySelector('#calculator');
const cards = document.querySelector('#cards');
const sources = document.querySelector('#sources');
const error = document.querySelector('#form-error');
const summary = document.querySelector('#volume-summary');
const sourceStatus = document.querySelector('#source-status');
const chart = document.querySelector('#chart');
const insight = document.querySelector('#insight');
const budgetSummary = document.querySelector('#budget-summary');
const shareStatus = document.querySelector('#share-status');
const formula = document.querySelector('#formula');
let period = 'month';
const presets = { prototype: [1000, 800, 300], startup: [10000, 1500, 500], scale: [100000, 2000, 800] };
const integer = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });

function readNumber(id) {
  const raw = document.getElementById(id).value.trim();
  if (raw === '') return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function readBudget() {
  const raw = document.querySelector('#budget').value.trim();
  if (raw === '') return { value: null, valid: true };
  const value = Number(raw);
  return { value, valid: Number.isFinite(value) && value >= 0 && value <= 1e12 };
}

function render() {
  const requests = readNumber('requests');
  const input = readNumber('inputTokens');
  const output = readNumber('outputTokens');
  const budget = readBudget();
  const valid = requests !== null && input !== null && output !== null && budget.valid && Number.isSafeInteger(requests * input) && Number.isSafeInteger(requests * output);
  error.hidden = valid;
  error.textContent = valid ? '' : 'Enter valid non-negative usage and budget values.';
  if (!valid) { cards.replaceChildren(); chart.replaceChildren(); summary.textContent = ''; insight.textContent = ''; budgetSummary.textContent = ''; return; }
  const inputTotal = requests * input;
  const outputTotal = requests * output;
  summary.textContent = `${integer.format(inputTotal)} input · ${integer.format(outputTotal)} output tokens`;
  const multiplier = period === 'year' ? 12 : 1;
  formula.textContent = `Formula: (monthly input tokens × input price + monthly output tokens × output price) ÷ 1,000,000${period === 'year' ? ' × 12 for annual estimates' : ''}.`;
  const costs = models.map(model => ({...model, inputCost: inputTotal * model.inputPrice * multiplier / 1e6, outputCost: outputTotal * model.outputPrice * multiplier / 1e6}));
  const best = Math.min(...costs.map(model => model.inputCost + model.outputCost));
  const highest = Math.max(...costs.map(model => model.inputCost + model.outputCost));
  const monthlyFits = budget.value === null ? [] : costs.filter(model => (model.inputCost + model.outputCost) / multiplier <= budget.value);
  budgetSummary.textContent = budget.value === null ? '' : `${monthlyFits.length} of ${models.length} models fit your ${money.format(budget.value)} monthly budget.`;
  insight.textContent = `The lowest listed estimate is ${money.format(best)} per ${period === 'year' ? 'year' : 'month'}; the range across these models is ${money.format(highest - best)}.`;
  cards.replaceChildren();
  chart.replaceChildren();
  for (const model of costs) {
    const card = document.createElement('article');
    card.className = `card${model.inputCost + model.outputCost === best ? ' best' : ''}`;
    card.innerHTML = `<p class="provider"></p><h3 class="model"></h3><div class="price"></div><span class="per"></span><div class="breakdown">Input: <strong class="input-cost"></strong> · Output: <strong class="output-cost"></strong><br>List price / 1M tokens: <strong class="rates"></strong></div>`;
    card.querySelector('.provider').textContent = model.provider;
    card.querySelector('.model').textContent = model.name;
    card.querySelector('.price').textContent = money.format(model.inputCost + model.outputCost);
    card.querySelector('.per').textContent = `Estimated ${period === 'year' ? 'annual' : 'monthly'} total`;
    card.querySelector('.input-cost').textContent = money.format(model.inputCost);
    card.querySelector('.output-cost').textContent = money.format(model.outputCost);
    card.querySelector('.rates').textContent = `${money.format(model.inputPrice)} in / ${money.format(model.outputPrice)} out`;
    if (budget.value !== null) {
      const monthlyCost = (model.inputCost + model.outputCost) / multiplier;
      const budgetTag = document.createElement('p');
      budgetTag.className = `budget-tag ${monthlyCost <= budget.value ? 'fits' : 'over'}`;
      budgetTag.textContent = monthlyCost <= budget.value ? 'Within monthly budget' : 'Over monthly budget';
      card.append(budgetTag);
    }
    if (model.inputCost + model.outputCost === best) {
      const badge = document.createElement('span'); badge.className = 'badge'; badge.textContent = 'LOWEST ESTIMATE'; card.prepend(badge);
    }
    cards.append(card);
    const row = document.createElement('div'); row.className = 'chart-row';
    const label = document.createElement('span'); label.textContent = model.name;
    const track = document.createElement('div'); track.className = 'chart-track';
    const bar = document.createElement('div'); bar.className = 'chart-bar'; bar.style.width = `${highest ? (model.inputCost + model.outputCost) / highest * 100 : 0}%`;
    const value = document.createElement('strong'); value.textContent = money.format(model.inputCost + model.outputCost);
    track.append(bar); row.append(label, track, value); chart.append(row);
  }
  sourceStatus.textContent = `Prices checked: ${models[0].checked}`;
  sources.replaceChildren();
  for (const model of models) {
    const item = document.createElement('li');
    const link = document.createElement('a'); link.href = model.source; link.textContent = `${model.provider} official pricing`; link.target = '_blank'; link.rel = 'noopener noreferrer';
    item.append(`${model.name}: `, link); sources.append(item);
  }
}

form.addEventListener('input', event => {
  if (['requests', 'inputTokens', 'outputTokens'].includes(event.target.id)) {
    document.querySelectorAll('[data-preset]').forEach(item => item.setAttribute('aria-pressed', 'false'));
  }
  render();
});
document.querySelectorAll('[data-preset]').forEach(button => button.addEventListener('click', () => {
  ['requests', 'inputTokens', 'outputTokens'].forEach((id, index) => { document.getElementById(id).value = presets[button.dataset.preset][index]; });
  document.querySelectorAll('[data-preset]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  render();
}));
document.querySelectorAll('[data-period]').forEach(button => button.addEventListener('click', () => {
  period = button.dataset.period;
  document.querySelectorAll('[data-period]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  render();
}));
const params = new URLSearchParams(location.search);
for (const id of ['requests', 'inputTokens', 'outputTokens', 'budget']) {
  if (params.has(id)) document.getElementById(id).value = params.get(id);
}
if (params.get('period') === 'year') {
  period = 'year';
  document.querySelectorAll('[data-period]').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.period === 'year')));
}
document.querySelector('#share').addEventListener('click', async () => {
  const state = new URLSearchParams();
  for (const id of ['requests', 'inputTokens', 'outputTokens', 'budget']) {
    const value = document.getElementById(id).value.trim();
    if (value !== '') state.set(id, value);
  }
  state.set('period', period);
  const url = `${location.origin}${location.pathname}?${state}`;
  try { await navigator.clipboard.writeText(url); shareStatus.textContent = 'Link copied.'; }
  catch { shareStatus.textContent = 'Copy unavailable in this browser.'; }
});
render();
