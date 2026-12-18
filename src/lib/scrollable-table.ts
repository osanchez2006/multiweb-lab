export function scrollableTable(table: HTMLTableElement): HTMLDivElement {
  const region = document.createElement('div');
  region.className = 'table-wrap';
  region.tabIndex = 0;
  region.setAttribute('role', 'region');
  region.setAttribute('aria-label', table.getAttribute('aria-label') + ' scroll area');
  region.append(table);
  return region;
}
