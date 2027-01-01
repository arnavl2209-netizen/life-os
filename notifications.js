/* Life OS reminders — local, opt-in reminders while the site is open. */
(function(){
  'use strict';
  if(document.getElementById('lifeosReminderBell')) return;
  var KEY='lifeos_notification_settings', BLOCKS='lifeos_notification_blocks';
  var defaults={study:true,habits:true,pomodoro:true,weekly:true,motivation:true,lead:10,quietStart:'22:00',quietEnd:'07:00'};
  function read(k,f){try{var v=JSON.parse(localStorage.getItem(k));return v==null?f:v}catch(e){return f}}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(settings));localStorage.setItem(BLOCKS,JSON.stringify(blocks))}catch(e){}}
  var settings=Object.assign({},defaults,read(KEY,{})),blocks=read(BLOCKS,[]);
  if(!Array.isArray(blocks))blocks=[];
  var style=document.createElement('style');
  style.textContent=`
  body.welcome-active #lifeosReminderBell,body.welcome-active #lifeosReminderPanel{display:none!important;visibility:hidden!important;pointer-events:none!important}
  #lifeosReminderBell{position:fixed;right:24px;top:22px;z-index:9998;width:52px;height:52px;border-radius:50%;border:1px solid rgba(201,168,76,.55);background:#171510;color:#e8c96a;font-size:21px;box-shadow:0 8px 30px #0008;cursor:pointer}
  #lifeosReminderPanel{position:fixed;right:22px;top:84px;z-index:9999;width:min(370px,calc(100vw - 28px));max-height:min(76vh,680px);overflow:auto;padding:20px;border:1px solid rgba(201,168,76,.25);border-radius:18px;background:#111;color:#eee;box-shadow:0 18px 55px #000b;display:none;font:14px/1.5 system-ui,sans-serif}
  #lifeosReminderPanel.open{display:block}#lifeosReminderPanel h2{font-size:19px;color:#e8c96a;margin:0 0 4px}#lifeosReminderPanel p{color:#999;font-size:12px;margin:0 0 14px}
  #lifeosReminderPanel .lr-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid #ffffff12}
  #lifeosReminderPanel label{font-size:13px}#lifeosReminderPanel small{display:block;color:#888;font-size:11px}
  #lifeosReminderPanel input[type=time],#lifeosReminderPanel input[type=text],#lifeosReminderPanel select{background:#1b1b1b;color:#eee;border:1px solid #39352a;border-radius:8px;padding:8px;max-width:150px}
  #lifeosReminderPanel input[type=checkbox]{accent-color:#c9a84c;width:17px;height:17px}
  #lifeosReminderPanel button{background:#c9a84c;color:#15120a;border:0;border-radius:9px;padding:9px 12px;font-weight:700;cursor:pointer}
  #lifeosReminderPanel .lr-add{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0}#lifeosReminderPanel .lr-add input{min-width:0;flex:1}
  #lifeosReminderPanel .lr-block{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 0;color:#ddd;font-size:12px}
  #lifeosReminderPanel .lr-block button{padding:4px 8px;background:#30251a;color:#e8c96a}
  #lifeosToast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,20px);opacity:0;pointer-events:none;z-index:10000;background:#181611;border:1px solid #c9a84c66;color:#f4e6bd;padding:12px 17px;border-radius:12px;box-shadow:0 10px 30px #0009;transition:.2s;max-width:calc(100vw - 32px);font:13px system-ui}
  #lifeosToast.show{opacity:1;transform:translate(-50%,0)}
  `;
  document.head.appendChild(style);
  var bell=document.createElement('button');bell.id='lifeosReminderBell';bell.type='button';bell.setAttribute('aria-label','Open reminders');bell.textContent='♧';
  var panel=document.createElement('section');panel.id='lifeosReminderPanel';panel.setAttribute('aria-label','Reminder settings');
  var toast=document.createElement('div');toast.id='lifeosToast';document.body.append(bell,panel,toast);
  function syncWelcomeVisibility(){var active=document.body.classList.contains('welcome-active');[bell,panel].forEach(function(el){if(active){el.style.setProperty('display','none','important');el.style.setProperty('visibility','hidden','important');el.style.setProperty('pointer-events','none','important')}else{el.style.removeProperty('display');el.style.removeProperty('visibility');el.style.removeProperty('pointer-events')}})}
  syncWelcomeVisibility();
  if(window.MutationObserver){new MutationObserver(syncWelcomeVisibility).observe(document.body,{attributes:true,attributeFilter:['class']});}
  function escape(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function row(key,title,desc){return '<div class="lr-row"><label>'+title+'<small>'+desc+'</small></label><input type="checkbox" data-setting="'+key+'" '+(settings[key]?'checked':'')+'></div>'}
  function render(){
    panel.innerHTML='<h2>Reminders</h2><p>Gentle nudges to help you return to the plans you made.</p>'+
      row('study','Study blocks','Remind me before a planned block')+
      row('habits','Habit reminders','Daily nudge to check my habits')+
      row('pomodoro','Pomodoro','Focus-session completion alerts')+
      row('weekly','Weekly review','Sunday progress reminder')+
      row('motivation','Motivational messages','Occasional encouraging notes')+
      '<div class="lr-row"><label>Reminder lead time<small>How early before a block starts</small></label><select data-setting="lead">'+[5,10,15,30].map(function(n){return '<option value="'+n+'" '+(Number(settings.lead)===n?'selected':'')+'>'+n+' minutes</option>'}).join('')+'</select></div>'+
      '<div class="lr-row"><label>Quiet hours start</label><input type="time" data-setting="quietStart" value="'+escape(settings.quietStart)+'"></div>'+
      '<div class="lr-row"><label>Quiet hours end</label><input type="time" data-setting="quietEnd" value="'+escape(settings.quietEnd)+'"></div>'+
      '<h3 style="font-size:14px;margin:16px 0 5px;color:#e8c96a">My study blocks</h3><p>Add the blocks you want Life OS to remind you about.</p>'+
      '<div class="lr-add"><input id="lrBlockName" type="text" maxlength="48" placeholder="e.g. Physics revision"><input id="lrBlockTime" type="time" value="17:00"><button id="lrAddBlock" type="button">Add</button></div>'+
      (blocks.length?blocks.map(function(b,i){return '<div class="lr-block"><span>'+escape(b.name)+' · '+escape(b.time)+'</span><button type="button" data-remove="'+i+'" aria-label="Remove '+escape(b.name)+'">Remove</button></div>'}).join(''):'<small style="color:#888">No blocks added yet.</small>')+
      '<p style="margin-top:14px">Browser notifications need your permission. Reminders run while Life OS is open; background push when the site is closed needs a push service.</p>'+
      '<button id="lrEnable" type="button">Enable browser notifications</button>';
    panel.querySelectorAll('[data-setting]').forEach(function(el){el.addEventListener('change',function(){settings[el.dataset.setting]=el.type==='checkbox'?el.checked:(el.dataset.setting==='lead'?Number(el.value):el.value);save()})});
    document.getElementById('lrAddBlock').onclick=function(){var name=document.getElementById('lrBlockName').value.trim(),time=document.getElementById('lrBlockTime').value;if(!name||!time)return;blocks.push({name:name,time:time});save();render()};
    panel.querySelectorAll('[data-remove]').forEach(function(el){el.onclick=function(){blocks.splice(Number(el.dataset.remove),1);save();render()}});
    document.getElementById('lrEnable').onclick=function(){if(!('Notification'in window)){show('This browser does not support browser notifications.');return}Notification.requestPermission().then(function(p){show(p==='granted'?'Notifications enabled.':'Notifications are still off in browser settings.')})};
  }
  function show(msg){toast.textContent=msg;toast.classList.add('show');clearTimeout(show.t);show.t=setTimeout(function(){toast.classList.remove('show')},6500);if('Notification'in window&&Notification.permission==='granted'&&!quietNow())try{new Notification('Life OS',{body:msg,icon:'/life-os/icon-192.png'})}catch(e){}}
  function quietNow(){var d=new Date(),now=d.getHours()*60+d.getMinutes();function mins(s){var a=s.split(':');return Number(a[0])*60+Number(a[1])}var a=mins(settings.quietStart),b=mins(settings.quietEnd);return a===b?false:(a<b?now>=a&&now<b:now>=a||now<b)}
  var fired=read('lifeos_notification_fired',{});
  if(!fired||typeof fired!=='object'||Array.isArray(fired))fired={};
  function mark(key){fired[key]=1;try{localStorage.setItem('lifeos_notification_fired',JSON.stringify(fired))}catch(e){}}
  function check(){
    var d=new Date(),today=d.toDateString(),now=d.getHours()*60+d.getMinutes();
    if(quietNow())return;
    if(settings.study)blocks.forEach(function(b){var x=b.time.split(':');var target=Number(x[0])*60+Number(x[1])-Number(settings.lead);var key=today+'|block|'+b.name+'|'+b.time;if(now>=target&&now-target<=5&&!fired[key]){mark(key);show('Your '+b.name+' block starts in '+settings.lead+' minutes. Ready when you are?')}})
    if(settings.habits&&now>=18*60&&now<18*60+30&&!fired[today+'|habit']){mark(today+'|habit');show('A gentle reminder to check in with your habits today.')};
    if(settings.weekly&&d.getDay()===0&&now>=18*60&&now<18*60+30&&!fired[today+'|weekly']){mark(today+'|weekly');show('Your weekly review is ready. Take a moment to reflect on your progress.')};
    if(settings.motivation&&now>=9*60&&now<9*60+30&&!fired[today+'|motivation']){mark(today+'|motivation');show('Small steps add up. Choose one thing that matters today.')};
  }
  bell.onclick=function(){panel.classList.toggle('open');if(panel.classList.contains('open'))render()};
  document.addEventListener('click',function(e){if(!panel.contains(e.target)&&e.target!==bell)panel.classList.remove('open')});
  render();setInterval(check,15000);check();
  document.addEventListener('visibilitychange',function(){if(!document.hidden)check()});
  window.addEventListener('pageshow',check);
})();