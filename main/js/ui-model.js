// UI 适配层：只读取正式课程与 Store，不改课程或进度格式。
var UiModel=(function(){
  var hiddenHeadings={
    '每日学习时长':true,
    '每日学习时长与教学分工':true,
    '教学生成约定':true
  };
  var tracks={main:{id:'main',label:'主线',days:[],groups:[]},math:{id:'math',label:'数学',days:[],groups:[]}};
  var byId={},mathByMain={};

  MAIN_PLAN.stages.forEach(function(stage){
    var group={title:stage.name,sections:[]};
    stage.sections.forEach(function(section){
      var normalized=[];
      section.daysData.forEach(function(raw){
        var day=normalize('main',raw,stage.name,section.name);
        tracks.main.days.push(day);normalized.push(day);byId[day.id]=day;
      });
      group.sections.push({title:section.name,days:normalized});
    });
    tracks.main.groups.push(group);
  });

  MATH_TRACK.modules.forEach(function(module){
    var normalized=[];
    module.daysData.forEach(function(raw){
      var day=normalize('math',raw,module.name,module.subtitle||'');
      tracks.math.days.push(day);normalized.push(day);byId[day.id]=day;
      if(raw.syncMain!=null&&!mathByMain[raw.syncMain])mathByMain[raw.syncMain]=day;
    });
    tracks.math.groups.push({title:module.name,sections:[{title:module.subtitle||'',days:normalized}]});
  });

  function normalize(kind,raw,groupTitle,sectionTitle){
    return {
      id:kind+'-'+raw.globalDay,
      kind:kind,
      code:(kind==='main'?'d':'m')+raw.globalDay,
      number:raw.globalDay,
      title:raw.title,
      description:raw.description||'',
      groupTitle:groupTitle,
      sectionTitle:sectionTitle,
      prompt:raw.prompt||'',
      tasks:Array.isArray(raw.tasks)?raw.tasks:[],
      syncMain:raw.syncMain==null?null:raw.syncMain
    };
  }

  function withTrack(kind,fn){
    var saved=currentTrack;currentTrack=kind;
    try{return fn()}finally{currentTrack=saved}
  }
  function get(kind,number){return byId[kind+'-'+number]||null}
  function all(kind){return tracks[kind]?tracks[kind].days:[]}
  function done(day){return withTrack(day.kind,function(){return Store.isDayDone(day.number)})}
  function taskDone(day,index){return withTrack(day.kind,function(){return Store.isTaskDone(day.number,index)})}
  function taskDoneCount(day){var count=0;day.tasks.forEach(function(_,i){if(taskDone(day,i))count++});return count}
  function doneCount(kind){var count=0;all(kind).forEach(function(day){if(done(day))count++});return count}
  function percent(kind){var days=all(kind);return days.length?Math.round(doneCount(kind)/days.length*100):0}
  function totalPercent(){
    var total=tracks.main.days.length+tracks.math.days.length;
    return total?Math.round((doneCount('main')+doneCount('math'))/total*100):0;
  }
  function next(kind){
    var days=all(kind),result=null;
    for(var i=0;i<days.length;i++){if(!done(days[i])){result=days[i];break}}
    return result||days[days.length-1]||null;
  }
  function adjacent(day,direction){
    var days=all(day.kind),index=days.findIndex(function(item){return item.id===day.id});
    return days[index+direction]||null;
  }
  function related(day){
    if(day.kind==='math')return day.syncMain==null?null:get('main',day.syncMain);
    return mathByMain[day.number]||null;
  }
  function status(day){
    if(done(day))return 'done';
    return taskDoneCount(day)>0?'active':'todo';
  }

  function parsePrompt(prompt){
    var sections=[],current=null,preamble=[];
    String(prompt||'').split(/\r?\n/).forEach(function(raw){
      var line=raw.trim();
      if(!line)return;
      if(/^===.*===$/.test(line))return;
      var match=line.match(/^【(.+)】$/);
      if(match){current={title:match[1],lines:[]};sections.push(current);return}
      if(current)current.lines.push(line);else preamble.push(line);
    });
    if(preamble.length)sections.unshift({title:'内容',lines:preamble});
    return sections.filter(function(section){return !hiddenHeadings[section.title]}).map(function(section){
      return {title:section.title,body:section.lines.join('\n')};
    });
  }

  return {
    tracks:tracks,
    get:get,
    all:all,
    done:done,
    taskDone:taskDone,
    taskDoneCount:taskDoneCount,
    doneCount:doneCount,
    percent:percent,
    totalPercent:totalPercent,
    next:next,
    adjacent:adjacent,
    related:related,
    status:status,
    parsePrompt:parsePrompt,
    withTrack:withTrack
  };
})();
