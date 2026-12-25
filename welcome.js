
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
  function build(){
    root=document.createElement('section');root.id='welcome-experience';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Welcome to Life OS');
    root.innerHTML='<div class="welcome-grain"></div><div class="welcome-shell"><header class="welcome-top"><div class="welcome-brand">LIFE <span>OS</span></div><div class="welcome-counter">A SYSTEM FOR YOUR NEXT CHAPTER</div><button class="welcome-skip" type="button">Skip intro ↗</button></header><main class="welcome-scene entering" aria-live="polite"></main><footer class="welcome-bottom"><div class="welcome-timeline"><i></i><i></i><i></i><i></i><i></i></div><button class="welcome-next" type="button">NEXT&nbsp; →</button></footer></div>';
    document.body.appendChild(root);
    root.querySelector('.welcome-skip').addEventListener('click',finish);
    root.querySelector('.welcome-next').addEventListener('click',next);
    render();
  }
  function render(){
    clearTimer();
    var scene=root.querySelector('.welcome-scene'),s=scenes[step];
    scene.classList.remove('entering');void scene.offsetWidth;scene.classList.add('entering');
    scene.innerHTML='<div class="welcome-kicker">'+s.k+'</div>'+s.html;
    root.querySelector('.welcome-counter').textContent='0'+(step+1)+' / 05';
    root.querySelectorAll('.welcome-timeline i').forEach(function(el,i){el.classList.toggle('active',i<=step)});
    root.querySelector('.welcome-next').textContent=step===4?'CHOOSE YOUR PATH':'NEXT  →';
    if(step===4){
      scene.querySelectorAll('[data-choice]').forEach(function(btn){btn.addEventListener('click',function(){selected=btn.getAttribute('data-choice');scene.querySelectorAll('[data-choice]').forEach(function(b){b.setAttribute('aria-pressed',b===btn?'true':'false')})})});
      scene.querySelector('.welcome-enter').addEventListener('click',finish);
    } else if(!reduced) {
      timer=setTimeout(next,step===0?8000:(step===2?12000:6000));
    }
  }
  function next(){if(!root)return;clearTimer();if(step<4){step++;render()}else finish()}
  function finish(){
    if(!root)return;clearTimer();markSeen();
    try{sessionStorage.setItem('lifeos_welcome_start',selected)}catch(e){}
    root.classList.add('leaving');
    setTimeout(function(){if(root&&root.parentNode)root.parentNode.removeChild(root);root=null},reduced?0:820);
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
