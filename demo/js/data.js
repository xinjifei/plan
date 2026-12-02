(() => {
  const plan = (number, title, prior, purpose, concepts, boundary, next) => `=== 第${number}天：${title} ===

【前置与衔接】
${prior}

【学习目的】
${purpose}

【核心概念】
${concepts.map(item => `- ${item}`).join('\n')}

【范围与边界】
${boundary}

【后续衔接】
${next}`;

  const main87 = {
    id:'main-87', track:'main', n:87, stage:0, section:0,
    title:'从研究假设到完整策略——回测究竟在检验什么',
    goals:['建立策略与回测的基本对象，理解回测是在指定假设下重放历史并寻找证据。'],
    concepts:['研究假设','策略规则','回测模型','证据边界'], tasks:[], related:'math-34',
    plan:plan(87,'从研究假设到完整策略——回测究竟在检验什么',
      '已有金融、数学、行情处理和 AI 协作基础；首次系统学习策略与回测，不要求已有交易研究经验。',
      '建立策略与回测的基本对象：把市场想法表达为明确的决策规则，理解回测是在指定假设下重放历史并寻找支持或反对证据。',
      ['研究假设说明为何可能存在规律；策略说明交易对象、信息、决策时间、进入退出、仓位与约束，两者不能互相替代。','指标是数据变换，信号是决策依据，完整策略还包含持仓与执行规则；均线条件只是其中一部分。','回测由历史数据、策略规则、交易与账户模型、评价方法组成；结果依赖这些设定。','本阶段主线限定为 A 股日线、现金账户、做多或持有现金；先理解单资产择时，后过渡到多资产选股。','人负责明确问题、选择假设和解释证据，AI 协助实现与检查；没有优势也是有效的研究结论。'],
      '今天建立完整概念地图，不追求盈利策略，不展开因子分类、复杂订单或框架选型。已有数学概念按需调用。',
      'D88 将规则落到账户，解释信号如何通过订单改变实际持仓。')
  };

  const main88 = {
    id:'main-88', track:'main', n:88, stage:0, section:0,
    title:'信号、订单、持仓与账户——收益从哪里产生',
    goals:['理解账户状态如何随交易和价格变化，区分交易意图、实际成交与持有期间的盈亏。'],
    concepts:['信号','订单','持仓','账户状态'], tasks:[], related:null,
    plan:plan(88,'信号、订单、持仓与账户——收益从哪里产生',
      '已经区分研究假设、指标、信号和完整策略；今天把决策规则落到交易与账户状态。',
      '理解信号如何形成订单，订单如何改变持仓，以及价格变化如何通过持仓进入账户收益。',
      ['信号表达交易意图，订单描述准备执行的动作，成交才会真正改变持仓。','持仓记录当前持有的数量与成本，账户同时包含现金、持仓市值与总权益。','策略收益来自持仓暴露与价格变化，不能只看信号出现时的价格。','交易时间线决定信息何时可见、订单何时执行，也是避免未来数据进入决策的基础。'],
      '今天只讨论现金账户和基础成交过程，不展开融资融券、复杂订单类型或撮合微观结构。',
      'D89 将信息、决策和成交放到同一条时间线上，识别未来函数。')
  };

  const math34 = {
    id:'math-34', track:'math', n:34, stage:0, section:0,
    title:'向量相似度与检索排序',
    goals:['理解向量相似度如何表达方向接近程度，以及它能说明和不能说明什么。'],
    concepts:['向量表示','点积','归一化','余弦相似度'], tasks:[], related:'main-87',
    plan:plan(34,'向量相似度与检索排序',
      '已经理解向量坐标、长度与点积；今天把这些概念连接到相似度判断。',
      '建立余弦相似度的几何直觉，理解归一化后的点积为什么可以用于比较方向。',
      ['点积同时受到方向与长度影响，不能直接等同于纯粹的方向相似。','余弦相似度用向量夹角衡量方向接近程度，归一化可以消除长度影响。','相似度排序只表达表示空间中的接近程度，不自动保证事实正确或足以回答问题。','零向量没有可定义的方向，需要在计算和数据处理中单独处理。'],
      '今天不展开向量模型训练、高维空间理论或检索系统实现，只建立解释相似度结果所需的数学边界。',
      '后续会在检索与排序场景中调用这些判断，并比较相似度与答案质量的差异。')
  };

  const tracks = {
    main:{id:'main',label:'主线',days:[main87,main88],sections:[{title:'策略、账户与交易时间线',stage:0,days:['main-87','main-88']}],stages:[{title:'回测与策略',sections:[0]}]},
    math:{id:'math',label:'数学',days:[math34],sections:[{title:'向量与语义',stage:0,days:['math-34']}],stages:[{title:'线性代数与应用',sections:[0]}]}
  };
  const all = [main87,main88,math34];
  const byId = Object.fromEntries(all.map(day => [day.id,day]));
  const today = '2026-10-29';
  const dateOffset = n => new Date(Date.parse(`${today}T12:00:00Z`) + n * 86400000).toISOString().slice(0,10);

  function initialState(mode='normal') {
    const records={};
    all.forEach(day=>{records[day.id]={checked:[],completed:mode==='complete'?today:null};});
    if(mode==='normal')records['main-87'].completed=dateOffset(-1);
    return {version:1,records};
  }

  const requiredHeadings=['前置与衔接','学习目的','核心概念','范围与边界','后续衔接'];
  console.assert(all.length===3,'Demo 必须只包含三个学习日');
  console.assert(all.every(day=>day.tasks.length===0),'Demo 不预置具体练习');
  console.assert(all.every(day=>requiredHeadings.every(heading=>day.plan.includes(`【${heading}】`))),'三个学习日必须使用相同内容结构');
  console.assert(all.every(day=>!day.related||byId[day.related]),'关联学习日必须存在');
  window.Curriculum={tracks,all,byId,today,dateOffset,initialState};
})();
