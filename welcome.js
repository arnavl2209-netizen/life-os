
(function(){
  'use strict';
  var KEY='lifeos_welcome_v1_seen';
  var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root=null,step=0,timer=null,selected='Explore everything';
  var scenes=[
    {k:'',html:'<div class="welcome-launch"><div class="welcome-launch-eyebrow">INTRODUCING</div><div class="welcome-launch-mark"><span>LIFE</span><span>OS</span></div><div class="welcome-launch-line"></div><p class="welcome-launch-tagline">Life doesn’t organise itself.<br><strong>Build the system that moves you forward.</strong></p><div class="welcome-launch-foot">A PERSONAL SYSTEM FOR WHAT COMES NEXT</div></div>'},
    {k:'EVERYTHING CONNECTS',html:'<div class="welcome-orbit"><div class="welcome-node">◷</div><div class="welcome-node">⌁</div><div class="welcome-node">✦</div><div class="welcome-node">↗</div><div class="welcome-core">YOU</div></div><h1 class="welcome-title">Your goals.<br>Your habits.<br><span class="gold">Your progress.</span></h1><p class="welcome-copy">One connected space to turn intention into consistent action.</p>'},
    {k:'THE MOMENT IT BEGAN',html:'<div class="welcome-origin"><div class="welcome-origin-line">A thought. <span>One decision.</span></div><h1 class="welcome-origin-question">“What if I did<br><em>something different?</em>”</h1><div class="welcome-origin-build"><span>Not just plan.</span><span>Not just imagine.</span><strong>Build something.</strong></div><div class="welcome-origin-path"><div><i>01</i><b>THE IDEA</b><small>Start before everything is figured out.</small></div><div><i>02</i><b>THE PROJECT</b><small>Learn skills. Experiment. Keep creating.</small></div><div><i>03</i><b>THE SYSTEM</b><small>Turn habits and goals into daily action.</small></div></div><div class="welcome-origin-reveal"><span>And it became</span><strong>LIFE <b>OS</b></strong><small>The journey is still being built.</small></div></div>'},
    {k:'ONE SYSTEM. MANY LEVERS.',html:'<h1 class="welcome-title">Everything you need<br><span class="gold">to keep moving.</span></h1><div class="welcome-toolgrid"><div class="welcome-tool"><b>◷</b>Study Tracker</div><div class="welcome-tool"><b>⌁</b>JEE Progress</div><div class="welcome-tool"><b>✦</b>Habit Tracker</div><div class="welcome-tool"><b>↗</b>Analytics</div><div class="welcome-tool"><b>Ⅱ</b>Pomodoro</div><div class="welcome-tool"><b>◇</b>Decision Journal</div><div class="welcome-tool"><b>＋</b>Expense Tracker</div><div class="welcome-tool"><b>▤</b>Flashcards</div></div><p class="welcome-copy">Start with one. Let your own data shape what comes next.</p>'},
    {k:'MAKE IT YOURS',html:'<h1 class="welcome-title">Where do you want<br>to begin?</h1><p class="welcome-copy">Choose a starting point. You can explore everything later.</p><div class="welcome-choices"><button class="welcome-choice" data-choice="My studies" aria-pressed="false">My studies</button><button class="welcome-choice" data-choice="My goals" aria-pressed="false">My goals</button><button class="welcome-choice" data-choice="My habits" aria-pressed="false">My habits</button><button class="welcome-choice" data-choice="Explore everything" aria-pressed="true">Explore everything</button></div><button class="welcome-enter" type="button">ENTER LIFE OS&nbsp; →</button>'}
  ];
  function safeSeen(){try{return localStorage.getItem(KEY)==='1'}catch(e){return false}}
  function markSeen(){try{localStorage.setItem(KEY,'1')}catch(e){}}
  function clearTimer(){if(timer){clearTimeout(timer);timer=null}}

  var setup={mode:'',stage:0,habits:[],goals:[],subjects:[],exam:'',customHabit:'',customGoal:''};
  var habitSuggestions=['Reading','Exercise','Revision','Journaling','Coding','Meditation','Planning the day','Consistent sleep'];
  var goalSuggestions=['Improve academic performance','Prepare for an upcoming exam','Build a new skill','Complete a personal project','Read more consistently'];
  var subjectSuggestions=['Physics','Chemistry','Mathematics','Biology','English','Computer Science'];
  function esc(v){return String(v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function addUnique(list,value){value=String(value||'').trim();if(value&&!list.some(function(x){return x.toLowerCase()===value.toLowerCase()}))list.push(value)}
  function startSetup(mode){
    clearTimer();setup={mode:mode,stage:0,habits:[],goals:[],subjects:[],exam:'',customHabit:'',customGoal:''};
    setup.stage=0;
    renderSetup();
  }
  function setupStages(){
    if(setup.mode==='My habits')return ['habits'];
    if(setup.mode==='My goals')return ['goals'];
    if(setup.mode==='My studies')return ['studies'];
    return ['habits','goals','studies'];
  }
  function toggleChoice(list,value){var i=list.indexOf(value);if(i<0)list.push(value);else list.splice(i,1);renderSetup()}
  function renderSetup(){
    var stages=setupStages(),stage=stages[setup.stage]||'review',scene=root.querySelector('.welcome-scene');
    var total=stages.length,html='',heading='',sub='';
    if(stage==='habits'){
      heading='What habits do you want to build?';sub='Choose a few suggestions or create your own.';
      html='<div class="setup-chips">'+habitSuggestions.map(function(x){return '<button type="button" class="setup-chip '+(setup.habits.indexOf(x)>=0?'selected':'')+'" data-kind="habit" data-value="'+esc(x)+'" aria-pressed="'+(setup.habits.indexOf(x)>=0)+'">'+esc(x)+'</button>'}).join('')+'</div><div class="setup-custom"><input id="setupCustom" type="text" maxlength="48" placeholder="Add a custom habit…"><button type="button" class="setup-add" data-add="habit">Add</button></div><p class="setup-count">'+setup.habits.length+' selected</p>';
    } else if(stage==='goals'){
      heading='What are you working towards?';sub='Pick a direction, then add a goal in your own words.';
      html='<div class="setup-chips">'+goalSuggestions.map(function(x){return '<button type="button" class="setup-chip '+(setup.goals.indexOf(x)>=0?'selected':'')+'" data-kind="goal" data-value="'+esc(x)+'" aria-pressed="'+(setup.goals.indexOf(x)>=0)+'">'+esc(x)+'</button>'}).join('')+'</div><div class="setup-custom"><input id="setupCustom" type="text" maxlength="90" placeholder="Write a personal goal…"><button type="button" class="setup-add" data-add="goal">Add</button></div><p class="setup-count">'+setup.goals.length+' selected</p>';
    } else {
      heading='Set up your study space';sub='Choose the subjects you want to keep track of.';
      html='<label class="setup-label" for="setupExam">What are you preparing for?</label><input class="setup-exam" id="setupExam" type="text" maxlength="70" placeholder="e.g. JEE, school exams, a personal learning goal" value="'+esc(setup.exam)+'"><div class="setup-chips">'+subjectSuggestions.map(function(x){return '<button type="button" class="setup-chip '+(setup.subjects.indexOf(x)>=0?'selected':'')+'" data-kind="subject" data-value="'+esc(x)+'" aria-pressed="'+(setup.subjects.indexOf(x)>=0)+'">'+esc(x)+'</button>'}).join('')+'</div><div class="setup-custom"><input id="setupCustom" type="text" maxlength="40" placeholder="Add another subject…"><button type="button" class="setup-add" data-add="subject">Add</button></div><p class="setup-count">'+setup.subjects.length+' subjects selected</p>';
    }
    scene.innerHTML='<div class="welcome-kicker">YOUR LIFE OS · SETUP '+(setup.stage+1)+' / '+total+'</div><div class="welcome-setup"><h1 class="welcome-title">'+heading+'</h1><p class="welcome-copy">'+sub+'</p>'+html+'<div class="setup-actions"><button type="button" class="setup-back">BACK</button><button type="button" class="setup-continue">'+(setup.stage===total-1?'REVIEW & SAVE':'CONTINUE')+' →</button></div><button type="button" class="setup-skip">Skip this step</button></div>';
    root.querySelector('.welcome-counter').textContent='SETUP 0'+(setup.stage+1)+' / 0'+total;
    root.querySelector('.welcome-next').style.display='none';
    root.querySelector('.welcome-timeline').style.display='none';
    scene.querySelectorAll('[data-kind]').forEach(function(btn){btn.addEventListener('click',function(){var kind=btn.getAttribute('data-kind'),value=btn.getAttribute('data-value'),list=kind==='habit'?setup.habits:(kind==='goal'?setup.goals:setup.subjects);toggleChoice(list,value)})});
    scene.querySelector('[data-add]').addEventListener('click',addCustom);
    scene.querySelector('#setupCustom').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();addCustom()}});
    if(scene.querySelector('#setupExam'))scene.querySelector('#setupExam').addEventListener('input',function(e){setup.exam=e.target.value});
    scene.querySelector('.setup-back').addEventListener('click',function(){if(setup.stage>0){setup.stage--;renderSetup()}else render()});
    scene.querySelector('.setup-continue').addEventListener('click',function(){if(setup.stage<total-1){setup.stage++;renderSetup()}else renderReview()});
    scene.querySelector('.setup-skip').addEventListener('click',function(){if(setup.stage<total-1){setup.stage++;renderSetup()}else renderReview()});
  }
  function addCustom(){
    var scene=root.querySelector('.welcome-scene'),kind=scene.querySelector('[data-add]').getAttribute('data-add'),value=scene.querySelector('#setupCustom').value;
    addUnique(kind==='habit'?setup.habits:(kind==='goal'?setup.goals:setup.subjects),value);renderSetup();
  }
  function renderReview(){
    var scene=root.querySelector('.welcome-scene');
    var rows=[];
    if(setup.habits.length)rows.push('<div class="setup-review-group"><b>HABITS</b><p>'+setup.habits.map(esc).join(' · ')+'</p></div>');
    if(setup.goals.length)rows.push('<div class="setup-review-group"><b>GOALS</b><p>'+setup.goals.map(esc).join(' · ')+'</p></div>');
    if(setup.exam||setup.subjects.length)rows.push('<div class="setup-review-group"><b>STUDIES</b><p>'+esc(setup.exam||'Study workspace')+(setup.subjects.length?' · '+setup.subjects.map(esc).join(' · '):'')+'</p></div>');
    scene.innerHTML='<div class="welcome-kicker">YOUR FOUNDATION</div><div class="welcome-setup"><h1 class="welcome-title">Your system starts here.</h1><p class="welcome-copy">Review your choices. You can always change them later.</p>'+(rows.join('')||'<p class="setup-empty">You can set everything up later from your workspace.</p>')+'<div class="setup-actions"><button type="button" class="setup-back">BACK</button><button type="button" class="setup-continue">CREATE MY SYSTEM →</button></div><button type="button" class="setup-skip">Skip for now</button></div>';
    root.querySelector('.welcome-counter').textContent='READY WHEN YOU ARE';
    scene.querySelector('.setup-back').addEventListener('click',function(){setup.stage=setupStages().length-1;renderSetup()});
    scene.querySelector('.setup-continue').addEventListener('click',saveSetup);
    scene.querySelector('.setup-skip').addEventListener('click',finish);
  }
  function saveSetup(){
    try{
      if(setup.habits.length){
        var existing=JSON.parse(localStorage.getItem('lifeos_habits')||'[]');
        if(!Array.isArray(existing))existing=[];
        var nextId=Date.now();
        setup.habits.forEach(function(name){if(!existing.some(function(h){return String(h.name||'').replace(/^\p{Emoji_Presentation}\s*/u,'').toLowerCase()===name.toLowerCase()})){existing.push({id:nextId++,name:name,streak:0,lastDone:''})}});
        localStorage.setItem('lifeos_habits',JSON.stringify(existing));
      }
      var goals=JSON.parse(localStorage.getItem('lifeos_goals')||'[]');if(!Array.isArray(goals))goals=[];
      setup.goals.forEach(function(name){if(!goals.some(function(g){return g.title.toLowerCase()===name.toLowerCase()}))goals.push({id:Date.now()+goals.length,title:name,createdAt:new Date().toISOString(),status:'active'})});
      localStorage.setItem('lifeos_goals',JSON.stringify(goals));
      /* Choose a useful starting tool from the user's selected goal. */
      var goalText=setup.goals.join(' ').toLowerCase(),target='';
      if(/jee|exam|academic|study|school|subject|learn/.test(goalText))target=/jee|exam/.test(goalText)?'card2':'card0';
      else if(/habit|routine|consistent|sleep|exercise|meditat/.test(goalText))target='card3';
      else if(/read|book|revision|remember|flash/.test(goalText))target='card7';
      else if(/skill|coding|project|build|create/.test(goalText))target='card8';
      else if(/decision|choice|reflect/.test(goalText))target='card1';
      else if(/money|save|budget|spend|finance/.test(goalText))target='card6';
      if(target)localStorage.setItem('lifeos_priority_tool',target);
      var profile=JSON.parse(localStorage.getItem('lifeos_study_setup')||'{}');
      if(setup.exam)profile.exam=setup.exam;
      if(setup.subjects.length)profile.subjects=Array.from(new Set((profile.subjects||[]).concat(setup.subjects)));
      profile.updatedAt=new Date().toISOString();localStorage.setItem('lifeos_study_setup',JSON.stringify(profile));
      try{sessionStorage.setItem('lifeos_returning_home','1')}catch(e){}
    }catch(error){alert('Your setup could not be saved. Please try again.');return}
    finish();
  }
  function build(){
    root=document.createElement('section');root.id='welcome-experience';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Welcome to Life OS');
    root.innerHTML='<div class="welcome-grain"></div><div class="welcome-shell"><header class="welcome-top"><div class="welcome-brand">LIFE <span>OS</span></div><div class="welcome-counter">A SYSTEM FOR YOUR NEXT CHAPTER</div><button class="welcome-skip" type="button">Skip intro ↗</button></header><main class="welcome-scene entering" aria-live="polite"></main><footer class="welcome-bottom"><div class="welcome-timeline"><i></i><i></i><i></i><i></i><i></i></div><button class="welcome-next" type="button">NEXT&nbsp; →</button></footer></div>';
    document.body.classList.add('welcome-active');
    /* Defensive mobile fix: hide reminder controls directly as well as via CSS. */
    ['lifeosReminderBell','lifeosReminderPanel'].forEach(function(id){var el=document.getElementById(id);if(el){el.dataset.welcomePreviousDisplay=el.style.display||'';el.style.setProperty('display','none','important');el.style.setProperty('visibility','hidden','important');}});
    document.body.appendChild(root);
    root.querySelector('.welcome-skip').addEventListener('click',finish);
    root.querySelector('.welcome-next').addEventListener('click',next);
    render();
  }
  function render(){
    clearTimer();
    root.querySelector('.welcome-next').style.display='';
    root.querySelector('.welcome-timeline').style.display='';
    var scene=root.querySelector('.welcome-scene'),s=scenes[step];
    scene.classList.remove('entering');void scene.offsetWidth;scene.classList.add('entering');
    scene.innerHTML='<div class="welcome-kicker">'+s.k+'</div>'+s.html;
    root.querySelector('.welcome-counter').textContent='0'+(step+1)+' / 05';
    root.querySelectorAll('.welcome-timeline i').forEach(function(el,i){el.classList.toggle('active',i<=step)});
    root.querySelector('.welcome-next').textContent=step===4?'CHOOSE YOUR PATH':'NEXT  →';
    if(step===4){
      scene.querySelectorAll('[data-choice]').forEach(function(btn){btn.addEventListener('click',function(){selected=btn.getAttribute('data-choice');scene.querySelectorAll('[data-choice]').forEach(function(b){b.setAttribute('aria-pressed',b===btn?'true':'false')});startSetup(selected)})});
      scene.querySelector('.welcome-enter').textContent='PERSONALISE MY LIFE OS  →';
      scene.querySelector('.welcome-enter').addEventListener('click',function(){startSetup(selected)});
      root.querySelector('.welcome-next').textContent='PERSONALISE  →';
      root.querySelector('.welcome-next').style.display='none';
    } else if(!reduced) {
      timer=setTimeout(next,step===0?6500:(step===2?9500:5500));
    }
  }
  function next(){if(!root)return;clearTimer();if(step<4){step++;render()}else finish()}
  function finish(){
    if(!root)return;clearTimer();markSeen();
    try{sessionStorage.setItem('lifeos_welcome_start',selected)}catch(e){}
    root.classList.add('leaving');
    setTimeout(function(){if(root&&root.parentNode)root.parentNode.removeChild(root);root=null;document.body.classList.remove('welcome-active');['lifeosReminderBell','lifeosReminderPanel'].forEach(function(id){var el=document.getElementById(id);if(el){el.style.removeProperty('display');el.style.removeProperty('visibility');delete el.dataset.welcomePreviousDisplay;}})},reduced?0:820);
  }
  function start(){step=0;build()}
  document.addEventListener('DOMContentLoaded',function(){
    if(!safeSeen())start();
    var actions=document.querySelector('.hero-actions');
    if(actions&&!document.getElementById('welcomeReplay')){
      var b=document.createElement('button');b.id='welcomeReplay';b.className='welcome-replay';b.type='button';b.textContent='↻ Replay introduction';
      b.addEventListener('click',function(){if(root)return;start()});actions.parentNode.appendChild(b);
    }
  });
})();
