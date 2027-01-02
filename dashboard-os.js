(function(){
  'use strict';
  var root=document.getElementById('dashboard');
  if(!root)return;
  function read(key,fallback){try{var v=JSON.parse(localStorage.getItem(key));return v==null?fallback:v}catch(e){return fallback}}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function todayKey(){return new Date().toDateString()}
  function empty(title,copy,href,label){return '<div class="os-empty"><b>'+esc(title)+'</b><span>'+esc(copy)+'</span>'+(href?'<a href="'+href+'">'+esc(label)+' →</a>':'')+'</div>'}
  function render(){
    var habits=read('lifeos_habits',[]),log=read('lifeos_today',{date:'',done:[]}),goals=read('lifeos_goals',[]),profile=read('lifeos_study_setup',{}),jee=read('lifeos_jee',[]),study=read('lifeOS_entries',read('lifeos',[])),pomo=read('pomo_today',{date:'',count:0});
    if(!Array.isArray(habits))habits=[];if(!Array.isArray(goals))goals=[];if(!Array.isArray(jee))jee=[];if(!Array.isArray(study))study=[];
    if(!log||typeof log!=='object')log={date:'',done:[]};if(!profile||typeof profile!=='object')profile={};if(!pomo||typeof pomo!=='object')pomo={date:'',count:0};
    var done=log.date===todayKey()&&Array.isArray(log.done)?log.done:[];
    var completed=habits.filter(function(h){return h&&done.some(function(id){return String(id)===String(h.id)})}).length;
    var activeGoals=goals.filter(function(g){return g&&(!g.status||g.status==='active')});
    var attempted=jee.reduce(function(n,e){return n+(Number(e.attempted)||0)},0);
    var correct=jee.reduce(function(n,e){return n+(Number(e.correct)||0)},0);
    var accuracy=attempted?Math.round(correct/attempted*100):null;
    var studyAvg=study.length?(study.reduce(function(n,e){return n+(Number(e.explain||0)+Number(e.logic||0)+Number(e.apply||0))/3},0)/study.length).toFixed(1):'Start';
    var sessions=pomo.date===todayKey()?Number(pomo.count)||0:0;
    var subjects=Array.isArray(profile.subjects)?profile.subjects:[];
    var subjectTotals={};
    jee.forEach(function(e){var name=String(e.subject||'Other');if(!subjectTotals[name])subjectTotals[name]={attempted:0,correct:0};subjectTotals[name].attempted+=Number(e.attempted)||0;subjectTotals[name].correct+=Number(e.correct)||0});
    var weakest=null;
    Object.keys(subjectTotals).forEach(function(name){var t=subjectTotals[name];if(t.attempted){var a=t.correct/t.attempted*100;if(!weakest||a<weakest.accuracy)weakest={name:name,accuracy:Math.round(a),attempted:t.attempted}}});
    var weakTopic=jee.filter(function(e){return Number(e.accuracy)<60}).sort(function(a,b){return Number(a.accuracy)-Number(b.accuracy)})[0];
    var nextHabit=habits.find(function(h){return h&&done.indexOf(h.id)===-1});
    var priority=weakTopic?'Revisit '+weakTopic.topic+' — '+weakTopic.accuracy+'% accuracy':(nextHabit?'Complete '+String(nextHabit.name||'one habit')+' today':(activeGoals.length?'Choose one small action for '+(activeGoals[0].title||activeGoals[0].name||'your active goal'):'Add a goal or habit to give your day direction.'));
    var priorityHref=weakTopic?'JEE-tracker/index.html':(nextHabit?'Habit-Tracker/index.html':'#tools');
    var priorityAction=weakTopic?'OPEN JEE TRACKER ↗':(nextHabit?'OPEN HABITS ↗':'EXPLORE TOOLS ↗');
    var insights=[];
    if(weakTopic)insights.push('<div class="os-insight-row"><span>TOPIC TO REVIEW</span><b>'+esc(weakTopic.topic)+'</b><small>'+esc(weakTopic.subject||'JEE')+' · '+Number(weakTopic.accuracy)+'% accuracy</small></div>');
    if(weakest)insights.push('<div class="os-insight-row"><span>SUBJECT PERFORMANCE</span><b>'+esc(weakest.name)+' · '+weakest.accuracy+'%</b><small>Weighted across '+weakest.attempted+' attempted questions</small></div>');
    var lastStudy=study.length?study[study.length-1]:null;
    if(lastStudy){var depth=(Number(lastStudy.explain||0)+Number(lastStudy.logic||0)+Number(lastStudy.apply||0))/3;if(depth<3.5)insights.push('<div class="os-insight-row"><span>STUDY REFLECTION</span><b>Revisit '+esc(lastStudy.topic||'your latest topic')+'</b><small>Latest understanding score · '+depth.toFixed(1)+'/5</small></div>')}
    if(!insights.length)insights.push('<div class="os-insight-row"><span>YOUR INSIGHTS</span><b>Patterns appear as you use Life OS.</b><small>Log study sessions or practice results to see useful signals here.</small></div>');
    /* Bring the onboarding-recommended tool to the first position without changing its category. */
    var priorityId=read('lifeos_priority_tool','');
    if(priorityId){var priorityCard=document.getElementById(priorityId),category=priorityCard&&priorityCard.closest('.tool-category'),grid=priorityCard&&priorityCard.parentElement;if(priorityCard&&category&&grid){priorityCard.classList.add('is-priority-tool');grid.insertBefore(priorityCard,grid.firstElementChild);var firstCategory=document.querySelector('#tools + .tool-category');if(firstCategory&&category!==firstCategory)category.parentNode.insertBefore(category,firstCategory);}}
    var area=document.getElementById('osCommandCentre');
    if(!area){area=document.createElement('section');area.id='osCommandCentre';area.className='os-command-centre';root.appendChild(area)}
    var habitHtml=habits.length?habits.slice(0,6).map(function(h){if(!h)return '';var isDone=done.indexOf(h.id)!==-1;return '<div class="os-habit-row"><span class="os-status '+(isDone?'done':'')+'">'+(isDone?'✓':'•')+'</span><span>'+esc(h.name||'Untitled habit')+'</span><small>'+(isDone?'DONE':'UP NEXT')+'</small></div>'}).join(''):empty('No habits yet','Choose suggested habits or add your own.','Habit-Tracker/index.html','Open Habit Tracker');
    var goalHtml=activeGoals.length?activeGoals.slice(0,4).map(function(g){return '<div class="os-goal-row"><span class="os-goal-mark">✦</span><span>'+esc(g.title||g.name||'Untitled goal')+'</span><small>ACTIVE</small></div>'}).join(''):empty('No active goals','Add something meaningful you want to work towards.','#tools','Explore tools');
    var studyMeta=profile.exam?'<div class="os-study-exam">'+esc(profile.exam)+'</div>':'';
    var subjectMeta=subjects.length?'<div class="os-subjects">'+subjects.map(function(x){return '<span>'+esc(x)+'</span>'}).join('')+'</div>':empty('Study space not configured','Choose an exam objective and subjects.','Study-tracker/index.html','Open Study Tracker');
    var stats='<div class="os-overview-stats"><div><strong>'+(habits.length?completed+'/'+habits.length:'Start')+'</strong><span>Habits today</span></div><div><strong>'+(activeGoals.length||'Add one')+'</strong><span>Active goals</span></div><div><strong>'+(attempted||'Begin')+'</strong><span>JEE questions</span></div><div><strong>'+(sessions||'Start')+'</strong><span>Focus sessions</span></div></div>';
    var oldHeader=root.querySelector('.dashboard-header');if(oldHeader)oldHeader.hidden=true;
    var oldStats=root.querySelector('.dash-stats');if(oldStats)oldStats.hidden=true;
    var oldFocus=root.querySelector('.focus-section');if(oldFocus)oldFocus.hidden=true;
    var date=new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
    area.innerHTML='<div class="os-command-head"><div><span class="os-command-kicker">YOUR PERSONAL SYSTEM</span><h2>Command Centre</h2><p>'+date+' · One clear view of what matters now.</p></div><button type="button" class="os-refresh" id="osRefresh">↻ Refresh</button></div>'+stats+
      '<div class="os-command-grid"><article class="os-panel os-priority"><div class="os-panel-head"><span>✧ TODAY\'S PRIORITY</span><a href="'+priorityHref+'">'+priorityAction+'</a></div><h3>'+esc(priority)+'</h3><p>Suggested from your saved activity. You stay in control of what to do next.</p></article>'+
      '<article class="os-panel"><div class="os-panel-head"><span>DAILY HABITS</span><a href="Habit-Tracker/index.html">OPEN ↗</a></div><div class="os-panel-metric">'+completed+' <small>/ '+habits.length+' complete</small></div><div class="os-progress"><i style="width:'+(habits.length?Math.round(completed/habits.length*100):0)+'%"></i></div>'+habitHtml+'</article>'+
      '<article class="os-panel"><div class="os-panel-head"><span>ACTIVE GOALS</span><a href="#tools">EXPLORE ↗</a></div>'+goalHtml+'</article>'+
      '<article class="os-panel"><div class="os-panel-head"><span>STUDY & JEE</span><a href="Study-tracker/index.html">STUDY ↗</a></div>'+studyMeta+'<div class="os-learning-stats"><div><b>'+studyAvg+'</b><small>Study depth / 5</small></div><div><b>'+(accuracy===null?'Begin':accuracy+'%')+'</b><small>Weighted JEE accuracy</small></div><div><b>'+(jee.length||'Start')+'</b><small>Practice sessions</small></div></div>'+subjectMeta+'</article>'+
      '<article class="os-panel os-insights"><div class="os-panel-head"><span>PERSONALISED INSIGHTS</span><span class="os-data-note">FROM SAVED RECORDS</span></div>'+insights.join('')+'</article></div>'+
      '<div class="os-command-bottom"><span>Your records stay in this browser. Refresh after returning from a tracker to update this view.</span><span><a class="os-open-study" href="Study-tracker/index.html">OPEN STUDY TRACKER ↗</a> · <a class="os-open-study" href="Data-Vault/index.html">DATA VAULT ↗</a></span></div>';
    document.getElementById('osRefresh').addEventListener('click',render);
    root.style.display='block';root.classList.add('show');
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
  window.addEventListener('pageshow',render);
  window.addEventListener('storage',render);
})();