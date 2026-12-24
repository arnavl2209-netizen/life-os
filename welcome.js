
(function(){
  'use strict';
  var KEY='lifeos_welcome_v1_seen';
  var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root=null,step=0,timer=null,selected='Explore everything',transitioning=false;
  var scenes=[
    {k:'A BETTER WAY TO MOVE FORWARD',html:'<div class="welcome-wordmark" aria-label="Life OS"><span class="wordmark-life">LIFE</span><span class="wordmark-os">OS</span></div><div class="welcome-rule"></div><p class="welcome-copy">Life doesn’t organise itself.<br><strong style="color:#e7c66f">Build the system that moves you forward.</strong></p>'},
    {k:'EVERYTHING CONNECTS',html:'<div class="welcome-orbit"><div class="welcome-node">◷</div><div class="welcome-node">⌁</div><div class="welcome-node">✦</div><div class="welcome-node">↗</div><div class="welcome-core">YOU</div></div><h1 class="welcome-title">Your goals.<br>Your habits.<br><span class="gold">Your progress.</span></h1><p class="welcome-copy">One connected space to turn intention into consistent action.</p>'},
    {k:'IT STARTED WITH A THOUGHT',html:'<div class="welcome-story">“What if I did something different?”<span>Build something. Learn new skills. Create better habits. Work towards bigger goals.</span></div><div class="welcome-rule"></div><p class="welcome-copy">One idea became a project. The project became a workspace.<br><strong style="color:#e7c66f">This is Life OS.</strong></p>'},
    {k:'ONE SYSTEM. MANY LEVERS.',html:'<h1 class="welcome-title">Everything you need<br><span class="gold">to keep moving.</span></h1><div class="welcome-toolgrid"><div class="welcome-tool"><b>◷</b>Study Tracker</div><div class="welcome-tool"><b>⌁</b>JEE Progress</div><div class="welcome-tool"><b>✦</b>Habit Tracker</div><div class="welcome-tool"><b>↗</b>Analytics</div><div class="welcome-tool"><b>Ⅱ</b>Pomodoro</div><div class="welcome-tool"><b>◇</b>Decision Journal</div><div class="welcome-tool"><b>＋</b>Expense Tracker</div><div class="welcome-tool"><b>▤</b>Flashcards</div></div><p class="welcome-copy">Start with one. Let your own data shape what comes next.</p>'},
    {k:'MAKE IT YOURS',html:'<h1 class="welcome-title">Where do you want<br>to begin?</h1><p class="welcome-copy">Choose a starting point. You can explore everything later.</p><div class="welcome-choices"><button class="welcome-choice" data-choice="My studies" aria-pressed="false">My studies</button><button class="welcome-choice" data-choice="My goals" aria-pressed="false">My goals</button><button class="welcome-choice" data-choice="My habits" aria-pressed="false">My habits</button><button class="welcome-choice" data-choice="Explore everything" aria-pressed="true">Explore everything</button></div>'}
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
    clearTimer();transitioning=false;
    var scene=root.querySelector('.welcome-scene'),s=scenes[step];
    scene.classList.remove('entering');void scene.offsetWidth;scene.classList.add('entering');
    scene.innerHTML='<div class="welcome-kicker">'+s.k+'</div>'+s.html;
    root.querySelector('.welcome-counter').textContent='0'+(step+1)+' / 05';
    root.querySelectorAll('.welcome-timeline i').forEach(function(el,i){el.classList.toggle('active',i<=step)});
    root.querySelector('.welcome-next').textContent=step===4?'ENTER LIFE OS  →':'NEXT  →';
    if(step===4){
      scene.querySelectorAll('[data-choice]').forEach(function(btn){btn.addEventListener('click',function(){selected=btn.getAttribute('data-choice');scene.querySelectorAll('[data-choice]').forEach(function(b){b.setAttribute('aria-pressed',b===btn?'true':'false')})})});
      if(!reduced) timer=setTimeout(finish,6000);
    } else if(!reduced) {
      timer=setTimeout(next,6000);
    }
  }
  function next(){
    if(!root||transitioning)return;
    clearTimer();
    if(step>=4){finish();return}
    transitioning=true;
    var button=root.querySelector('.welcome-next');
    var scene=root.querySelector('.welcome-scene');
    if(button)button.disabled=true;
    if(reduced){step++;render();return}
    scene.classList.remove('entering');
    scene.classList.add('exiting');
    setTimeout(function(){
      if(!root)return;
      step++;
      render();
      if(button)button.disabled=false;
    },210);
  }
  function finish(){
    if(!root)return;clearTimer();transitioning=true;markSeen();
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
