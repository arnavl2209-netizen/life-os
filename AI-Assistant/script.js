(function () {
  'use strict';

  var API_URL = (window.LIFEOS_AI_API_URL || '').trim();
  var MAX_HISTORY = 12;
  var conversation = [];
  var mode = 'adaptive';
  var busy = false;

  var form = document.getElementById('chatForm');
  var input = document.getElementById('messageInput');
  var sendButton = document.getElementById('sendButton');
  var messagesEl = document.getElementById('messageList');
  var typingEl = document.getElementById('typingRow');
  var welcomeEl = document.getElementById('welcomeCard');
  var noticeEl = document.getElementById('connectionNotice');
  var statusEl = document.getElementById('connectionStatus');
  var searchToggle = document.getElementById('webSearchToggle');

  function setStatus(connected, label) {
    statusEl.classList.toggle('connected', !!connected);
    statusEl.querySelector('span').textContent = label;
  }

  if (API_URL) {
    setStatus(true, 'API endpoint configured');
    noticeEl.querySelector('b').textContent = 'AI endpoint configured';
    noticeEl.querySelector('span').textContent = 'Your messages will be sent to the secure Life OS backend. Do not include personal or sensitive information.';
  } else {
    setStatus(false, 'Backend not connected');
  }

  function addMessage(role, text, sources) {
    var row = document.createElement('article');
    row.className = 'message ' + (role === 'user' ? 'user' : 'assistant');

    var avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = role === 'user' ? 'You' : '✧';

    var body = document.createElement('div');
    body.className = 'message-body';
    body.textContent = text;

    if (Array.isArray(sources) && sources.length) {
      var sourceList = document.createElement('div');
      sourceList.className = 'source-list';
      sources.slice(0, 5).forEach(function (source, index) {
        if (!source || typeof source.url !== 'string' || !/^https?:\/\//i.test(source.url)) return;
        var link = document.createElement('a');
        link.className = 'source-link';
        link.href = source.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = (source.title || 'Source ' + (index + 1)).slice(0, 90);
        sourceList.appendChild(link);
      });
      if (sourceList.children.length) body.appendChild(sourceList);
    }

    row.append(avatar, body);
    messagesEl.appendChild(row);
    row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function setBusy(value) {
    busy = value;
    sendButton.disabled = value;
    input.disabled = value;
    typingEl.hidden = !value;
  }

  function addUserMessage(text) {
    welcomeEl.hidden = true;
    addMessage('user', text);
    conversation.push({ role: 'user', content: text });
    if (conversation.length > MAX_HISTORY) conversation = conversation.slice(-MAX_HISTORY);
  }

  async function send(text) {
    if (busy || !text) return;
    addUserMessage(text);
    input.value = '';
    resizeInput();

    if (!API_URL) {
      addMessage('assistant', 'The chat interface is ready, but the secure AI backend has not been deployed and connected yet. Once the Worker URL is added to AI-Assistant/config.js, this conversation can reach the AI service. Your message was not sent anywhere.');
      return;
    }

    setBusy(true);
    try {
      var response = await fetch(API_URL.replace(/\/$/, '') + '/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: conversation,
          mode: mode,
          web_search: !!searchToggle.checked
        })
      });

      var payload = await response.json().catch(function () { return {}; });
      if (!response.ok) {
        throw new Error(payload.error || 'The assistant could not respond. Please try again.');
      }
      if (typeof payload.answer !== 'string' || !payload.answer.trim()) {
        throw new Error('The assistant returned an empty response. Please try again.');
      }

      conversation.push({ role: 'assistant', content: payload.answer });
      if (conversation.length > MAX_HISTORY) conversation = conversation.slice(-MAX_HISTORY);
      addMessage('assistant', payload.answer, payload.sources || []);
    } catch (error) {
      addMessage('assistant', error && error.message ? error.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
      input.focus();
    }
  }

  function resizeInput() {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 150) + 'px';
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var text = input.value.trim();
    if (text) send(text);
  });

  input.addEventListener('input', resizeInput);
  input.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  document.querySelectorAll('.mode-button').forEach(function (button) {
    button.addEventListener('click', function () {
      mode = button.dataset.mode || 'adaptive';
      document.querySelectorAll('.mode-button').forEach(function (item) {
        item.classList.toggle('active', item === button);
      });
    });
  });

  document.querySelectorAll('.prompt-card').forEach(function (button) {
    button.addEventListener('click', function () {
      var prompt = button.dataset.prompt || '';
      if (prompt) {
        input.value = prompt;
        resizeInput();
        input.focus();
      }
    });
  });

  document.getElementById('clearChat').addEventListener('click', function () {
    conversation = [];
    messagesEl.replaceChildren();
    welcomeEl.hidden = false;
    input.value = '';
    resizeInput();
    input.focus();
  });
})();
