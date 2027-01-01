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

  function renderMarkdown(target, markdown) {
    // Build a small, safe Markdown renderer without injecting raw HTML.
    var normalized = String(markdown || '').replace(/\r\n?/g, '\n');
    // Some API responses double-escape MathJax delimiters; reduce only delimiter escapes.
    normalized = normalized.replace(/\\\\([()[\]])/g, '\\$1');
    // Canonicalize every common model math format to MathJax's explicit delimiters.
    normalized = normalized.replace(/\$\$([\s\S]*?)\$\$/g, function (_, math) { return '\\[' + math.trim() + '\\]'; });
    normalized = normalized.replace(/\\\[([\s\S]*?)\\\]/g, function (_, math) { return '\\[' + math.trim() + '\\]'; });
    // Collapse doubled LaTeX command escapes inside display math too (for example, \\\\boxed -> \\boxed).
    normalized = normalized.replace(/\\\\\[([\s\S]*?)\\\\\]/g, function (_, math) { return '\\\\[' + math.replace(/\\\\\\\\/g, '\\\\').trim() + '\\\\]'; });
    normalized = normalized.replace(/\\\(([\s\S]*?)\\\)/g, function (_, math) { return '\\(' + math.trim() + '\\)'; });
    normalized = normalized.replace(/(^|[^$])\$([^$\n]+)\$(?!\$)/g, function (_, before, math) { return before + '\\(' + math.trim() + '\\)'; });
    var lines = normalized.split('\n');
    var list = null;
    var code = null;
    var paragraph = [];

    function flushParagraph() {
      if (!paragraph.length) return;
      var p = document.createElement('p');
      p.appendChild(inlineMarkdown(paragraph.join(' ')));
      target.appendChild(p);
      paragraph = [];
    }

    function closeList() {
      if (list) { list = null; }
    }

    function inlineMarkdown(value) {
      var fragment = document.createDocumentFragment();
      var pattern = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_|\x60[^\x60]+\x60)/g;
      var last = 0;
      var match;
      while ((match = pattern.exec(value))) {
        if (match.index > last) fragment.appendChild(document.createTextNode(value.slice(last, match.index)));
        var token = match[0];
        var node;
        if (token.slice(0, 2) === '**' || token.slice(0, 2) === '__') {
          node = document.createElement('strong');
          node.textContent = token.slice(2, -2);
        } else if (token.charAt(0) === '*' || token.charAt(0) === '_') {
          node = document.createElement('em');
          node.textContent = token.slice(1, -1);
        } else {
          node = document.createElement('code');
          node.textContent = token.slice(1, -1);
        }
        fragment.appendChild(node);
        last = pattern.lastIndex;
      }
      if (last < value.length) fragment.appendChild(document.createTextNode(value.slice(last)));
      return fragment;
    }

    lines.forEach(function (line) {
      if (line.trim().slice(0, 3) === '```') {
        flushParagraph(); closeList();
        if (!code) {
          code = document.createElement('pre');
          var codeNode = document.createElement('code');
          code.appendChild(codeNode);
          code._codeNode = codeNode;
        } else {
          target.appendChild(code);
          code = null;
        }
        return;
      }
      if (code) {
        code._codeNode.textContent += (code._codeNode.textContent ? '\n' : '') + line;
        return;
      }
      if (!line.trim()) { flushParagraph(); closeList(); return; }
      var heading = line.match(/^(#{1,3})\s+(.+)$/);
      if (heading) {
        flushParagraph(); closeList();
        var h = document.createElement('h' + heading[1].length);
        h.appendChild(inlineMarkdown(heading[2]));
        target.appendChild(h);
        return;
      }
      var bullet = line.match(/^\s*[-*+]\s+(.+)$/);
      var numbered = line.match(/^\s*\d+[.)]\s+(.+)$/);
      if (bullet || numbered) {
        flushParagraph();
        var tag = bullet ? 'ul' : 'ol';
        if (!list || list.tagName.toLowerCase() !== tag) {
          closeList();
          list = document.createElement(tag);
          target.appendChild(list);
        }
        var li = document.createElement('li');
        li.appendChild(inlineMarkdown((bullet || numbered)[1]));
        list.appendChild(li);
        return;
      }
      closeList();
      paragraph.push(line.trim());
    });
    flushParagraph();
    if (code) target.appendChild(code);
  }

  function addMessage(role, text, sources) {
    var row = document.createElement('article');
    row.className = 'message ' + (role === 'user' ? 'user' : 'assistant');

    var avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = role === 'user' ? 'You' : '✧';

    var body = document.createElement('div');
    body.className = 'message-body';
    if (role === 'assistant') renderMarkdown(body, text);
    else body.textContent = text;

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
    if (role === 'assistant' && window.MathJax && window.MathJax.startup) {
      window.MathJax.startup.promise.then(function () {
        return window.MathJax.typesetPromise([body]);
      }).catch(function (error) { console.warn('MathJax rendering issue:', error); });
    }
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
