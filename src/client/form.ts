export function input(form: HTMLFormElement, name: string) {
  return form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement;
}

export function value(form: HTMLFormElement, name: string) {
  return input(form, name).value;
}

export function decimal(hours: number) {
  return new Intl.NumberFormat('en', { maximumFractionDigits: 4 }).format(hours);
}

export function money(amount: number, currency: string) {
  return new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'code' }).format(amount);
}
