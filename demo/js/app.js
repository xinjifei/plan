(() => {
  const {tracks, all, byId, today, initialState} = Curriculum;
  const KEY = 'dual-track-ui-demo-v1';
  const app = document.querySelector('#app');
  let storageError = '';
  let state;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if(saved && (saved.version !== 1 || !all.every(d => saved.records?.[d.id]?.checked?.length === d.tasks.length && saved.records[d.id].checked.every(v => typeof v === 'boolean') && (!saved.records[d.id].completed || /^\d{4}-\d{2}-\d{2}$/.test(saved.records[d.id].completed)) && (!saved.records[d.id].completed || saved.records[d.id].checked.every(Boolean))))) throw Error('记录格式不兼容');
    state = saved || initialState();
  } catch {state = initialState(); storageError = '本地记录无法读取，已载入初始演示。';}
  let route, filter = 'all', query = '', selectedStage = null, lastCatalogTrack = null;
  const icons = {
    home:'<path d="m3 10 9-7 9 7v10H3Z"/><path d="M9 20v-7h6v7"/>',
    catalog:'<circle cx="5" cy="6" r="1"/><circle cx="5" cy="12" r="1"/><circle cx="5" cy="18" r="1"/><path d="M9 6h11M9 12h11M9 18h11"/>',
    arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
    back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    link:'<path d="m9 15 6-6m-7 8-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2-1 1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0" transform="translate(1 0)"/>',
    search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
    menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
    chevron:'<path d="m9 5 7 7-7 7"/>',
    circle:'<circle cx="12" cy="12" r="8"/>',
    play:'<path d="m9 5 10 7-10 7Z"/>',
    layers:'<path d="m3 7 9-4 9 4-9 4Zm0 5 9 4 9-4M3 17l9 4 9-4"/>',
    sliders:'<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h7M15 18h5"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="13" cy="18" r="2"/>',
  };
  const icon = n => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n] || icons.circle}</svg>`;
  const escape = s => String(s).replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const rec = d => state.records[d.id];
  const doneCount = days => days.filter(d => rec(d).completed).length;
  const next = t => tracks[t].days.find(d => !rec(d).completed);
  const fraction = t => `${doneCount(tracks[t].days)} / ${tracks[t].days.length}`;
  const percent = t => Math.round(doneCount(tracks[t].days) / tracks[t].days.length * 100);
  const totalPercent = () => Math.round(doneCount(all) / all.length * 100);
  const checkedCount = d => rec(d).checked.filter(Boolean).length;
  const status = d => rec(d).completed ? 'done' : checkedCount(d) ? 'active' : 'todo';
  const labels = {done:'已完成',active:'学习中',todo:'未开始'};
  const statusHtml = d => `<span class="status ${status(d)}">${icon(status(d)==='done'?'check':status(d)==='active'?'play':'circle')}${labels[status(d)]}</span>`;
  const dayUrl = d => `#day/${d.track}/${d.n}`;
  const linkDay = (d, content, cls='') => `<a class="${cls}" href="${dayUrl(d)}">${content}</a>`;
  const progress = (done,total,label) => `<div class="progress" role="progressbar" aria-label="${label}" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="${total}"><span style="width:${total ? done/total*100 : 0}%"></span></div>`;
  function save() {
    try {localStorage.setItem(KEY,JSON.stringify(state));storageError='';}
    catch {storageError='浏览器未允许保存；当前操作仅保留到本次页面关闭。'; toast(storageError);}
  }
  let toastTimer;
  function toast(text) {const node=document.querySelector('#notice');node.textContent=text;node.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove('visible'),4500);}
  function readRoute() {
    const [view='home',t='main',n] = (location.hash.slice(1) || 'home/main').split('/');
    const track=tracks[t]?t:'main';
    if(view==='day') return byId[`${track}-${Number(n)}`] ? {view,track,day:byId[`${track}-${Number(n)}`]} : {view:'missing',track};
    return {view:['home','outline','courses'].includes(view)?view:'missing',track};
  }
  function shell() {
    const t=route.track;
    const overall=totalPercent();
    app.innerHTML=`<div class="global-progress" role="progressbar" aria-label="总进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${overall}"><span style="width:${overall}%"></span></div><header class="mobile-header"><button class="icon-btn" data-action="menu" aria-label="打开导航" aria-expanded="false">${icon('menu')}</button></header>
      <aside class="sidebar" aria-label="主导航">
      <nav class="primary-nav"><a href="#home" aria-label="今日" title="今日" ${route.view==='home'?'aria-current="page"':''}>${icon('home')}</a><a href="#outline" aria-label="目录" title="目录" ${route.view==='outline'?'aria-current="page"':''}>${icon('catalog')}</a></nav>
      <div class="sidebar-bottom"><button class="icon-btn" data-action="demo" aria-label="演示状态" title="演示状态">${icon('sliders')}</button></div></aside>
      <main id="main" tabindex="-1"></main>`;
    const main=document.querySelector('#main');
    main.innerHTML=(storageError?`<p role="alert" class="error-note">${escape(storageError)}</p>`:'')+(route.view==='home'?home():route.view==='outline'?outline():route.view==='courses'?courses():route.view==='day'?day():`<h1>找不到这个学习日</h1><p>该编号不在演示课程中。</p><a class="btn" href="#outline/${t}">返回课程目录</a>`);
    const selected=main.querySelector('.stage-nav [aria-current]');
    if(selected && innerWidth<=700) selected.parentElement.scrollLeft=Math.max(0,selected.offsetLeft-selected.parentElement.offsetLeft-12);
    document.title=`${route.view==='day'?route.day.title:route.view==='outline'||route.view==='courses'?'目录':'今日'} · 学习计划`;
  }
  function tabs() {return `<nav class="track-tabs" aria-label="选择课程">${Object.values(tracks).map(t=>`<a href="#courses/${t.id}" ${t.id===route.track?'aria-current="page"':''}>${t.label}</a>`).join('')}</nav>`;}
  function home() {
    const card = track => {
      const d=next(track.id);
      return `<section class="focus-panel" aria-labelledby="${track.id}-today"><div class="section-head"><h2 id="${track.id}-today">${track.label}</h2><span class="percent compact-percent">${percent(track.id)}<small>%</small></span></div>${progress(doneCount(track.days),track.days.length,`${track.label}进度`)}${d?`<div class="lesson-heading"><span class="day-number">第 ${d.n} 天 · ${track.stages[d.stage].title}</span><h3>${d.title}</h3></div><p class="lesson-description">${d.goals[0]}</p><div class="focus-action">${linkDay(d,`打开 ${icon('arrow')}`,'btn primary')}<a class="text-link" href="#courses/${track.id}">查看目录</a></div>`:`<div class="lesson-heading"><span class="day-number">${track.days.length} 天</span><h3>已完成</h3></div><div class="focus-action"><a class="btn primary" href="#courses/${track.id}">查看目录 ${icon('arrow')}</a></div>`}</section>`;
    };
    return `<div class="page-head home-page-head"><h1>今日</h1><time datetime="2026-10-29" class="muted">2026.10.29</time></div><div class="home-grid">${card(tracks.main)}${card(tracks.math)}</div>`;
  }
  function outline() {
    const mapTrack=track=>{const current=next(track.id);return `<section class="plan-map-track ${track.id}" aria-labelledby="${track.id}-map-title"><header class="plan-map-track-head"><div><h2 id="${track.id}-map-title">${track.label}</h2><p>${fraction(track.id)}</p></div><a class="text-link" href="#courses/${track.id}">查看列表 ${icon('arrow')}</a></header><div class="plan-map-stages">${track.stages.map((stage,index)=>{const stageDays=track.days.filter(day=>day.stage===index);return `<section class="plan-map-stage ${current?.stage===index?'is-current':''}"><a class="plan-map-stage-head" href="#courses/${track.id}" data-map-stage="${index}" data-map-track="${track.id}"><span>${index+1}</span><strong>${stage.title}</strong><small>第 ${stageDays[0].n}–${stageDays.at(-1).n} 天 · ${doneCount(stageDays)} / ${stageDays.length}</small></a><div class="plan-map-sections">${stage.sections.map(sectionIndex=>{const section=track.sections[sectionIndex],days=section.days.map(id=>byId[id]);return `<section class="plan-map-section"><a href="${dayUrl(days[0])}" class="plan-map-section-head">${section.title}<small>${days.length} 天</small></a><div class="plan-map-days">${days.map(day=>{const code=`${track.id==='main'?'d':'m'}${day.n}`,content=track.id==='main'?`<strong>${day.title}</strong><span>${code}</span>`:`<span>${code}</span><strong>${day.title}</strong>`;return `<a href="${dayUrl(day)}" class="plan-map-day ${status(day)} ${current?.id===day.id?'is-current':''}" ${current?.id===day.id?'aria-current="step"':''}>${content}</a>`;}).join('')}</div></section>`;}).join('')}</div></section>`;}).join('')}</div></section>`;};
    return `<div class="page-head outline-page-head"><h1>目录</h1></div><div class="plan-map"><div class="plan-map-axis" aria-hidden="true"></div>${mapTrack(tracks.main)}${mapTrack(tracks.math)}</div>`;
  }
  function courses() {
    const t=tracks[route.track];
    if(lastCatalogTrack!==t.id){selectedStage=(next(t.id)||t.days.at(-1)).stage;lastCatalogTrack=t.id;query='';filter='all';}
    return `<div class="page-head"><h1>${t.label}</h1>${next(t.id)?linkDay(next(t.id),`第 ${next(t.id).n} 天 ${icon('arrow')}`,'btn primary'):''}</div>${tabs()}
    <div class="catalog-toolbar"><label class="search-field">${icon('search')}<input id="course-search" type="search" placeholder="搜索" aria-label="搜索标题或学习日编号" value="${escape(query)}"></label><label class="status-filter"><select id="status-filter" aria-label="状态"><option value="all">全部</option><option value="done" ${filter==='done'?'selected':''}>已完成</option><option value="todo" ${filter==='todo'?'selected':''}>未完成</option></select></label></div>
    <div class="catalog-layout"><nav class="stage-nav" aria-label="按阶段浏览"><button data-stage="all" ${selectedStage===null?'aria-current="true"':''}>全部阶段<span>${doneCount(t.days)} / ${t.days.length}</span></button>${t.stages.map((s,i)=>{const days=t.days.filter(d=>d.stage===i);return `<button data-stage="${i}" ${selectedStage===i?'aria-current="true"':''}><span>${i+1}. ${s.title}<small>第 ${days[0].n}–${days.at(-1).n} 天</small></span><span>${doneCount(days)} / ${days.length}</span></button>`;}).join('')}</nav><section id="course-results" aria-label="学习日列表">${courseResults()}</section></div>`;
  }
  function courseResults() {
    const t=tracks[route.track], search=query.trim().toLowerCase();
    const days=t.days.filter(d=>(search||selectedStage===null||d.stage===selectedStage)&&(filter==='all'||status(d)===filter)&&(!search||d.title.toLowerCase().includes(search)||String(d.n)===search.replace(/第|天|\s/g,'')));
    return `<div class="results-head"><h2>${query?'搜索结果':selectedStage===null?'全部':t.stages[selectedStage].title}</h2><span class="small muted" role="status">${days.length}</span></div>${days.length?t.sections.map((s,i)=>{const sectionDays=days.filter(d=>d.section===i);return sectionDays.length?`<div class="course-section"><h3>${s.title}</h3>${sectionDays.map(d=>`<a href="${dayUrl(d)}" class="course-row ${next(t.id)?.id===d.id?'is-current':''}"><span class="course-day">第 ${d.n} 天</span><span class="course-title">${d.title}</span>${statusHtml(d)}${icon('chevron')}</a>`).join('')}</div>`:'';}).join(''):`<div class="empty search-empty"><h3>没有结果</h3><button class="btn secondary" data-action="clear-search">清除筛选</button></div>`}`;
  }
  function planSections(d) {
    const source=d.plan||(/【.+】/.test(d.prompt||'')?d.prompt:'');
    if(!source) return [{title:'学习目的',body:d.goals.join('\n')},{title:'核心概念',body:d.concepts.map(c=>`- ${c}`).join('\n')}];
    const sections=[];let current=null;
    source.split(/\r?\n/).forEach(raw=>{
      const line=raw.trim();
      if(!line||/^===.*===$/.test(line))return;
      const heading=line.match(/^【(.+)】$/);
      if(heading){current={title:heading[1],lines:[]};sections.push(current);return;}
      if(current)current.lines.push(line);
    });
    return sections.filter(section=>section.title!=='每日学习时长与教学分工').map(section=>({title:section.title,body:section.lines.join('\n')}));
  }
  function planBody(text) {
    const lines=text.split('\n').filter(Boolean),blocks=[];let items=[];
    const flush=()=>{if(items.length){blocks.push(`<ul>${items.map(item=>`<li>${escape(item)}</li>`).join('')}</ul>`);items=[];}};
    lines.forEach(line=>{const item=line.match(/^[-•]\s*(.+)$/);if(item)items.push(item[1]);else{flush();blocks.push(`<p>${escape(line)}</p>`);}});flush();
    return blocks.join('');
  }
  function day() {
    const d=route.day,t=tracks[d.track],index=t.days.findIndex(day=>day.id===d.id),prev=t.days[index-1],following=t.days[index+1];
    return `<nav class="breadcrumb" aria-label="当前位置"><a href="#courses/${t.id}">${t.label}</a>${icon('chevron')}<span>第 ${d.n} 天</span></nav>
    <div class="page-head lesson-page-head"><div><h1>${d.title}</h1><p class="muted">${t.stages[d.stage].title} · ${t.sections[d.section].title}</p></div>${statusHtml(d)}</div>
    <article class="lesson-article">${planSections(d).map(section=>`<section class="plan-section ${section.title==='学习目的'?'plan-purpose':section.title==='核心概念'?'plan-concepts':''}"><h2>${escape(section.title)}</h2><div class="plan-copy">${planBody(section.body)}</div></section>`).join('')}${d.related?`<section class="plan-section related-section"><h2>相关内容</h2>${linkDay(byId[d.related],`<span>${tracks[byId[d.related].track].label} · 第 ${byId[d.related].n} 天<strong>${byId[d.related].title}</strong></span>${icon('arrow')}`,'related-link')}</section>`:''}<section class="day-completion" id="completion-control">${completionControl(d)}</section></article>
    <nav class="day-navigation" aria-label="相邻学习日">${prev?linkDay(prev,`${icon('back')}<span><small>上一天 · 第 ${prev.n} 天</small>${prev.title}</span>`):'<button disabled class="nav-disabled">已经是第一天</button>'}<a href="#courses/${t.id}" class="back-catalog">课程目录</a>${following?linkDay(following,`<span><small>下一天 · 第 ${following.n} 天</small>${following.title}</span>${icon('arrow')}`):'<button disabled class="nav-disabled">已经是最后一天</button>'}</nav>`;
  }
  function completionControl(d) {
    const r=rec(d);
    return r.completed?`<div class="completed-note">${icon('check')}已完成</div><button class="text-btn" data-action="reopen">重新打开</button>`:`<button class="btn primary" data-action="complete">${icon('check')}标记完成</button>`;
  }
  app.addEventListener('click',e=>{
    const btn=e.target.closest('[data-action]');
    if(btn) {
      const action=btn.dataset.action;
      if(action==='menu'){const open=app.classList.toggle('menu-open');btn.setAttribute('aria-expanded',String(open));btn.setAttribute('aria-label',open?'关闭导航':'打开导航');}
      if(action==='demo')document.querySelector('#demo-dialog').showModal();
      if(action==='clear-search'){query='';filter='all';selectedStage=null;shell();document.querySelector('#course-search').focus();}
      if(action==='complete'){rec(route.day).checked=route.day.tasks.map(()=>true);rec(route.day).completed=today;save();shell();document.querySelector('[data-action="reopen"]').focus();toast(`第 ${route.day.n} 天已完成`);}
      if(action==='reopen'){rec(route.day).completed=null;save();shell();document.querySelector('[data-action="complete"]').focus();toast('已重新打开');}
    }
    const stage=e.target.closest('[data-stage]');
    if(stage){selectedStage=stage.dataset.stage==='all'?null:Number(stage.dataset.stage);query='';shell();document.querySelector(`[data-stage="${stage.dataset.stage}"]`).focus();}
    const mapStage=e.target.closest('[data-map-stage]');
    if(mapStage){
      selectedStage=Number(mapStage.dataset.mapStage);query='';filter='all';lastCatalogTrack=mapStage.dataset.mapTrack;
      if(route.view==='courses'&&route.track===lastCatalogTrack){e.preventDefault();shell();document.querySelector(`[data-stage="${selectedStage}"]`).focus();}
    }
  });
  app.addEventListener('change',e=>{
    if(e.target.id==='status-filter'){filter=e.target.value;document.querySelector('#course-results').innerHTML=courseResults();}
  });
  app.addEventListener('input',e=>{if(e.target.id==='course-search'){query=e.target.value;document.querySelector('#course-results').innerHTML=courseResults();}});
  document.querySelector('.skip-link').addEventListener('click',e=>{e.preventDefault();document.querySelector('#main').focus();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&app.classList.contains('menu-open')){app.classList.remove('menu-open');const b=document.querySelector('[data-action="menu"]');b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','打开导航');b.focus();}});
  document.querySelector('#apply-mode').addEventListener('click',()=>{state=initialState(document.querySelector('#demo-mode').value);save();document.querySelector('#demo-dialog').close();selectedStage=null;lastCatalogTrack=null;if(location.hash==='#home'){route=readRoute();shell();document.querySelector('h1').setAttribute('tabindex','-1');document.querySelector('h1').focus();}else location.hash='#home';toast('已应用');});
  addEventListener('hashchange',()=>{route=readRoute();shell();scrollTo(0,0);const h=document.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});});
  route=readRoute();shell();
})();
