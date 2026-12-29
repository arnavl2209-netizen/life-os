(function () {
  'use strict';

  var STORAGE_HABITS = 'lifeos_habits';
  var STORAGE_TODAY = 'lifeos_today';
  var defaultHabits = [
    { id: 1, name: '💪 Gym', streak: 0, lastDone: '' },
    { id: 2, name: '💻 Coding', streak: 0, lastDone: '' },
    { id: 3, name: '📖 Reading', streak: 0, lastDone: '' },
    { id: 4, name: '📓 Journal', streak: 0, lastDone: '' },
    { id: 5, name: '🏃 Health', streak: 0, lastDone: '' },
    { id: 6, name: "🎤 Founder's Brief", streak: 0, lastDone: '' }
  ];

  var today = new Date().toDateString();
  var habits = readHabits();
  var todayLog = readTodayLog();

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      console.warn('Life OS could not read ' + key + '.', error);
      return fallback;
    }
  }

  function readHabits() {
    var saved = readJSON(STORAGE_HABITS, null);
    if (!Array.isArray(saved)) return defaultHabits.map(function (h) { return Object.assign({}, h); });
    return saved.filter(function (h) {
      return h && typeof h === 'object' && h.id !== undefined && String(h.name || '').trim();
    }).map(function (h) {
      return Object.assign({}, h, { streak: Math.max(0, Number(h.streak) || 0) });
    });
  }

  function readTodayLog() {
    var saved = readJSON(STORAGE_TODAY, {});
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) saved = {};
    if (saved.date !== today || !Array.isArray(saved.done)) saved = { date: today, done: [] };
    return saved;
  }

  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('Life OS could not save ' + key + '.', error);
      alert('Your browser could not save this change. Check available browser storage and try again.');
      return false;
    }
  }

  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function isDone(habit) {
    return todayLog.done.some(function (id) { return String(id) === String(habit.id); });
  }

  function render() {
    var list = document.getElementById('habitList');
    if (!list) return;
    list.innerHTML = '';

    habits.forEach(function (habit) {
      var done = isDone(habit);
      var card = document.createElement('article');
      card.className = 'habit-card' + (done ? ' done' : '');
      card.innerHTML =
        '<button type="button" class="habit-check" data-action="toggle" data-id="' + escapeHTML(habit.id) + '" aria-label="' + (done ? 'Mark ' + escapeHTML(habit.name) + ' incomplete' : 'Complete ' + escapeHTML(habit.name)) + '" aria-pressed="' + done + '">' +
          (done ? '✓' : '') +
        '</button>' +
        '<div class="habit-info">' +
          '<div class="habit-name">' + escapeHTML(habit.name) + '</div>' +
          '<div class="habit-streak">Streak: <span>' + (Number(habit.streak) || 0) + ' days</span></div>' +
        '</div>' +
        '<button type="button" class="habit-delete" data-action="delete" data-id="' + escapeHTML(habit.id) + '" aria-label="Delete ' + escapeHTML(habit.name) + '">✕</button>';
      list.appendChild(card);
    });
    updateProgress();
    updateStreaks();
  }

  function updateProgress() {
    var done = habits.filter(isDone).length;
    var total = habits.length;
    var text = document.getElementById('progressText');
    var fill = document.getElementById('progressFill');
    if (text) text.textContent = done + ' / ' + total;
    if (fill) fill.style.width = (total ? Math.round(done / total * 100) : 0) + '%';
  }

  function updateStreaks() {
    var list = document.getElementById('streakList');
    if (!list) return;
    list.innerHTML = '';
    var top = habits.slice().sort(function (a, b) {
      return (Number(b.streak) || 0) - (Number(a.streak) || 0);
    }).slice(0, 3).filter(function (h) { return Number(h.streak) > 0; });
    if (!top.length) {
      list.innerHTML = '<p class="empty">Complete habits to build streaks.</p>';
      return;
    }
    top.forEach(function (habit) {
      var item = document.createElement('div');
      item.className = 'streak-item';
      item.innerHTML = '<span class="streak-name">' + escapeHTML(habit.name) + '</span><span class="streak-count">🔥 ' + (Number(habit.streak) || 0) + ' days</span>';
      list.appendChild(item);
    });
  }

  function addHabit() {
    var input = document.getElementById('newHabit');
    if (!input) return;
    var name = input.value.trim();
    if (!name) {
      input.focus();
      alert('Enter a habit name.');
      return;
    }
    if (habits.some(function (h) { return String(h.name).toLowerCase() === name.toLowerCase(); })) {
      input.focus();
      alert('That habit already exists.');
      return;
    }
    var id = Date.now();
    while (habits.some(function (h) { return String(h.id) === String(id); })) id += 1;
    habits.push({ id: id, name: name, streak: 0, lastDone: '' });
    if (!save(STORAGE_HABITS, habits)) {
      habits.pop();
      return;
    }
    input.value = '';
    render();
    input.focus();
  }

  function toggleHabit(id) {
    var habit = habits.find(function (h) { return String(h.id) === String(id); });
    if (!habit) return;
    var index = todayLog.done.findIndex(function (value) { return String(value) === String(id); });
    if (index === -1) {
      todayLog.done.push(habit.id);
      habit.streak = (Number(habit.streak) || 0) + 1;
      habit.lastDone = today;
    } else {
      todayLog.done.splice(index, 1);
      habit.streak = Math.max(0, (Number(habit.streak) || 0) - 1);
    }
    if (!save(STORAGE_HABITS, habits)) return;
    if (!save(STORAGE_TODAY, todayLog)) return;
    render();
  }

  function deleteHabit(id) {
    var removed = habits.filter(function (h) { return String(h.id) === String(id); });
    if (!removed.length) return;
    var nextHabits = habits.filter(function (h) { return String(h.id) !== String(id); });
    var nextDone = todayLog.done.filter(function (value) { return String(value) !== String(id); });
    if (!save(STORAGE_HABITS, nextHabits)) return;
    if (!save(STORAGE_TODAY, Object.assign({}, todayLog, { done: nextDone }))) return;
    habits = nextHabits;
    todayLog.done = nextDone;
    render();
  }

  var addButton = document.querySelector('.add-section button');
  var input = document.getElementById('newHabit');
  if (addButton) addButton.addEventListener('click', addHabit);
  if (input) input.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      addHabit();
    }
  });
  var list = document.getElementById('habitList');
  if (list) list.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-action]');
    if (!button) return;
    var id = button.getAttribute('data-id');
    if (button.getAttribute('data-action') === 'toggle') toggleHabit(id);
    if (button.getAttribute('data-action') === 'delete') deleteHabit(id);
  });

  // Keep the original inline-handler API available for older cached page markup.
  window.addHabit = addHabit;
  window.toggle = toggleHabit;
  window.deleteHabit = deleteHabit;

  if (todayLog.date !== today) save(STORAGE_TODAY, todayLog);
  render();
})();