// Tiny DOM helper so components can build nodes declaratively without a
// framework. Keeps render code readable and avoids fragile innerHTML strings.
//
// Usage: el('div', { class: 'card', onClick: fn }, child1, 'text', [list])
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);

  for (const [key, value] of Object.entries(props || {})) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'html') node.innerHTML = value;
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key === 'style' && typeof value === 'object') Object.assign(node.style, value);
    else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value === true) {
      node.setAttribute(key, '');
    } else {
      node.setAttribute(key, value);
    }
  }

  appendChildren(node, children);
  return node;
}

function appendChildren(node, children) {
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.appendChild(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

// Replace the contents of a mount node with new content.
export function mount(target, ...content) {
  target.replaceChildren();
  appendChildren(target, content);
  return target;
}

export function clear(node) {
  node.replaceChildren();
  return node;
}
