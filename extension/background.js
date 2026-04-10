let socket = null;

function connectWebSocket() {
  if (socket && (socket.readyState === WebSocket.CONNECTING || socket.readyState === WebSocket.OPEN)) {
    return;
  }

  try {
    socket = new WebSocket('ws://localhost:4000');
    
    socket.onopen = () => {
      console.log('Connected to PlaywrightUI local server');
    };

    socket.onclose = () => {
      console.log('PlaywrightUI server disconnected, retrying in 5s...');
      setTimeout(connectWebSocket, 5000);
    };

    socket.onerror = (err) => {
      console.error('WebSocket Error:', err);
      // close will trigger reconnect
      socket.close();
    };

  } catch (error) {
    setTimeout(connectWebSocket, 5000);
  }
}

// Start connection immediately
connectWebSocket();

chrome.action.onClicked.addListener((tab) => {
  if (!tab.id) return;
  chrome.tabs.sendMessage(tab.id, { action: 'togglePick' }, (response) => {
    if (chrome.runtime.lastError) {
      console.error(chrome.runtime.lastError.message);
    } else {
      console.log('Picking mode:', response?.picking ? 'ON' : 'OFF');
    }
  });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'selectorPicked') {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'selector',
        selector: request.selector
      }));
    } else {
      console.warn('Could not send selector, WebSocket is not open', request.selector);
    }
  } else if (request.action === 'addStep') {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'addStep',
        actionId: request.actionId,
        params: request.params
      }));
    } else {
      console.warn('Could not send addStep, WebSocket is not open');
    }
  }
});
