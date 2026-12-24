
(function(){
  'use strict';
  var KEY='lifeos_welcome_v1_seen';
  var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root=null,step=0,timer=null,selected='Explore everything',transitioning=false;
  var scenes=[
    {k:'A BETTER WAY TO MOVE FORWARD',html:'<div class="welcome-wordmark" aria-label="Life OS"><span class="wordmark-life">LIFE</span><span class="wordmark-os">OS</span></div><div class="welcome-rule"></div><p class="welcome-copy">Life doesn’t organise itself.<br><strong style="color:#e7c66f">Build the system that moves you forward.</strong></p>'},
    {k:'EVERYTHING CONNECTS',html:'<div class="welcome-orbit"><div class="welcome-node" aria-label="Focus">◷<small>FOCUS</small></div><div class="welcome-node" aria-label="Reflect">⌁<small>REFLECT</small></div><div class="welcome-node" aria-label="Build">✦<small>BUILD</small></div><div class="welcome-node" aria-label="Grow">↗<small>GROW</small></div><div class="welcome-core">YOU</div><span class="welcome-orbit-pulse"></span></div><h1 class="welcome-title">Your goals.<br>Your habits.<br><span class="gold">Your progress.</span></h1><p class="welcome-copy">Small actions become patterns. Patterns create momentum. Life OS helps you see the connection.</p>'},
    {k:'IT STARTED WITH A THOUGHT',html:'<div class="welcome-origin"><div class="welcome-origin-line"><i></i><span>THE IDEA</span></div><div class="welcome-story">“What if I did something different?”<span>Build something. Learn new skills. Create better habits. Work towards bigger goals.</span></div><div class="welcome-origin-steps"><div><b>01</b><span>One idea</span></div><div><b>02</b><span>A project</span></div><div><b>03</b><span>A system</span></div></div></div><p class="welcome-copy">The journey is still being built.<br><strong style="color:#e7c66f">This is Life OS.</strong></p>'},
    {k:'ONE SYSTEM. MANY LEVERS.',html:'<h1 class="welcome-title">Everything you need<br><span class="gold">to keep moving.</span></h1><div class="welcome-toolgrid"><button class="welcome-tool" type="button" data-tool="Study Tracker"><b>◷</b><span>Study Tracker</span><small>Plan and reflect</small></button><button class="welcome-tool" type="button" data-tool="JEE Progress"><b>⌁</b><span>JEE Progress</span><small>Track practice</small></button><button class="welcome-tool" type="button" data-tool="Habit Tracker"><b>✦</b><span>Habit Tracker</span><small>Build consistency</small></button><button class="welcome-tool" type="button" data-tool="Analytics"><b>↗</b><span>Analytics</span><small>See patterns</small></button><button class="welcome-tool" type="button" data-tool="Pomodoro"><b>Ⅱ</b><span>Pomodoro</span><small>Protect focus</small></button><button class="welcome-tool" type="button" data-tool="Decision Journal"><b>◇</b><span>Decision Journal</span><small>Think clearly</small></button><button class="welcome-tool" type="button" data-tool="Expense Tracker"><b>＋</b><span>Expense Tracker</span><small>Track spending</small></button><button class="welcome-tool" type="button" data-tool="Flashcards"><b>▤</b><span>Flashcards</span><small>Recall actively</small></button></div><p class="welcome-copy" id="welcome-tool-hint">Select a tool to preview its purpose. Start with one; explore the rest anytime.</p>'},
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
    if(step===3){
      scene.querySelectorAll('[data-tool]').forEach(function(btn){btn.addEventListener('click',function(){scene.querySelectorAll('[data-tool]').forEach(function(b){b.setAttribute('aria-pressed',b===btn?'true':'false')});var hint=scene.querySelector('#welcome-tool-hint');if(hint)hint.textContent=btn.getAttribute('data-tool')+' selected. You can open it from your workspace after the introduction.'})});
    }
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
