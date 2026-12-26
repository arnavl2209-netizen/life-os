var entries = readJournalEntries();
render();

function readJournalEntries() {
  try {
    var value = JSON.parse(localStorage.getItem('lifeos_journal') || '[]');
    return Array.isArray(value) ? value.filter(function(e) { return e && typeof e === 'object'; }) : [];
  } catch (error) {
    return [];
  }
}

function save() {
  var decision = document.getElementById('decision').value.trim();
  var reasoning = document.getElementById('reasoning').value.trim();
  var different = document.getElementById('different').value.trim();

  if (!decision || !reasoning || !different) {
    alert('Please fill in all three fields.');
    return;
  }

  var entry = {
    id: Date.now(),
    decision: decision,
    reasoning: reasoning,
    different: different,
    date: new Date().toLocaleDateString('en-IN', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    }),
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  entries.push(entry);
  if (!persistJournal()) {
    entries.pop();
    alert('Your entry could not be saved. Check browser storage and try again.');
    return;
  }
  render();
  reset();
}

function persistJournal() {
  try {
    localStorage.setItem('lifeos_journal', JSON.stringify(entries));
    return true;
  } catch (error) {
    return false;
  }
}

function del(id) {
  entries = entries.filter(function(entry) { return Number(entry.id) !== Number(id); });
  persistJournal();
  render();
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
    var card = document.createElement('article');
    card.className = 'entry';

    var date = document.createElement('div');
    date.className = 'entry-date';
    date.textContent = String(entry.date || '') + ' · ' + String(entry.time || '');
    card.appendChild(date);

    [
      ['Decision', entry.decision],
      ['Reasoning', entry.reasoning],
      ["What I'd do differently", entry.different]
    ].forEach(function(pair) {
      var block = document.createElement('div');
      block.className = 'entry-block';
      var label = document.createElement('label');
      label.textContent = pair[0];
      var paragraph = document.createElement('p');
      paragraph.textContent = String(pair[1] == null ? '' : pair[1]);
      block.append(label, paragraph);
      card.appendChild(block);
    });

    var footer = document.createElement('div');
    footer.className = 'entry-footer';
    var remove = document.createElement('button');
    remove.className = 'delete-btn';
    remove.type = 'button';
    remove.textContent = '✕ Remove';
    remove.addEventListener('click', function() { del(entry.id); });
    footer.appendChild(remove);
    card.appendChild(footer);
    log.appendChild(card);
  });
}

function reset() {
  document.getElementById('decision').value = '';
  document.getElementById('reasoning').value = '';
  document.getElementById('different').value = '';
}
