// Official prices are added only after source verification.
const models = [];

const form = document.querySelector('#calculator');
const cards = document.querySelector('#cards');
const sources = document.querySelector('#sources');
const error = document.querySelector('#form-error');
const summary = document.querySelector('#volume-summary');
const sourceStatus = document.querySelector('#source-status');
const integer = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });

function readNumber(id) {
  const value = Number(document.getElementById(id).value);
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function render() {
  const requests = readNumber('requests');
  const input = readNumber('inputTokens');
  const output = readNumber('outputTokens');
  const valid = requests !== null && input !== null && output !== null;
  error.hidden = valid;
  error.textContent = valid ? '' : 'Enter non-negative whole numbers in all three fields.';
  if (!valid) { cards.replaceChildren(); summary.textContent = ''; return; }
  const inputTotal = requests * input;
  const outputTotal = requests * output;
  summary.textContent = `${integer.format(inputTotal)} input · ${integer.format(outputTotal)} output tokens`;
  if (!models.length) {
    cards.innerHTML = '<p class="section-note">Checking official prices before publishing estimates.</p>';
    sourceStatus.textContent = 'Pricing verification in progress.';
    return;
  }
  const costs = models.map(model => ({...model, inputCost: inputTotal * model.inputPrice / 1e6, outputCost: outputTotal * model.outputPrice / 1e6}));
  const best = Math.min(...costs.map(model => model.inputCost + model.outputCost));
  cards.replaceChildren();
  for (const model of costs) {
    const card = document.createElement('article');
    card.className = `card${model.inputCost + model.outputCost === best ? ' best' : ''}`;
    card.innerHTML = `<p class="provider"></p><h3 class="model"></h3><div class="price"></div><span class="per">Estimated monthly total</span><div class="breakdown">Input: <strong class="input-cost"></strong> · Output: <strong class="output-cost"></strong><br>List price / 1M tokens: <strong class="rates"></strong></div>`;
    card.querySelector('.provider').textContent = model.provider;
    card.querySelector('.model').textContent = model.name;
    card.querySelector('.price').textContent = money.format(model.inputCost + model.outputCost);
    card.querySelector('.input-cost').textContent = money.format(model.inputCost);
    card.querySelector('.output-cost').textContent = money.format(model.outputCost);
    card.querySelector('.rates').textContent = `${money.format(model.inputPrice)} in / ${money.format(model.outputPrice)} out`;
    if (model.inputCost + model.outputCost === best) {
      const badge = document.createElement('span'); badge.className = 'badge'; badge.textContent = 'LOWEST ESTIMATE'; card.prepend(badge);
    }
    cards.append(card);
  }
  sourceStatus.textContent = `Prices checked: ${models[0].checked}`;
  sources.replaceChildren();
  for (const model of models) {
    const item = document.createElement('li');
    const link = document.createElement('a'); link.href = model.source; link.textContent = `${model.provider} official pricing`; link.target = '_blank'; link.rel = 'noopener noreferrer';
    item.append(`${model.name}: `, link); sources.append(item);
  }
}

form.addEventListener('input', render);
render();
