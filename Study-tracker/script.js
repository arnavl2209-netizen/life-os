var entries = readStudyEntries();
var messageTimer;
render();

function readStudyEntries() {
  try {
    var primary = localStorage.getItem('lifeos');
    var legacy = localStorage.getItem('lifeOS_entries');
    var value = JSON.parse(primary || legacy || '[]');
    return Array.isArray(value) ? value.filter(function(e) { return e && typeof e === 'object'; }) : [];
  } catch (error) {
    return [];
  }
}

function persistStudyEntries() {
  try {
    var value = JSON.stringify(entries);
    localStorage.setItem('lifeos', value);
    localStorage.setItem('lifeOS_entries', value);
    return true;
  } catch (error) {
    return false;
  }
}

function save() {
  var topic = document.getElementById('topic').value.trim();
  if (!topic) {
    showMessage('Add a topic name before saving.');
    document.getElementById('topic').focus();
    return;
  }

  var scores = ['s1', 's2', 's3'].map(function(id) {
    return Number(document.getElementById(id).value);
  });
  if (scores.some(function(score) { return !Number.isInteger(score) || score < 1 || score > 5; })) {
    showMessage('Each understanding score must be between 1 and 5.');
    return;
  }

  var entry = {
    id: Date.now(),
    topic: topic,
    explain: scores[0],
    logic: scores[1],
    apply: scores[2],
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  entries.push(entry);
  if (!persistStudyEntries()) {
    entries.pop();
    showMessage('Could not save this entry. Check browser storage and try again.');
    return;
  }
  render();
  reset();
  showMessage('Entry saved successfully.');
}

function del(id) {
  var previous = entries;
  entries = entries.filter(function(entry) { return Number(entry.id) !== Number(id); });
  if (!persistStudyEntries()) {
    entries = previous;
    showMessage('Could not remove this entry. Check browser storage and try again.');
    return;
  }
  render();
}

function updateScore(index, value) {
  var output = document.getElementById('v' + index);
  if (output) output.textContent = value;
}

function showMessage(message) {
  var el = document.getElementById('formMessage');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(messageTimer);
  messageTimer = setTimeout(function() { el.classList.remove('show'); }, 2600);
}

function escapeHTML(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function(ch) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
  });
}

function render() {
  var log = document.getElementById('log');
  var empty = document.getElementById('empty');
  if (!log || !empty) return;

  log.querySelectorAll('.entry').forEach(function(node) { node.remove(); });
  if (!entries.length) {
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';

  entries.slice().reverse().forEach(function(entry) {
    var scores = [entry.explain, entry.logic, entry.apply].map(Number);
    if (scores.some(function(score) { return !Number.isFinite(score); })) return;
    var avg = (scores.reduce(function(total, score) { return total + score; }, 0) / 3).toFixed(1);
    var cls = avg >= 3.5 ? 'green' : avg >= 2.5 ? 'yellow' : 'red';
    var label = avg >= 3.5 ? '🟢 Strong — ' : avg >= 2.5 ? '🟡 Developing — ' : '🔴 Needs Work — ';

    var card = document.createElement('div');
    card.className = 'entry';
    card.innerHTML =
      '<div class="entry-name">' + escapeHTML(entry.topic) +
      ' <span style="color:#555;font-size:0.75rem;font-weight:normal">· ' + escapeHTML(entry.time) + '</span></div>' +
      '<div class="scores">Explain <b>' + scores[0] + '/5</b> &nbsp; Logic <b>' +
      scores[1] + '/5</b> &nbsp; Apply <b>' + scores[2] + '/5</b></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center">' +
      '<span class="badge ' + cls + '">' + label + avg + '/5</span>' +
      '<button type="button" style="background:none;border:none;color:#555;cursor:pointer;font-size:0.8rem;width:auto;padding:0">✕ Remove</button></div>';
    card.querySelector('button').addEventListener('click', function() { del(entry.id); });
    log.appendChild(card);
  });
}

function reset() {
  document.getElementById('topic').value = '';
  [1, 2, 3].forEach(function(index) {
    document.getElementById('s' + index).value = 3;
    document.getElementById('v' + index).textContent = '3';
  });
}
