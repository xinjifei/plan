const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const root = path.resolve(__dirname, '..');
const dataPath = path.join(root, 'main', 'js', 'data.js');
const storePath = path.join(root, 'main', 'js', 'store.js');
const source = fs.readFileSync(dataPath, 'utf8');
const context = vm.createContext({console});
vm.runInContext(source, context, {filename:dataPath});

const {MAIN_PLAN, MATH_TRACK} = context;
const main = [];
MAIN_PLAN.stages.forEach(stage => stage.sections.forEach(section => section.daysData.forEach(day => {
  main.push({...day, stageName:stage.name, sectionName:section.name});
})));
const math = [];
MATH_TRACK.modules.forEach(module => module.daysData.forEach(day => {
  math.push({...day, moduleName:module.name});
}));

const headings = new Map();
const headingPattern = /【([^】]+)】/g;
for (const day of [...main, ...math]) {
  for (const match of day.prompt.matchAll(headingPattern)) {
    headings.set(match[1], (headings.get(match[1]) || 0) + 1);
  }
}

const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const unique = days => new Set(days.map(day => day.globalDay)).size === days.length;
check(main.length === 134, `主线数量应为 134，实际为 ${main.length}`);
check(math.length === 61, `数学数量应为 61，实际为 ${math.length}`);
check(unique(main), '主线 globalDay 存在重复');
check(unique(math), '数学 globalDay 存在重复');

for (const [track, days, plan] of [['main', main, MAIN_PLAN], ['math', math, MATH_TRACK]]) {
  const ordered = [...days].sort((a,b) => a.globalDay - b.globalDay);
  ordered.forEach((day, index) => {
    check(typeof day.title === 'string' && day.title.length > 0, `${track}-${day.globalDay} 缺少 title`);
    check(typeof day.description === 'string', `${track}-${day.globalDay} 缺少 description`);
    check(typeof day.prompt === 'string' && day.prompt.length > 0, `${track}-${day.globalDay} 缺少 prompt`);
    check(Array.isArray(day.tasks), `${track}-${day.globalDay} 的 tasks 不是数组`);
    check(plan.getDay(day.globalDay) !== null, `${track}-${day.globalDay} 无法通过 getDay 读取`);
    const expectedPrev = index ? ordered[index - 1].globalDay : null;
    const expectedNext = index < ordered.length - 1 ? ordered[index + 1].globalDay : null;
    check(plan.getPrevDay(day.globalDay) === expectedPrev, `${track}-${day.globalDay} 的上一天不一致`);
    check(plan.getNextDay(day.globalDay) === expectedNext, `${track}-${day.globalDay} 的下一天不一致`);
  });
}

const sha256 = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const report = {
  hashes:{data:sha256(dataPath), store:sha256(storePath)},
  counts:{main:main.length, math:math.length, total:main.length + math.length},
  dayRange:{main:[main[0].globalDay, main.at(-1).globalDay], math:[math[0].globalDay, math.at(-1).globalDay]},
  taskShape:{
    mainEmpty:main.filter(day => day.tasks.length === 0).length,
    mainChecklist:main.filter(day => day.tasks.length > 0).length,
    mathEmpty:math.filter(day => day.tasks.length === 0).length,
    mathChecklist:math.filter(day => day.tasks.length > 0).length
  },
  mathSync:{linked:math.filter(day => day.syncMain != null).length, unlinked:math.filter(day => day.syncMain == null).length},
  headings:Object.fromEntries([...headings].sort((a,b) => b[1] - a[1])),
  errors
};

if (process.argv.includes('--json')) {
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
} else {
  console.log(`课程：主线 ${report.counts.main}，数学 ${report.counts.math}，合计 ${report.counts.total}`);
  console.log(`任务：主线空 ${report.taskShape.mainEmpty}/清单 ${report.taskShape.mainChecklist}；数学空 ${report.taskShape.mathEmpty}/清单 ${report.taskShape.mathChecklist}`);
  console.log(`数学关联：有 ${report.mathSync.linked}，无 ${report.mathSync.unlinked}`);
  console.log(`data.js SHA-256：${report.hashes.data}`);
  console.log(`store.js SHA-256：${report.hashes.store}`);
  console.log(`标题种类：${Object.keys(report.headings).length}`);
  if (errors.length) console.error(errors.join('\n'));
  else console.log('结构检查通过');
}
process.exitCode = errors.length ? 1 : 0;
