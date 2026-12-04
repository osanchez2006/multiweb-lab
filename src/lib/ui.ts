export function ui<K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, classes?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (classes) node.className = classes;
  return node;
}
