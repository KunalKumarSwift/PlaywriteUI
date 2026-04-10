let picking = false;
let hoveredElement = null;

// Listen for messages from background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'togglePick') {
    picking = !picking;
    if (picking) {
      document.body.classList.add('playwrightui-picking-mode');
    } else {
      document.body.classList.remove('playwrightui-picking-mode');
      if (hoveredElement) {
        hoveredElement.classList.remove('playwrightui-hover');
      }
    }
    sendResponse({ picking });
  }
});

// Event listeners for highlighting
document.addEventListener('mouseover', (e) => {
  if (!picking) return;
  e.preventDefault();
  e.stopPropagation();

  if (hoveredElement) {
    hoveredElement.classList.remove('playwrightui-hover');
  }
  hoveredElement = e.target;
  hoveredElement.classList.add('playwrightui-hover');
}, true);

document.addEventListener('mouseout', (e) => {
  if (!picking) return;
  if (hoveredElement) {
    hoveredElement.classList.remove('playwrightui-hover');
  }
}, true);

let overlayEl = null;

function removeOverlay() {
  if (overlayEl && overlayEl.parentNode) {
    overlayEl.parentNode.removeChild(overlayEl);
  }
  overlayEl = null;
}

document.addEventListener('click', (e) => {
  if (!picking) return;
  // If clicking inside the overlay, let it happen naturally
  if (overlayEl && overlayEl.contains(e.target)) return;

  e.preventDefault();
  e.stopPropagation();

  // Remove previous hover / overlay
  if (hoveredElement) {
    hoveredElement.classList.remove('playwrightui-hover');
  }
  removeOverlay();

  const el = e.target;
  const selector = generatePlaywrightSelector(el);
  console.log('Picked Playwright selector:', selector);

  // Create UI overlay
  overlayEl = document.createElement('div');
  overlayEl.id = 'playwrightui-picker-overlay';
  
  // Position it near the click but safely within viewport
  const rect = el.getBoundingClientRect();
  let top = rect.bottom + 10;
  let left = e.clientX;
  if (top + 150 > window.innerHeight) top = e.clientY - 160;
  if (left + 280 > window.innerWidth) left = window.innerWidth - 300;
  
  overlayEl.style.top = `${top}px`;
  overlayEl.style.left = `${left}px`;

  overlayEl.innerHTML = `
    <h3 class="pui-title">Selected Element</h3>
    <input type="text" class="pui-input" id="pui-selector-val" value="" />
    <h3 class="pui-title" style="margin-top: 4px;">Action</h3>
    <select class="pui-input" id="pui-action-val">
      <option value="click">Click</option>
      <option value="fill">Fill Data</option>
      <option value="expectText">Expect text</option>
      <option value="hover">Hover</option>
    </select>
    <div id="pui-dynamic-params"></div>
    <div class="pui-actions">
      <button class="pui-btn pui-btn-secondary" id="pui-cancel">Cancel</button>
      <button class="pui-btn pui-btn-primary" id="pui-send">Send to Playwright</button>
    </div>
  `;

  document.body.appendChild(overlayEl);
  
  // Set value securely
  document.getElementById('pui-selector-val').value = selector;

  // Handle dynamic params logic
  const actionSelect = document.getElementById('pui-action-val');
  const dynamicParamsContainer = document.getElementById('pui-dynamic-params');

  function renderDynamicParams() {
    const action = actionSelect.value;
    dynamicParamsContainer.innerHTML = '';
    
    if (action === 'fill') {
      dynamicParamsContainer.innerHTML = `
        <h3 class="pui-title" style="margin-top: 4px;">Text to Fill</h3>
        <input type="text" class="pui-input" id="pui-param-value" placeholder="Type data here..." />
      `;
    } else if (action === 'expectText') {
      dynamicParamsContainer.innerHTML = `
        <h3 class="pui-title" style="margin-top: 4px;">Expected Text</h3>
        <input type="text" class="pui-input" id="pui-param-text" placeholder="E.g. 'Submit'" />
      `;
    }
  }

  actionSelect.addEventListener('change', renderDynamicParams);
  // Optional: If you want to default to 'click' (no params), it's already empty. But we call it anyway:
  renderDynamicParams();

  // Event listeners for overlay
  document.getElementById('pui-cancel').addEventListener('click', () => {
    removeOverlay();
  });

  document.getElementById('pui-send').addEventListener('click', () => {
    const finalSelector = document.getElementById('pui-selector-val').value;
    const finalAction = actionSelect.value;
    
    const params = { selector: finalSelector };
    
    if (finalAction === 'fill') {
      const valEl = document.getElementById('pui-param-value');
      if (valEl) params.value = valEl.value;
    }
    if (finalAction === 'expectText') {
      const charEl = document.getElementById('pui-param-text');
      if (charEl) params.text = charEl.value;
    }

    chrome.runtime.sendMessage({
      action: 'addStep',
      actionId: finalAction,
      params: params
    });

    removeOverlay();
  });

}, true);

// Utility: Build best selector for Playwright
function generatePlaywrightSelector(el) {
  // 1. Data test IDs
  const testIdAttrs = ['data-testid', 'data-test-id', 'data-qa'];
  for (const attr of testIdAttrs) {
    const val = el.getAttribute(attr);
    if (val) return `[${attr}="${val}"]`;
  }

  // 2. Playwright built-in locators (Role/Text)
  // For buttons, links:
  const tag = el.tagName.toLowerCase();
  
  // Clean text content (not too long)
  let text = (el.textContent || '').trim();
  const hasDirectText = Array.from(el.childNodes).some(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim().length > 0);
  
  if (hasDirectText && text.length > 0 && text.length < 50) {
    // Escape quotes
    text = text.replace(/'/g, "\\'");
    if (tag === 'button' || el.closest('button')) {
      return `getByRole('button', { name: '${text}' })`;
    }
    if (tag === 'a' || el.closest('a')) {
      return `getByRole('link', { name: '${text}' })`;
    }
    return `text="${text}"`;
  }

  // 3. Fallback: Standard CSS path
  const path = [];
  let current = el;
  while (current && current.nodeType === Node.ELEMENT_NODE && current.tagName.toLowerCase() !== 'html') {
    let sel = current.tagName.toLowerCase();
    if (current.id) {
      sel += `#${current.id}`;
      path.unshift(sel);
      break; // IDs are usually unique, no need to go further up
    } else {
      let siblingIndex = 1;
      let sibling = current.previousElementSibling;
      while (sibling) {
        if (sibling.tagName === current.tagName) {
          siblingIndex++;
        }
        sibling = sibling.previousElementSibling;
      }
      if (siblingIndex > 1 || current.nextElementSibling) {
        sel += `:nth-of-type(${siblingIndex})`;
      }
    }
    path.unshift(sel);
    current = current.parentNode;
  }

  return path.join(' > ');
}
