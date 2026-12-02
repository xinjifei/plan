var UiApp=(function(){
  var app=document.getElementById('app');
  var query='',filter='all',selectedGroup={main:undefined,math:undefined};
  var icons={
    home:'<path d="m3 10 9-7 9 7v10H3Z"/><path d="M9 20v-7h6v7"/>',
    catalog:'<circle cx="5" cy="6" r="1"/><circle cx="5" cy="12" r="1"/><circle cx="5" cy="18" r="1"/><path d="M9 6h11M9 12h11M9 18h11"/>',
    menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
    arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
    back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
    chevron:'<path d="m9 5 7 7-7 7"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    circle:'<circle cx="12" cy="12" r="8"/>',
    play:'<path d="m9 5 10 7-10 7Z"/>',
    search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
    link:'<path d="m9 15 6-6m-7 8-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2-1 1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0" transform="translate(1 0)"/>'
  };
  function icon(name){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||icons.circle)+'</svg>'}
  function escapeHtml(value){return String(value==null?'':value).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function dayUrl(day){return '#day/'+day.kind+'/'+day.number}
  function trackUrl(kind){return '#courses/'+kind}
  function progress(done,total,label){return '<div class="progress" role="progressbar" aria-label="'+escapeHtml(label)+'" aria-valuenow="'+done+'" aria-valuemin="0" aria-valuemax="'+total+'"><span style="width:'+(total?done/total*100:0)+'%"></span></div>'}
  function statusHtml(day){
    var status=UiModel.status(day),labels={done:'已完成',active:'学习中',todo:'未完成'};
    return '<span class="status '+status+'">'+icon(status==='done'?'check':status==='active'?'play':'circle')+labels[status]+'</span>';
  }
  function parseRoute(){
    var hash=(location.hash||'#overview').slice(1),parts=hash.split('/');
    if(hash==='overview'||hash==='home'||hash==='')return {view:'home',kind:'main'};
    if(hash==='outline')return {view:'outline',kind:'main'};
    if(hash==='main'||hash==='math')return {view:'courses',kind:hash};
    if(parts[0]==='courses'&&(parts[1]==='main'||parts[1]==='math'))return {view:'courses',kind:parts[1]};
    if(parts[0]==='day'&&(parts[1]==='main'||parts[1]==='math'))return dayRoute(parts[1],parts[2]);
    var old=hash.match(/^(?:read-)?(main|math)-(\d+)$/);
    if(old)return dayRoute(old[1],old[2]);
    return {view:'home',kind:'main'};
  }
  function dayRoute(kind,number){
    var day=UiModel.get(kind,Number(number));
    return day?{view:'day',kind:kind,day:day}:{view:'home',kind:'main'};
  }
  function shell(route,content){
    var overall=UiModel.totalPercent();
    return '<div class="global-progress" role="progressbar" aria-label="总进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+overall+'"><span style="width:'+overall+'%"></span></div>'+
      '<header class="mobile-header"><button class="icon-btn" data-action="menu" aria-label="打开导航" aria-expanded="false">'+icon('menu')+'</button></header>'+
      '<aside class="sidebar" aria-label="主导航"><nav class="primary-nav">'+
      '<a href="#home" aria-label="今日" title="今日" '+(route.view==='home'?'aria-current="page"':'')+'>'+icon('home')+'</a>'+
      '<a href="#outline" aria-label="目录" title="目录" '+(route.view==='outline'||route.view==='courses'?'aria-current="page"':'')+'>'+icon('catalog')+'</a></nav></aside>'+
      '<main id="main" tabindex="-1">'+content+'</main>';
  }
  function trackTabs(kind){
    return '<nav class="track-tabs" aria-label="选择课程"><a href="#courses/main" '+(kind==='main'?'aria-current="page"':'')+'>主线</a><a href="#courses/math" '+(kind==='math'?'aria-current="page"':'')+'>数学</a></nav>';
  }
  function homeCard(kind){
    var track=UiModel.tracks[kind],day=UiModel.next(kind),done=UiModel.doneCount(kind),pct=UiModel.percent(kind);
    if(!day)return '';
    return '<section class="focus-panel"><div class="section-head"><h2>'+track.label+'</h2><span class="percent">'+pct+'<small>%</small></span></div>'+progress(done,track.days.length,track.label+'进度')+
      '<div class="lesson-heading"><span class="day-code">'+day.code+'</span><h3>'+escapeHtml(day.title)+'</h3></div><p class="lesson-description">'+escapeHtml(day.description)+'</p>'+
      '<div class="focus-action"><a class="btn primary" href="'+dayUrl(day)+'">打开 '+icon('arrow')+'</a><a class="text-link" href="'+trackUrl(kind)+'">查看目录</a></div></section>';
  }
  function renderHome(){
    return '<div class="page-head home-page-head"><h1>今日</h1></div><div class="home-grid">'+homeCard('main')+homeCard('math')+'</div>';
  }
  function renderOutlineDay(day,kind){
    var content=kind==='main'?'<strong>'+escapeHtml(day.title)+'</strong><span>'+day.code+'</span>':'<span>'+day.code+'</span><strong>'+escapeHtml(day.title)+'</strong>';
    return '<a href="'+dayUrl(day)+'" class="plan-map-day '+UiModel.status(day)+'">'+content+'</a>';
  }
  function renderOutlineTrack(kind){
    var track=UiModel.tracks[kind],done=UiModel.doneCount(kind);
    return '<section class="plan-map-track '+kind+'"><header class="plan-map-track-head"><div><h2>'+track.label+'</h2><p>'+done+' / '+track.days.length+'</p></div><a class="text-link" href="'+trackUrl(kind)+'">查看列表 '+icon('arrow')+'</a></header><div class="plan-map-groups">'+track.groups.map(function(group,index){
      return '<details class="plan-map-group" open><summary><span class="group-index">'+(index+1)+'</span><strong>'+escapeHtml(group.title)+'</strong></summary><div class="plan-map-sections">'+group.sections.map(function(section){
        return '<section class="plan-map-section">'+(section.title?'<h3>'+escapeHtml(section.title)+'</h3>':'')+'<div class="plan-map-days">'+section.days.map(function(day){return renderOutlineDay(day,kind)}).join('')+'</div></section>';
      }).join('')+'</div></details>';
    }).join('')+'</div></section>';
  }
  function renderOutline(){
    return '<div class="page-head"><h1>目录</h1></div><div class="plan-map"><div class="plan-map-axis" aria-hidden="true"></div>'+renderOutlineTrack('main')+renderOutlineTrack('math')+'</div>';
  }
  function groupIndexForDay(kind,day){
    var groups=UiModel.tracks[kind].groups;
    for(var i=0;i<groups.length;i++)for(var j=0;j<groups[i].sections.length;j++)if(groups[i].sections[j].days.some(function(item){return item.id===day.id}))return i;
    return 0;
  }
  function renderCourses(kind){
    var track=UiModel.tracks[kind],next=UiModel.next(kind);
    if(typeof selectedGroup[kind]==='undefined')selectedGroup[kind]=groupIndexForDay(kind,next);
    return '<div class="page-head"><h1>'+track.label+'</h1><a class="btn primary" href="'+dayUrl(next)+'">'+next.code+' '+icon('arrow')+'</a></div>'+trackTabs(kind)+
      '<div class="catalog-toolbar"><label class="search-field">'+icon('search')+'<input id="course-search" type="search" placeholder="搜索" aria-label="搜索标题或编号" value="'+escapeHtml(query)+'"></label><label class="status-filter"><select id="status-filter" aria-label="状态"><option value="all">全部</option><option value="done" '+(filter==='done'?'selected':'')+'>已完成</option><option value="todo" '+(filter==='todo'?'selected':'')+'>未完成</option></select></label></div>'+
      '<div class="catalog-layout"><nav class="stage-nav" aria-label="按阶段浏览"><button data-group="all" '+(selectedGroup[kind]===null?'aria-current="true"':'')+'>全部<span>'+UiModel.doneCount(kind)+' / '+track.days.length+'</span></button>'+track.groups.map(function(group,index){
        var days=[];group.sections.forEach(function(section){days=days.concat(section.days)});
        return '<button data-group="'+index+'" '+(selectedGroup[kind]===index?'aria-current="true"':'')+'><span>'+(index+1)+'. '+escapeHtml(group.title)+'</span><span>'+days.filter(UiModel.done).length+' / '+days.length+'</span></button>';
      }).join('')+'</nav><section id="course-results">'+courseResults(kind)+'</section></div>';
  }
  function courseResults(kind){
    var track=UiModel.tracks[kind],search=query.trim().toLowerCase(),days=[];
    track.groups.forEach(function(group,index){if(search||selectedGroup[kind]===null||selectedGroup[kind]===index)group.sections.forEach(function(section){days=days.concat(section.days)})});
    days=days.filter(function(day){var status=UiModel.status(day);return (filter==='all'||(filter==='done'?status==='done':status!=='done'))&&(!search||day.title.toLowerCase().includes(search)||day.code===search||String(day.number)===search.replace(/[^0-9]/g,''))});
    if(!days.length)return '<div class="empty search-empty"><h2>没有结果</h2><button class="btn secondary" data-action="clear-search">清除筛选</button></div>';
    var sections=[];
    track.groups.forEach(function(group){group.sections.forEach(function(section){var matches=days.filter(function(day){return section.days.some(function(item){return item.id===day.id})});if(matches.length)sections.push('<div class="course-section"><h3>'+escapeHtml(section.title||group.title)+'</h3>'+matches.map(function(day){return '<a href="'+dayUrl(day)+'" class="course-row"><span class="course-code">'+day.code+'</span><span class="course-title">'+escapeHtml(day.title)+'</span>'+statusHtml(day)+icon('chevron')+'</a>'}).join('')+'</div>')})});
    return '<div class="results-head"><h2>'+days.length+' 个学习日</h2></div>'+sections.join('');
  }
  function planBody(text){
    var lines=String(text||'').split('\n').filter(Boolean),blocks=[],items=[];
    function flush(){if(items.length){blocks.push('<ul>'+items.map(function(item){return '<li>'+escapeHtml(item)+'</li>'}).join('')+'</ul>');items=[]}}
    lines.forEach(function(line){var item=line.match(/^[-•]\s*(.+)$/);if(item)items.push(item[1]);else{flush();blocks.push('<p>'+escapeHtml(line)+'</p>')}});flush();return blocks.join('');
  }
  function taskSection(day){
    if(day.tasks.length===0){
      return '<section class="completion-section"><h2>完成状态</h2>'+(UiModel.done(day)?'<div><span class="completed-note">'+icon('check')+'已完成</span><button class="text-btn" data-action="review" data-kind="'+day.kind+'" data-day="'+day.number+'">重新打开</button></div>':'<button class="btn primary" data-action="review" data-kind="'+day.kind+'" data-day="'+day.number+'">'+icon('check')+'标记完成</button>')+'</section>';
    }
    var count=UiModel.taskDoneCount(day);
    return '<section class="tasks-section"><div class="section-head"><h2>完成记录</h2><span class="muted">'+count+' / '+day.tasks.length+'</span></div><div class="task-list">'+day.tasks.map(function(task,index){var checked=UiModel.taskDone(day,index);return '<label class="task-row '+(checked?'checked':'')+'"><input type="checkbox" data-task="'+index+'" data-kind="'+day.kind+'" data-day="'+day.number+'" '+(checked?'checked':'')+'><span>'+escapeHtml(task)+'</span></label>'}).join('')+'</div></section>';
  }
  function renderDay(day){
    var prev=UiModel.adjacent(day,-1),next=UiModel.adjacent(day,1),related=UiModel.related(day),sections=UiModel.parsePrompt(day.prompt);
    return '<nav class="breadcrumb"><a href="'+trackUrl(day.kind)+'">'+UiModel.tracks[day.kind].label+'</a>'+icon('chevron')+'<span>'+day.code+'</span></nav>'+
      '<div class="page-head lesson-page-head"><div><h1>'+escapeHtml(day.title)+'</h1><p class="muted">'+escapeHtml(day.groupTitle)+(day.sectionTitle?' · '+escapeHtml(day.sectionTitle):'')+'</p></div>'+statusHtml(day)+'</div>'+
      (day.description?'<p class="lesson-lead">'+escapeHtml(day.description)+'</p>':'')+
      '<article class="lesson-article">'+sections.map(function(section){var cls=section.title==='学习目的'||section.title==='每日目标'?' plan-purpose':'';return '<section class="plan-section'+cls+'"><h2>'+escapeHtml(section.title)+'</h2><div class="plan-copy">'+planBody(section.body)+'</div></section>'}).join('')+
      (related?'<section class="plan-section related-section"><h2>相关内容</h2><a class="related-link" href="'+dayUrl(related)+'"><span>'+UiModel.tracks[related.kind].label+' · '+related.code+'<strong>'+escapeHtml(related.title)+'</strong></span>'+icon('arrow')+'</a></section>':'')+
      taskSection(day)+'</article><nav class="day-navigation">'+(prev?'<a href="'+dayUrl(prev)+'">'+icon('back')+'<span><small>'+prev.code+'</small>'+escapeHtml(prev.title)+'</span></a>':'<span></span>')+'<a href="'+trackUrl(day.kind)+'" class="back-catalog">目录</a>'+(next?'<a href="'+dayUrl(next)+'"><span><small>'+next.code+'</small>'+escapeHtml(next.title)+'</span>'+icon('arrow')+'</a>':'<span></span>')+'</nav>';
  }
  function render(){
    var route=parseRoute(),content;
    currentTrack=route.kind||'main';currentDay=route.day?route.day.number:null;
    if(route.view==='home')content=renderHome();
    else if(route.view==='outline')content=renderOutline();
    else if(route.view==='courses')content=renderCourses(route.kind);
    else content=renderDay(route.day);
    app.innerHTML=shell(route,content);
    document.title=(route.view==='day'?route.day.title:route.view==='home'?'今日':'目录')+' · 学习计划';
    var heading=app.querySelector('h1');if(heading){heading.tabIndex=-1}
  }
  function click(event){
    var action=event.target.closest('[data-action]');
    if(action){
      if(action.dataset.action==='menu'){var open=app.classList.toggle('menu-open');action.setAttribute('aria-expanded',String(open));action.setAttribute('aria-label',open?'关闭导航':'打开导航')}
      if(action.dataset.action==='clear-search'){query='';filter='all';selectedGroup[currentTrack]=null;render()}
      if(action.dataset.action==='review'){UiModel.withTrack(action.dataset.kind,function(){Store.markReviewed(Number(action.dataset.day))});render();showToast('完成状态已更新')}
    }
    var group=event.target.closest('[data-group]');
    if(group){selectedGroup[currentTrack]=group.dataset.group==='all'?null:Number(group.dataset.group);query='';render()}
  }
  function change(event){
    if(event.target.id==='status-filter'){filter=event.target.value;document.getElementById('course-results').innerHTML=courseResults(currentTrack)}
    if(event.target.matches('[data-task]')){var input=event.target;UiModel.withTrack(input.dataset.kind,function(){Store.toggleTask(Number(input.dataset.day),Number(input.dataset.task))});render();showToast('完成记录已更新')}
  }
  function input(event){if(event.target.id==='course-search'){query=event.target.value;document.getElementById('course-results').innerHTML=courseResults(currentTrack)}}
  app.addEventListener('click',click);app.addEventListener('change',change);app.addEventListener('input',input);
  window.addEventListener('hashchange',function(){window.scrollTo(0,0);render()});
  document.querySelector('.skip-link').addEventListener('click',function(event){event.preventDefault();var main=document.getElementById('main');if(main)main.focus()});
  return {render:render};
})();

function route(){UiApp.render()}
var _toastTimer=null;
function showToast(message){var toast=document.getElementById('toast');if(!toast)return;toast.textContent=message;toast.classList.add('visible');clearTimeout(_toastTimer);_toastTimer=setTimeout(function(){toast.classList.remove('visible')},2400)}
document.addEventListener('DOMContentLoaded',function(){Store.init(function(){window.scrollTo(0,0);route()})});
