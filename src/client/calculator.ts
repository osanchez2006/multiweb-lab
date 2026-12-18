import { breakValues, durationMinutes, hhmm, measure, overtime, validateClock, wholeOrDecimalHours,
  type ClockSettings } from '../lib/time';
import { decimal, money, input, value } from './form';

const form = document.querySelector<HTMLFormElement>('form[data-calculator]');
if (form) {
  const panel = form.querySelector<HTMLElement>('[data-elapsed]');
  const direction = form.querySelector<HTMLSelectElement>('select[name="direction"]');
  const mode = form.querySelector<HTMLSelectElement>('select[name="mode"]');
  const result = form.querySelector<HTMLElement>('[data-result]')!;
  const error = form.querySelector<HTMLElement>('[data-error]')!;

  function update(this: HTMLFormElement) {
    if (panel) {
      panel.hidden = value(this, 'mode') !== 'elapsed';
      for (const control of panel.querySelectorAll('input, select')) {
        (control as HTMLInputElement | HTMLSelectElement).disabled = panel.hidden;
      }
    }
    const label = this.querySelector<HTMLElement>('[data-duration-label]');
    if (label) {
      const decimalInput = value(this, 'direction') === 'to-duration';
      const control = input(this, 'duration');
      control.value = decimalInput ? '7.75' : '7:45';
      control.inputMode = decimalInput ? 'decimal' : 'text';
      label.textContent = decimalInput ? 'Decimal hours' : 'Duration (hours:minutes)';
    }
  }

  update.call(form);
  mode?.addEventListener('change', () => update.call(form));
  direction?.addEventListener('change', () => update.call(form));

  form.addEventListener('submit', event => {
    event.preventDefault();
    result.textContent = '';
    error.textContent = '';
    try {
      if (form.dataset.calculator === 'decimal') {
        const raw = value(form, 'duration');
        result.textContent = value(form, 'direction') === 'to-decimal'
          ? decimal(durationMinutes(raw) / 60) + ' decimal hours'
          : hhmm(wholeOrDecimalHours(raw) * 60) + ' (hours:minutes)';
      } else if (form.dataset.calculator === 'overtime') {
        const estimate = overtime(Number(value(form, 'hours')) * 60, Number(value(form, 'threshold')) * 60,
          Number(value(form, 'rate')), Number(value(form, 'multiplier')));
        result.textContent = decimal(estimate.regular / 60) + ' regular hours · ' +
          decimal(estimate.extra / 60) + ' overtime hours · ' + money(estimate.pay, value(form, 'currency')) + ' gross estimate';
      } else {
        const startDate = value(form, 'startDate');
        const endDate = value(form, 'endDate');
        const mode = value(form, 'mode') as ClockSettings['mode'];
        const clock: ClockSettings = mode === 'wall' ? { mode, zone: 'UTC', fold: 'earlier' } : {
          mode, zone: value(form, 'zone').trim(), fold: value(form, 'fold') as ClockSettings['fold'],
        };
        if ((clock.mode === 'elapsed' || endDate) && !startDate) throw new Error('Enter a start date for this calculation.');
        validateClock(clock);
        const breakField = form.elements.namedItem('breaks');
        const shift = { start: value(form, 'start'), end: value(form, 'end'),
          breaks: breakField ? breakValues(value(form, 'breaks')) : [] };
        const data = measure(startDate || '2025-01-15', shift, clock, endDate || undefined);
        result.textContent = hhmm(data.net) + ' (hours:minutes) · ' + decimal(data.net / 60) + ' decimal hours'
          + (shift.breaks.length ? ' · ' + hhmm(data.gross) + ' before breaks' : '');
      }
    } catch (issue) {
      error.textContent = (issue as Error).message;
    }
  });
  form.querySelector<HTMLFieldSetElement>('[data-local-fields]')!.disabled = false;
}
