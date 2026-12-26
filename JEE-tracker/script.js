var entries = readJEEEntries();
function readJEEEntries() {
  try { var value = JSON.parse(localStorage.getItem('lifeos_jee') || '[]'); return Array.isArray(value) ? value.filter(function(e){ return e && typeof e === 'object'; }) : []; }
  catch (error) { return []; }
}
function persistJEEEntries() {
  try { localStorage.setItem('lifeos_jee', JSON.stringify(entries)); return true; }
  catch (error) { return false; }
}
render();

function escapeJEEHTML(value) {
  return String(value == null ? '' : value).replace(/[&<>\"']/g, function(ch) {
    return {'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[ch];
  });
}
function safeSubject(value) {
  return ['Physics','Chemistry','Maths','Other'].indexOf(value) >= 0 ? value : 'Other';
}

function save() {
  var topic     = document.getElementById('topic').value.trim();
  var subject   = safeSubject(document.getElementById('subject').value);
  var attemptedRaw = document.getElementById('attempted').value.trim();
  var attempted = Number(attemptedRaw);
  var correctRaw = document.getElementById('correct').value.trim();
  var correct = Number(correctRaw);
  var weak      = document.getElementById('weak').value.trim();

  if (!topic || !attemptedRaw || !correctRaw || !Number.isInteger(attempted) || attempted <= 0 || !Number.isInteger(correct) || correct < 0) {
    alert('Please fill in all fields.');
    return;
  }

  if (correct > attempted) {
    alert('Correct cannot be more than attempted.');
    return;
  }

  var accuracy = Math.round((correct / attempted) * 100);

  var e = {
    id:        Date.now(),
    topic:     topic,
    subject:   subject,
    attempted: attempted,
    correct:   correct,
    accuracy:  accuracy,
    weak:      weak,
    date:      new Date().toLocaleDateString('en-IN', {
                 day: 'numeric', month: 'short', year: 'numeric'
               }),
    time:      new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})
  };

  entries.push(e);
  if (!persistJEEEntries()) { entries.pop(); alert('Could not save this session. Check browser storage and try again.'); return; }
  render();
  reset();
}

function del(id) {
  entries = entries.filter(function(e){ return e.id !== id; });
  persistJEEEntries();
  render();
}

function render() {
  var log   = document.getElementById('log');
  var empty = document.getElementById('empty');

  log.querySelectorAll('.entry').forEach(function(e){ e.remove(); });

  if (entries.length === 0) {
    empty.style.display = 'block';
    document.getElementById('statsBox').style.display = 'none';
    return;
  }

  empty.style.display = 'none';
  document.getElementById('statsBox').style.display = 'flex';

  var totalAttempted = entries.reduce(function(a,e){ return a + e.attempted; }, 0);
  var totalCorrect   = entries.reduce(function(a,e){ return a + e.correct; }, 0);
  var overallAcc     = Math.round((totalCorrect / totalAttempted) * 100);
  var best           = entries.reduce(function(a,e){ return e.accuracy > a.accuracy ? e : a; }, entries[0]);

  document.getElementById('statSessions').textContent  = entries.length;
  document.getElementById('statQuestions').textContent = totalAttempted;
  document.getElementById('statAccuracy').textContent  = overallAcc + '%';
  document.getElementById('statBest').textContent      = best.topic;

  entries.slice().reverse().forEach(function(e) {
    var safeId = Number(e && e.id);
    if (!Number.isFinite(safeId)) return;
    var subjectName = safeSubject(e.subject);
    var accCls, accLabel;
    if      (e.accuracy >= 70) { accCls = 'acc-high'; accLabel = '🟢 ' + e.accuracy + '%'; }
    else if (e.accuracy >= 50) { accCls = 'acc-mid';  accLabel = '🟡 ' + e.accuracy + '%'; }
    else                       { accCls = 'acc-low';  accLabel = '🔴 ' + e.accuracy + '%'; }

    var div = document.createElement('div');
    div.className = 'entry';
    div.innerHTML =
      '<div class="entry-top">' +
        '<div class="entry-topic">' + escapeJEEHTML(e.topic) + '</div>' +
        '<div class="entry-date">' + escapeJEEHTML(e.date) + ' · ' + escapeJEEHTML(e.time) + '</div>' +
      '</div>' +
      '<div class="entry-scores">' +
        'Attempted <b>' + e.attempted + '</b> &nbsp; ' +
        'Correct <b>'   + e.correct   + '</b> &nbsp; ' +
        'Wrong <b>'     + (e.attempted - e.correct) + '</b>' +
      '</div>' +
      '<div class="entry-footer">' +
        '<div>' +
          '<span class="subject-badge ' + subjectName + '">' + escapeJEEHTML(subjectName) + '</span>' +
          '<span class="acc-badge ' + accCls + '">' + accLabel + '</span>' +
        '</div>' +
        '<button class="delete-btn" onclick="del(' + safeId + ')">✕</button>' +
      '</div>' +
      (e.weak ? '<div style="margin-top:8px;font-size:0.8rem;color:#555;">⚠️ Weak: ' + escapeJEEHTML(e.weak) + '</div>' : '');
    log.appendChild(div);
  });
}

function reset() {
  document.getElementById('topic').value     = '';
  document.getElementById('attempted').value = '';
  document.getElementById('correct').value   = '';
  document.getElementById('weak').value      = '';
  document.getElementById('subject').value   = 'Physics';
}


// Bind explicitly after the tracker markup has been parsed.
var logSessionButton = document.getElementById('logSessionBtn');
if (logSessionButton) logSessionButton.addEventListener('click', save);
