import { compareQuote, volume, type Item } from './cargo';
import { element, format, handoffKey, message, metrics, palletResult, readItem, readPallet, readQuote, setFields } from './controls';

const form = element<HTMLFormElement>(document, '[data-calculator]');
const results = element(document, '[data-result]');
const status = element(form, '[data-message]');
const handoff = element<HTMLButtonElement>(document, '[data-handoff]');
let carton: Item | undefined;

function invalidate() {
  carton = undefined;
  handoff.disabled = true;
  results.textContent = 'Calculate again to use the current measurements.';
}

function calculate() {
  if (!form.reportValidity()) return;
  try {
    const item = readItem(form);
    const base = volume(item);
    switch (form.dataset.calculator) {
      case 'pallet':
        results.replaceChildren(...palletResult(readPallet(element(form, '[data-pallet]'), item)));
        break;
      case 'dimensional-weight': {
        const quote = readQuote(element(form, '[data-quote]'));
        const result = compareQuote([item], quote);
        results.replaceChildren(metrics([
          ['Actual weight', `${format(result.actual)} ${result.unit}`],
          ['Dimensional weight', `${format(result.dimensional)} ${result.unit}`],
          ['Chargeable weight', `${format(result.chargeable)} ${result.unit}`],
        ]));
        break;
      }
      default:
        results.replaceChildren(metrics([
          ['Volume per carton', `${format(base.pieceM3)} m³`], ['Total volume', `${format(base.totalM3)} m³`],
          ['Total cubic feet', `${format(base.totalM3 / 0.028316846592)} ft³`],
        ]));
    }
    carton = item;
    handoff.disabled = false;
    status.textContent = 'Calculation updated.';
  } catch (error) {
    invalidate();
    status.textContent = message(error);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  calculate();
});
form.addEventListener('input', () => {
  invalidate();
  status.textContent = '';
});
element(form, '[data-example]').addEventListener('click', () => {
  setFields(form, { length: 60, width: 40, height: 35, unit: 'cm', weight: 5, weightUnit: 'kg', quantity: 6 });
  if (form.dataset.calculator === 'pallet') setFields(form, { deckWidth: 120, deckLength: 120, deckHeight: 15, maxHeight: 155, deckUnit: 'cm', payloadKg: null });
  if (form.dataset.calculator === 'dimensional-weight') setFields(form, { divisor: 5000, basis: 'metric', step: 0.5, scope: 'piece', roundSides: false });
  calculate();
});
handoff.addEventListener('click', () => {
  if (!carton) return;
  try {
    sessionStorage.setItem(handoffKey, JSON.stringify(carton));
    location.assign('/shipment/');
  } catch {
    status.textContent = 'This browser blocked the transfer. Open the planner and enter the carton measurements there.';
  }
});
form.inert = false;
