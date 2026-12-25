(function(){
  'use strict';
  var root=document.getElementById('dashboard');
  if(!root)return;
  function read(key,fallback){try{var v=JSON.parse(localStorage.getItem(key));return v==null?fallback:v}catch(e){return fallback}}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function todayKey(){return new Date().toDateString()}
  function empty(title,copy,href,label){return '<div class="os-empty"><b>'+title+'</b><span>'+copy+'</span>'+(href?'<a href="'+href+'">'+label+' →</a>':'')+'</div>'}
  function render(){
    var habits=read('lifeos_habits',[]),log=read('lifeos_today',{date:'',done:[]}),goals=read('lifeos_goals',[]),profile=read('lifeos_study_setup',{}),jee=read('lifeos_jee',[]),study=read('lifeOS_entries',read('lifeos',[])),pomo=read('pomo_today',{date:'',count:0});
    if(!Array.isArray(habits))habits=[];if(!Array.isArray(goals))goals=[];if(!Array.isArray(jee))jee=[];if(!Array.isArray(study))study=[];
    var done=log.date===todayKey()&&Array.isArray(log.done)?log.done:[];
    var completed=habits.filter(function(h){return done.indexOf(h.id)!==-1}).length;
    var activeGoals=goals.filter(function(g){return !g.status||g.status==='active'});
    var totalQuestions=jee.reduce(function(n,e){return n+(Number(e.attempted)||0)},0);
    var avg=jee.length?Math.round(jee.reduce(function(n,e){return n+(Number(e.accuracy)||0)},0)/jee.length):0;
    var studyAvg=study.length?((study.reduce(function(n,e){return n+(Number(e.explain)+Number(e.logic)+Number(e.apply))/3},0)/study.length).toFixed(1)):'—';
    var sessions=pomo.date===todayKey()?Number(pomo.count)||0:0;
    var weak=jee.filter(function(e){return Number(e.accuracy)<60}).sort(function(a,b){return a.accuracy-b.accuracy})[0];
    var focus=weak?('Revisit '+weak.topic+' — '+weak.accuracy+'% accuracy'):(!habits.length&&!activeGoals.length&&!jee.length&&!study.length?'Start by adding a habit or goal. Your recommendations will become more useful as you use Life OS.':(habits.length>completed?'Complete one of your selected habits today.':'Review your active goals and choose one small next step.'));
    var area=document.getElementById('osCommandCentre');
    if(!area){area=document.createElement('section');area.id='osCommandCentre';area.className='os-command-centre';root.appendChild(area)}
    var habitHtml=habits.length?habits.slice(0,6).map(function(h){var isDone=done.indexOf(h.id)!==-1;return '<div class="os-habit-row"><span class="os-status '+(isDone?'done':'')+'">'+(isDone?'✓':'•')+'</span><span>'+esc(h.name)+'</span><small>'+(isDone?'DONE':'UP NEXT')+'</small></div>'}).join(''):empty('No habits yet','Choose a few habits to start building consistency.','Habit-Tracker/index.html','Open Habit Tracker');
    var goalHtml=activeGoals.length?activeGoals.slice(0,4).map(function(g){return '<div class="os-goal-row"><span class="os-goal-mark">✦</span><span>'+esc(g.title||g.name||'Untitled goal')+'</span><small>ACTIVE</small></div>'}).join(''):empty('No active goals','Add something meaningful you want to work towards.','index.html#welcomeReplay','Set up goals');
    var subjects=Array.isArray(profile.subjects)?profile.subjects:[];
    var studyMeta=profile.exam?'<div class="os-study-exam">'+esc(profile.exam)+'</div>':'';
    var subjectMeta=subjects.length?'<div class="os-subjects">'+subjects.map(function(x){return '<span>'+esc(x)+'</span>'}).join('')+'</div>':empty('Study space not configured','Choose an exam objective and subjects.','Study-tracker/index.html','Open Study Tracker');
    var stats='<div class="os-overview-stats"><div><strong>'+completed+'/'+habits.length+'</strong><span>Habits today</span></div><div><strong>'+activeGoals.length+'</strong><span>Active goals</span></div><div><strong>'+totalQuestions+'</strong><span>JEE questions</span></div><div><strong>'+sessions+'</strong><span>Focus sessions</span></div></div>';
    area.innerHTML='<div class="os-command-head"><div><span class="os-command-kicker">YOUR PERSONAL SYSTEM</span><h2>Command Centre</h2><p>One clear view of what matters now.</p></div><button type="button" class="os-refresh" id="osRefresh">↻ Refresh</button></div>'+stats+
      '<div class="os-command-grid"><article class="os-panel os-priority"><div class="os-panel-head"><span>✧ TODAY'S PRIORITY</span><a href="JEE-tracker/index.html">VIEW TRACKERS ↗</a></div><h3>'+esc(focus)+'</h3><p>Use your saved activity to decide what deserves attention next.</p></article>'+
      '<article class="os-panel"><div class="os-panel-head"><span>DAILY HABITS</span><a href="Habit-Tracker/index.html">OPEN ↗</a></div><div class="os-panel-metric">'+completed+' <small>/ '+habits.length+' complete</small></div><div class="os-progress"><i style="width:'+(habits.length?Math.round(completed/habits.length*100):0)+'%"></i></div>'+habitHtml+'</article>'+
      '<article class="os-panel"><div class="os-panel-head"><span>ACTIVE GOALS</span><a href="#tools">EXPLORE ↗</a></div>'+goalHtml+'</article>'+
      '<article class="os-panel"><div class="os-panel-head"><span>STUDY & JEE</span><a href="Study-tracker/index.html">STUDY ↗</a></div>'+studyMeta+'<div class="os-learning-stats"><div><b>'+studyAvg+'</b><small>Study depth / 5</small></div><div><b>'+avg+'%</b><small>JEE accuracy</small></div><div><b>'+jee.length+'</b><small>Practice sessions</small></div></div>'+subjectMeta+'</article></div>'+
      '<div class="os-command-foot">Your information stays in this browser. Figures update from your saved Life OS trackers.</div>';
    document.getElementById('osRefresh').addEventListener('click',render);
    root.style.display='block';root.classList.add('show');
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
  window.addEventListener('pageshow',render);
  window.addEventListener('storage',render);
})();