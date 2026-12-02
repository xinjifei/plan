const fs=require('fs');
const vm=require('vm');

const context={console,currentTrack:'main',currentDay:null};
context.Store={
  isDayDone(){return false},
  isTaskDone(){return false}
};
vm.createContext(context);
for(const file of ['main/js/data.js','main/js/ui-model.js']){
  vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
}

function check(condition,message){
  if(!condition)throw new Error(message);
  console.log('✓ '+message);
}

const model=context.UiModel;
check(model.all('main').length===134,'主线保留 134 天');
check(model.all('math').length===61,'数学保留 61 天');
check(model.all('main').length+model.all('math').length===195,'总计保留 195 天');
check(model.adjacent(model.get('main',12),1).number===23,'主线原有编号间隔保持不变');
check(model.get('main',87).title==='从研究假设到完整策略——回测究竟在检验什么','正式第 87 天内容保持不变');

const allDays=model.all('main').concat(model.all('math'));
check(allDays.every(day=>!model.parsePrompt(day.prompt).some(section=>['每日学习时长','每日学习时长与教学分工','教学生成约定'].includes(section.title))),'全部学习日均不显示教学生成说明');

const html=fs.readFileSync('main/index.html','utf8');
const preview=fs.readFileSync('main/index-v2.html','utf8');
const app=fs.readFileSync('main/js/ui-app.js','utf8');
check(html.indexOf('js/data.js')<html.indexOf('js/store.js')&&html.indexOf('js/store.js')<html.indexOf('js/ui-model.js')&&html.indexOf('js/ui-model.js')<html.indexOf('js/ui-app.js'),'脚本加载顺序正确');
check(html===preview,'预览入口与正式入口一致');
check(!/(Copy|复制|Prompt<|主计划|双轨|轨道|路线)/.test(html+app),'新界面没有旧标签或复制提示');
check(!/分钟/.test(html+app),'新界面没有学习时长字段');
console.log('UI v2 检查通过');
