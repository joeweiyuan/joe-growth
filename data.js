/**
 * 子焘记 · 数据文件
 * 所有统计数据集中于此，改数据即可更新全站，无须编辑HTML
 * 
 * 如何添加一次新的TOEFL练习：
 *   1. 在 toefl.practiceSessions 数组中加一条记录
 *   2. 如果有错词，加到 errorWords 数组
 *   3. 更新 totalWordsTested 和 totalErrors 计数
 *   ✅ HTML自动更新
 *
 * 如何添加一笔新花销：
 *   1. 在 expenses.items 数组里加一行：{ date:'2026-12-20', cat:'TUT', item:'📘 xxx', amount: 1234 }
 *      （可选 plus:true → 显示 ¥18,000+；free:true → 显示"已含"）
 *   2. 同时在 expense-ledger.md 中添加明细记录
 *   ✅ 年度小计 / 累计合计 / 投入页明细 全部自动更新，无需改 HTML
 */

const SITE_DATA = {
  // ========== 基本档案 ==========
  profile: {
    birthday: '2011.05',
    height: '183 cm',
    school: '光剑美高',
    gpa: '3.91',
    gpaTerm: '2024-2025学年下学期期末',
    toefl: '4.0 / 6.0',
    toeflTarget: '≥5.0 (年底)',
    rowing2k: "7'15\"0 (PB 🚀)",
    rowing2kLatest: "7'15\"0 (Dec 28 🚀)",
    rowingTarget: "✅ 7'15\"0 · 超队定 7:20",
    offerpath: '🚀 Offer路书',
    offerpathUnis: 119,
    offerpathRecords: 4709,
    offerpathHs: 308
  },

  // ========== 获奖统计 ==========
  awards: {
    total: 38,
    international: 4,
    national: 8,
    provincial: 14,
    school: 6
  },

  // ========== 培养投入 ==========
  expenses: {
    // ============================================================
    // 💰 培养投入（唯一数据源）：页面所有数字都从这里算出来
    // 加一笔 → 在 items 里加一行：{ date:'2026-12-20', cat:'TUT', item:'📘 xxx', amount: 1234 }
    //   plus:true → 显示 ¥18,000+（口径为"多"）    free:true → 显示"已含"（0 元）
    // 年度小计 / 累计投入自动重算，不用改 index.html
    // ============================================================
    items: [
      {"date": "2026-12-01", "cat": "ROW-C", "item": "🚣 赛艇训练营（12/7–12/10 · Ben Olsen）", "amount": 15000},
      {"date": "2026-11-25", "cat": "TUT", "item": "📘 AP 化学一对一（30 小时 · Queen 老师）", "amount": 24225},
      {"date": "2026-11-21", "cat": "TUT", "item": "🎧 AP 化学试听课（1 小时 · Queen 老师）", "amount": 850},
      {"date": "2026-11-16", "cat": "TEST", "item": "📝 托福考试报名费（12/12 三战）", "amount": 2100},
      {"date": "2026-11-16", "cat": "TEST", "item": "📝 托福培训课（10 次课 · 第二期 · Vincent 老师）", "amount": 10800},
      {"date": "2026-10-19", "cat": "TEST", "item": "📝 AP 考试报名费（3 门：AP 化学 / AP 微积分 / AP 物理）", "amount": 4560},
      {"date": "2026-09-08", "cat": "TEST", "item": "🆕 托福新课（Vincent 老师）", "amount": 10800},
      {"date": "2026-09", "cat": "TU", "item": "🏫 美高 10 年级学费（2026-2027 学年）", "amount": 300000},
      {"date": "2026-09", "cat": "ROW", "item": "🚣 赛艇校队常规训练（年费 · 含校补2万）", "amount": 100000},
      {"date": "2026-08-30", "cat": "TEST", "item": "📝 TOEFL 报名费（8/30 二战）", "amount": 2100},
      {"date": "2026-08-30", "cat": "TEST", "item": "⚡ TOEFL 报名加急费（一场）", "amount": 280},
      {"date": "2026-08-22", "cat": "TEST", "item": "📝 TOEFL 报名费（8/22 首考）", "amount": 2100},
      {"date": "2026-08-16~08-22", "cat": "TEST", "item": "托福集训（上海超级学长·8/22考试）", "amount": 0, "free": true},
      {"date": "2026-08-15", "cat": "TRAV", "item": "返程机票 CX841+CX380", "amount": 0, "free": true},
      {"date": "2026-07底", "cat": "TEST", "item": "托福培训（上海超级学长·补款）", "amount": 7000, "plus": true},
      {"date": "2026-07-19~08-14", "cat": "TRAV", "item": "少爷境外备用金", "amount": 3500},
      {"date": "2026-07-19~08-14", "cat": "ROW-C", "item": "美国藤校赛艇合练+夏令营", "amount": 61061},
      {"date": "2026-07-19~08-14", "cat": "ROW-C", "item": "🇺🇸 境外接待旅游费用", "amount": 36391},
      {"date": "2026-07-19~08-14", "cat": "ROW-C", "item": "陪同老师分摊费用", "amount": 7500},
      {"date": "2026-07-19", "cat": "TRAV", "item": "机票 MU587 PVG→JFK 直飞", "amount": 16200},
      {"date": "2026-06-18~07-12", "cat": "ROW-C", "item": "泰州赛艇集训", "amount": 25000},
      {"date": "2026-04", "cat": "TEST", "item": "托福培训（上海超级学长·第一次）", "amount": 18000, "plus": true},
      {"date": "2026-02", "cat": "OTHER", "item": "🇺🇸 UC Davis 加州大学戴维斯分校冬令营", "amount": 80000},
      {"date": "2025-11-11", "cat": "ROW-C", "item": "🇺🇸 波士顿大学赛艇教练训练营", "amount": 20000},
      {"date": "2025-09", "cat": "TU", "item": "美高预高 9 年级学费", "amount": 300000},
      {"date": "2025-01-26~02-02", "cat": "ROW-C", "item": "🇨🇳 浙江金华水上中心赛艇集训", "amount": 8400},
      {"date": "2024-09", "cat": "TU", "item": "初中学费", "amount": 300000},
      {"date": "2024-07", "cat": "STEM", "item": "🔬 暑期科创营", "amount": 20000},
      {"date": "2024-07", "cat": "STEM", "item": "🇺🇸 匹兹堡国际发明大会", "amount": 100000},
      {"date": "2024-01", "cat": "STEM", "item": "🔬 科创项目寒假集训", "amount": 8000},
      {"date": "2023-09", "cat": "TU", "item": "初中学费", "amount": 300000},
      {"date": "2023-07", "cat": "STEM", "item": "🔬 科创项目暑期集训", "amount": 20000},
      {"date": "2023-01", "cat": "STEM", "item": "🔬 科创项目寒假集训", "amount": 8000},
      {"date": "2022-09", "cat": "TU", "item": "小学学费", "amount": 200000},
      {"date": "2022-09", "cat": "HOBBY", "item": "🛶 桨板训练", "amount": 20000},
      {"date": "2022-07", "cat": "STEM", "item": "🔬 科创项目暑期集训", "amount": 20000},
      {"date": "2022-01", "cat": "STEM", "item": "🔬 科创项目寒假集训", "amount": 8000},
      {"date": "2021-09", "cat": "TU", "item": "小学学费", "amount": 200000},
      {"date": "2021-09", "cat": "HOBBY", "item": "🛶 桨板训练", "amount": 20000},
      {"date": "2021-07", "cat": "STEM", "item": "🔬 科创项目暑期集训", "amount": 20000},
      {"date": "2020-09", "cat": "TU", "item": "小学学费", "amount": 200000},
      {"date": "2020-09", "cat": "HOBBY", "item": "🛶 桨板训练", "amount": 20000},
      {"date": "2019-09", "cat": "TU", "item": "小学学费", "amount": 200000},
      {"date": "2019-09", "cat": "HOBBY", "item": "🛶 桨板训练", "amount": 20000},
      {"date": "2019-07", "cat": "STEM", "item": "🔬 科创项目暑期集训", "amount": 20000},
      {"date": "2018-09", "cat": "TU", "item": "小学学费", "amount": 200000},
      {"date": "2018-07", "cat": "STEM", "item": "🔬 科创项目暑期集训", "amount": 20000},
      {"date": "2017-09", "cat": "TU", "item": "小学学费", "amount": 200000},
      {"date": "2016-09", "cat": "TU", "item": "学费（低年级）", "amount": 110000},
      {"date": "2015-09", "cat": "TU", "item": "学费（低年级）", "amount": 110000},
    ],

    // 待确认（不进合计，页面单独区块显示）
    pending: [
      {"date": "2026-09", "cat": "ROW-C", "item": "🏆 赛艇比赛报名费 / 差旅", "amount": null, "note": "金额待补"},
      {"date": "2026-09", "cat": "TU", "item": "🏫 校内杂费（书本 / 校服 / 活动）", "amount": null, "note": "金额待补"},
      {"date": "2026-09", "cat": "TUT", "item": "📚 AP 教材", "amount": null, "note": "金额待补"},
    ],

    yearLabels: {
      2015: '幼儿/低年级', 2016: '幼儿/低年级', 2017: '小学', 2018: '小学',
      2019: '小学', 2020: '小学', 2021: '小学', 2022: '小学',
      2023: '初中', 2024: '初中', 2025: '初三 · 转美高预高', 2026: '预高 · 9年级'
    },

    // 分类标签（改颜色/名称只改这里）
    catMeta: {
      TU: { label: '学费', color: '#2E75B6' },
      TEST: { label: '标化', color: '#C9A227' },
      ROW: { label: '赛艇', color: '#2E7D32' },
      'ROW-C': { label: '赛艇营', color: '#1B8A5A' },
      STEM: { label: '科创', color: '#7B4FB5' },
      TRAV: { label: '差旅', color: '#8A6D3B' },
      TUT: { label: '学科', color: '#B5445E' },
      OTHER: { label: '其他', color: '#6B7280' },
      HOBBY: { label: '兴趣', color: '#C2681A' }
    },

    get byYear() {
      const m = {};
      this.items.forEach((x) => {
        const y = Number(String(x.date).slice(0, 4));
        m[y] = (m[y] || 0) + (x.amount || 0);
      });
      return m;
    },
    get years() { return this.byYear; },
    get total() {
      return this.items.reduce((s, x) => s + (x.amount || 0), 0);
    },
    get pendingTotal() {
      return (this.pending || []).reduce((s, x) => s + (x.amount || 0), 0);
    },
    get display() {
      return '¥' + Math.floor(this.total / 10000) + '万+';
    }
  },

  // ================================================================
  // 🎯 TOEFL 全部数据
  // ================================================================
  toefl: {
    currentLevel: 4.0,
    targetLevels: [
      { score: 4.0, deadline: '2026-08-30', label: '✅ 首考+二战（MyBest 4.0）' },
      { score: 5.0, deadline: '2026-12-31', label: '年底目标' },
      { score: 5.5, deadline: '2027-06-30', label: '最终目标' }
    ],
    weakAreas: ['口语', '写作'],
    weeklyHours: 6,
    schedule: '周六口写 + 周日听阅',

    /** 实考成绩（ETS 官方成绩单，逐字读图） */
    examResults: [
      { date: '2026-08-22', label: '首考', total: 3.5, total120: 65, reading: 4.0, listening: 4.0, writing: 2.5, speaking: 4.0 },
      { date: '2026-08-30', label: '二战', total: 4.0, total120: 80, reading: 3.5, listening: 5.0, writing: 3.0, speaking: 4.5 },
      { date: '2026-12-12', label: '三战', total: 4.0, total120: null, reading: 3.5, listening: 5.0, writing: 2.5, speaking: 4.0 }
    ],

    /** 实考日期（报名即入档） */
    examDates: [
      { date: '2026-08-22', label: '首考' },
      { date: '2026-08-30', label: '二战' },
      { date: '2026-12-12', label: '三战（2026-11-16 报名 · ¥2,100）' }
    ],

    /** 全真模考（老师安排的真題测试，非 ETS 官方口径） */
    mockExams: [
      {
        date: '2026-11-15', provider: 'Vincent 老师',
        reading: 5.5, listening: 5.0, writing: 5.0, speaking: 5.0, overall: 5.0,
        note: '5.0 水平已具备但不稳定：①阅读看题太快、缺 double check ②听力记笔记没跟上节奏 ③简单题反而「听漂」',
        goal: '12/12 三战：保 5.0+'
      }
    ],

    /** 全部练习履历——加一条新练习就是在这里加 */
    practiceSessions: [
      {
        date: '2026-05-20', section: '托福阅读 List 1 默写', source: '课堂默写',
        tested: 40, correct: 38, accuracy: 95,
        status: 'warning',
        note: '老师评语：准确率94/100。错词: domesticate↔domestic混淆, abandon↔abandoned混淆。catas-前缀表示"不好的事情"，帮助记忆catastrophic',
        errorWords: [
          { word: 'domesticate', correctMeaning: '驯养，驯化', wrongAnswer: '国内的(domestic)', category: '形近词混淆' },
          { word: 'abandon', correctMeaning: '放弃，遗弃', wrongAnswer: '被抛弃的(abandoned)', category: '形近词混淆' }
        ],
        media: 'assets/images/toefl/list1-dictation.jpg'
      },
      {
        date: '2026-05-22', section: '阅读 List 2 默写', source: '课堂默写',
        tested: 22, correct: 22, accuracy: 100,
        status: 'perfect',
        note: '词汇: exceptional/collect/appeal/array/valid/exploit/unfortunate/err/reformer/approach/verbal/schedule/phenomena/propulsion/inaccurate/bombard/interact/federal/celebrate/attain/incentive/occupy',
        errorWords: [],
        media: 'assets/images/toefl/list2-dictation-100.jpg'
      },
      {
        date: '2026-05-24', section: '酒店话题词汇', source: '默写',
        tested: 27, correct: 27, accuracy: 100,
        status: 'perfect',
        note: 'reservation/check out/front desk/receptionist/single room/amenities/buffet/room service/laundry service/gym/luggage/occupancy/rate/discount/complimentary/lobby/elevator/corridor/balcony/maintenance/air conditioner/lamp/soap/sink/closed/fire alarm/emergency exit',
        errorWords: [],
        media: 'assets/images/toefl/hotel-dictation-full.jpg'
      },
      {
        date: '2026-05-24', section: '人际话题词汇（李晓源）', source: '默写',
        tested: 23, correct: 23, accuracy: 100,
        status: 'perfect',
        note: 'gossiper/praised新增入库',
        errorWords: []
      },
      {
        date: '2026-05-24', section: '人际话题词汇（李思源）', source: '默写',
        tested: 22, correct: 22, accuracy: 100,
        status: 'perfect',
        note: 'neighbour/praised新增入库',
        errorWords: []
      },
      {
        date: '2026-05-24', section: '单词表（List词汇默写）', source: '默写',
        tested: 22, correct: 22, accuracy: 100,
        status: 'perfect',
        note: '22词全部在库，释义准确',
        errorWords: []
      },
      {
        date: '2026-05-24', section: '日程词汇（手写笔记）', source: '默写',
        tested: 21, correct: 21, accuracy: 100,
        status: 'perfect',
        note: '21词全部在库',
        errorWords: []
      },
      {
        date: '2026-06-06', section: '超级学长 List 6', source: '课后词汇表',
        tested: 78, correct: 77, accuracy: 98.7,
        status: 'warning',
        note: '错1词: equable（混淆equal），老师评语准确率99/100',
        errorWords: [{ word: 'equable', correctMeaning: '平稳的，稳定的', wrongAnswer: '相等的(equal)', category: '形近词混淆' }]
      },
      {
        date: '2026-06-06', section: '银行金融话题词汇', source: '课后默写',
        tested: 21, correct: 21, accuracy: 100,
        status: 'perfect',
        note: '老师评语：听力单词默写全部正确 ✅',
        errorWords: []
      },
      {
        date: '2026-06-07', section: '图书馆/学术话题词汇', source: '默写纸',
        tested: 26, correct: 23, accuracy: 88.5,
        status: 'error',
        note: '错3词: procedure/criteria/access · 需重点复习',
        errorWords: [
          { word: 'procedure', correctMeaning: '程序，步骤', category: '拼写不牢' },
          { word: 'criteria', correctMeaning: '标准（复数）', category: '拼写不牢' },
          { word: 'access', correctMeaning: '访问，通道', category: '拼写不牢' }
        ]
      },
      {
        date: '2026-06-07', section: '超级学长 List 7', source: '课后词汇表',
        tested: 77, correct: 77, accuracy: 100,
        status: 'perfect',
        note: '环境/生物/物理学科词汇全覆盖',
        errorWords: []
      },
      {
        date: '2026-06-08', section: '超级学长 补充词汇(List 1补充)', source: '默写纸',
        tested: 22, correct: 22, accuracy: 100,
        status: 'perfect',
        note: 'exceptional/collect/appeal/array/valid/exploit/unfortunate/err/reformer/approach/verbal/schedule/phenomena/propulsion/inaccurate/bombard/interact/federal/celebration/attain/incentive/occupy',
        errorWords: []
      },
      {
        date: '2026-06-08', section: '阅读词汇(List 2延伸)', source: '默写纸',
        tested: 14, correct: 14, accuracy: 100,
        status: 'perfect',
        note: 'vegetable/infant/principal/neighborhood/pinnacle/obligatory/omit/from time to time/anchor/echo/remarkable/ally/visible/domesticate',
        errorWords: []
      },
      {
        date: '2026-06-09', section: '阅读词汇练习(兴趣~认识到)', source: '默写纸',
        tested: 22, correct: 22, accuracy: 100,
        status: 'perfect',
        note: 'interest/investigate/cushion/manual/rendering/underscore/flexible/moral/despite/rupture/saline/executive/respective/isolated/remarkably/foreordain/inspire/sample/obtain/yearning/odd/perceive',
        errorWords: [],
        media: 'assets/images/toefl/list-vocab-1.jpg'
      },
      {
        date: '2026-06-09', section: '超级学长 List 3', source: '课堂词汇表',
        tested: 39, correct: 39, accuracy: 100,
        status: 'perfect',
        note: 'transmit/collapse/ineffectively/incidentally/alarm/criticize/agile/debate/gravitation/magnify/infirm/distract/accompany/attraction/given/eccentric/heir/confirm/advise/ornamentation/endow/malleable/contentious/urbane/focus/paradoxical/functional/opposing/survive/residence/substantial/juncture/description/parallel/delegate/typical/counterpart/bureaucrat/expel',
        errorWords: [],
        media: 'assets/images/toefl/list3-dictation.jpg'
      },
      {
        date: '2026-06-09', section: '听力单词 List 1 默写', source: '课堂默写',
        tested: 27, correct: 27, accuracy: 100,
        status: 'perfect',
        note: '老师评语：全部正确，继续保持～ 词汇涵盖: group project/optional course/intermediate/procedure/equipment/precaution/microscope/field work/expense/tuition/grant/regulation/notification/dorm/stressed out/side effect/immune system/facility/ceremony/appointment/flyer/tough/accessible/career fair/corporation/opportunity/application form',
        errorWords: [],
        media: 'assets/images/toefl/listening-list1-dictation.jpg'
      },
      {
        date: '2026-06-09', section: '阅读 List 30 政府话题默写', source: '课堂默写',
        tested: 100, correct: 98, accuracy: 98,
        status: 'warning',
        note: '老师评语：准确率98/100。政府话题词汇，稍微了解即可。institutionalize由institution(机构)动词化而来，和industrialize由industry变来同理',
        errorWords: [
          { word: 'institutionalize', correctMeaning: '使制度化', category: '词形变化' }
        ]
      },
      {
        date: '2026-06-10', section: '阅读 List 30 政府词汇(二)', source: '默写纸',
        tested: 25, correct: 25, accuracy: 100,
        status: 'perfect',
        note: 'moderate growth/definite market/orientation/adapt to/fluctuation/prosperity/civilian population/rebellion/economic exchange/hereditary/citizenship/auxiliary soldiers/emperor/frontier/pardon/accusation/welfare/patronage/House of Representative/unionization/Monarchy/Industrial Revolution/steam/revolutionary/transform/fuel consumption/manufacturer',
        errorWords: [],
        media: 'assets/images/toefl/list30-dictation-2.jpg'
      },
      {
        date: '2026-06-10', section: '阅读学科词汇 · 政治历史', source: '词汇表自学',
        tested: 75, correct: 75, accuracy: 100,
        status: 'perfect',
        note: '涵盖: 美国政治(共和党/宪法/国会/参议院/修正案等)、古代文明(希腊/罗马/埃及/苏美尔等)、经济贸易(关税/汇票/商人/资本等)',
        errorWords: [],
        media: 'assets/images/toefl/subject-political-history.jpg'
      },
      {
        date: '2026-06-10', section: '听力 List 3 人际话题', source: '课堂默写',
        tested: 26, correct: 20, accuracy: 77,
        status: 'error',
        note: '老师评语：20/26。部分单词元音出现错误，订正之后能够完全背诵正确。词汇: acquaintance/roommate/neighbour/companion/ally/rival/extrovert/hostile/deceitful/generous/honest/untrustworthy/motivate/console/forgive/apologize/negotiate/cooperate/gossip/flatter/overpraised/grateful',
        errorWords: [
          { word: '(元音错误6词)', correctMeaning: '待确认具体词汇', category: '元音拼写' }
        ],
        media: 'assets/images/toefl/listening-list3-dictation.jpg'
      },
      {
        date: '2026-06-11', section: '听力 · 酒店话题词汇(二)', source: '课堂默写',
        tested: 27, correct: 27, accuracy: 100,
        status: 'perfect',
        note: '老师评语：全部正确[强]',
        errorWords: []
      },
      {
        date: '2026-06-11', section: '阅读 List 4 默写', source: '课堂默写',
        tested: 100, correct: 97, accuracy: 97,
        status: 'warning',
        note: '准确率97/100。distinct(形容词: 不同的/明显的)与distinguish(动词: 区分/辨别)混淆——distinct不能当动词用; 试卷图片附后',
        errorWords: [
          { word: 'distinct', correctMeaning: '不同的，明显的', wrongAnswer: '区别于(混为distinguish)', category: '词性混淆' }
        ],
        media: 'assets/images/toefl/list4-97-100.jpg'
      },
      {
        date: '2026-06-12', section: '听力 · 图书馆主题词汇(二)', source: '课堂默写',
        tested: 26, correct: 23, accuracy: 88.5,
        status: 'error',
        note: '老师评语：错误3个，均为单词拼写粗心。词汇: library card/renew/overdue/catalog/database/search engine/journal/article/book reserve/reference book/dictionary/archive/interlibrary loan/printer/scanner/password/troubleshoot/software/cloud storage/citation/quiet',
        errorWords: [
          { word: '(拼写粗心3词)', correctMeaning: '待确认具体词汇', category: '拼写粗心' }
        ],
        media: 'assets/images/toefl/library-dictation-2.jpg'
      },
      {
        date: '2026-06-12', section: '阅读 List 5 默写', source: '课堂默写',
        tested: 100, correct: 99, accuracy: 99,
        status: 'warning',
        note: '老师评语：准确率99/100，很棒！',
        errorWords: [
          { word: '(待确认)', correctMeaning: '待确认具体词汇', category: '待确认' }
        ],
        media: 'assets/images/toefl/list5-99-100.jpg'
      },
      {
        date: '2026-06-07', section: '精听 · TPO1 Conversation D (梦境/图书馆)', source: '精听听写',
        tested: 100, correct: 98, accuracy: 98,
        status: 'warning',
        note: '老师评语：正确率98%[强] 学生与图书管理员关于Dream Interpretation(梦境解读)的文献检索对话。附带中英对照词汇表。错词：assignment写成now(已改)',
        errorWords: [
          { word: 'assignment', correctMeaning: '任务，作业', wrongAnswer: 'now', category: '听辨错误' }
        ],
        media: 'assets/images/toefl/tpo1-conversationD-dictation-20260607.jpg'
      },
      {
        date: '2026-06-14', section: '超级学子 List 29 社会心理词汇', source: '课堂默写',
        tested: 100, correct: 99, accuracy: 99,
        status: 'warning',
        note: '准确率99/100。社会心理学词汇（反思/认知/脑电波/感知/意识等）。错词: perceivable(可感知的)',
        errorWords: [
          { word: 'perceivable', correctMeaning: '可感知的，可认知的', category: '拼写' }
        ],
        media: 'assets/images/toefl/list29-social-psychology-99-100.jpg'
      },
      {
        date: '2026-06-14', section: '词霸 200 We\'re not pressed for time', source: '课堂默写',
        tested: 25, correct: 24, accuracy: 96,
        status: 'warning',
        note: '准确率24/25。学术研究类词汇（提出假设/数据分析/论文撰写/文献引用等）。错词: questionnaire(问卷) 拼写错误',
        errorWords: [
          { word: 'questionnaire', correctMeaning: '问卷，调查表', category: '拼写' }
        ],
        media: 'assets/images/toefl/list200-academic-research-24-25.jpg'
      }
    ],

    /** 累计统计（JS自动算，也可手动覆盖） */
    get stats() {
      const s = this.practiceSessions;
      // 词库进度：口径 = vocabulary_data.json 中 status==='mastered' 的词数（canonical，脚本 check-consistency.py 校验）
      const wordDone = 780, wordTotal = 6846;
      return {
        totalSessions: s.length,
        totalTested: s.reduce((sum, p) => sum + p.tested, 0),
        totalCorrect: s.reduce((sum, p) => sum + p.correct, 0),
        totalErrors: s.reduce((sum, p) => sum + p.errorWords.length, 0),
        accuracyRate: s.length > 0 ? (s.reduce((sum, p) => sum + p.correct, 0) / s.reduce((sum, p) => sum + p.tested, 0) * 100).toFixed(1) : 0,
        wordCompletionCount: wordDone,
        wordTotalCount: wordTotal,
        wordCompletionPct: Math.round(wordDone / wordTotal * 100)
      };
    },

    /** 所有错词（从练习记录中自动提取） */
    getAllErrorWords() {
      const words = [];
      this.practiceSessions.forEach(session => {
        session.errorWords.forEach(ew => {
          words.push({ ...ew, date: session.date, section: session.section });
        });
      });
      return words;
    },

    /** 词库进度 */
    wordLists: {
      reading: { label: '阅读高频词 List 1~30', total: 30, completed: [1, 3, 4, 5, 6, 7, 29, 30] },
      listening: { label: '听力话题词汇 List 31~49', total: 19, completed: ['银行金融', '图书馆/学术'] },
      subject: { label: '学科分类词汇（35学科）', total: 35, completed: [] },
      phrases: { label: '听力词组 200条', total: 200, completed: [] },
      hfListening: { label: '听力场景高频 118词', total: 118, completed: [] }
    }
  },

  // ================================================================
  // 🚣 赛艇全部数据
  // ================================================================
  rowing: {
    bestTime: "7'15\"0",
    bestTimeDate: '2026-12-28',
    latestTime: "7'15\"0",
    latestTimeDate: '2026-12-28',
    targets: [
      { time: "7'15\"0", deadline: '2026-12-28', label: '✅ 12月队测·2km PB！超队定 7:20' },
      { time: '7:10', deadline: '2026-12', label: '家主三阶①（7:15 差 5 秒）' },
      { time: '7:00', deadline: '2028', label: '巅峰目标·MIT招募标准' }
    ],

    /** 训练和比赛履历 */
    history: [
      { date: '2026-02-28', event: '2km测功仪历史最佳', detail: "7'30\"", status: 'gold' },
      { date: '2026-03', event: '训练出勤', detail: '17天（出勤率55%）', status: 'normal' },
      { date: '2026-04', event: '训练出勤', detail: '15天（出勤率50%）', status: 'normal' },
      { date: '2026-05-16', event: '🥇平湖公开赛500m混双夺冠', detail: '第4→第1 · 0.46秒绝杀 · 人生首赛', status: 'gold' },
      { date: '2026-05-24', event: '室内测功仪2小时训练', detail: '从抗拒到快乐 · 练完满身大汗', status: 'normal' },
      { date: '2026-06-02', event: '⚠️ 2km测功仪', detail: "7'41\" · 比2月倒退11秒", status: 'warning' },
      { date: '2026-07-12', event: '🚀 泰州集训收官 · 2km全新PB！', detail: "7'24\"1 · 比6月↑17.4秒！", status: 'gold' },
      { date: '2026-07-19', event: '✈️ 赴美赛艇合练启程', detail: 'PVG→JFK · 人生首次独自赴美', status: 'normal' },
      { date: '2026-07-21~23', event: '🚣 耶鲁大学赛艇夏校', detail: 'Gilder Boathouse, Derby CT', status: 'normal' },
      { date: '2026-07-27~30', event: '🚣 MIT赛艇夏校', detail: 'Richard J Resch Boathouse, Cambridge MA', status: 'normal' },
      { date: '2026-07-31', event: '🥇 MIT夏校收官赛夺冠！', detail: '搭档美国队友 · 最后时刻反超 · 国际首胜', status: 'gold' },
      { date: '2026-08-03~05', event: '🚣 达特茅斯赛艇夏校', detail: 'Friends of Dartmouth Rowing Boathouse', status: 'normal' },
      { date: '2026-08-09~11', event: '🚣 宾大(UPenn)赛艇夏校', detail: 'Burk-Bergman Boathouse, Philadelphia', status: 'normal' },
      { date: '2026-12-28', event: '🚀 12月队测 · 2km 全新 PB！', detail: "7'15\"0 · 超队定目标 7:20.0 · 每个 500m 前后半程平均、无后程衰减 · 韩教练满意", status: 'gold' },
      { date: '2026-09-24', event: '🎽 上海赛艇公开赛（暨世界赛艇联合会上海冲刺赛）· 四人混合双桨', detail: "淘汰赛 1'57\"77 · 第7名/8队（计时赛冲出赛道失误 >2'00\"）· 国际级城市冲刺赛首秀", status: 'normal' },
    ],

    /** 当前问题诊断 */
    issues: [
      { problem: '发力顺序不对', detail: '9/24 第3段掉速至 1\'59"5（12/28 队测无衰减，待视频确认）', severity: 'medium' },
      { problem: '体力分配（已改善）', detail: '9/24 前后半程差 8.4 秒 → 12/28 队测每个 500m 前后半程平均、无衰减', severity: 'low' },
      { problem: '情绪控制', detail: '急了反而更慢', severity: 'medium' },
      { problem: '航向控制/偏航打板', detail: '9/24公开赛：计时赛冲出赛道、淘汰赛偏航+打板', severity: 'high' }
    ],

    /** 待办里程碑 */
    milestones: [
      { date: '2026.07.12', label: '🎯 泰州集训末测试', target: "7'20\"", note: '距今天34天 · 封闭集训冲刺' },
      { date: '2026.07.19-08.14', label: '🇺🇸 四所藤校合练', target: '耶鲁·普林斯顿·达特茅斯·宾大', note: '让每个教练记住名字' },
      { date: '2026秋-2027春', label: '⏳ 稳定期', target: '7:10-7:15', note: '积累比赛经验' },
      { date: '2027春', label: '🎯 US Youth Nationals', target: '全国性赛事拿名次', note: '进入招募关注名单' },
      { date: '2028春', label: '💎 巅峰赛季', target: '7:00以内', note: 'MIT招募标准' }
    ]
  },

  // ================================================================
  // 🚀 Offer路书（科创项目）
  // ================================================================
  offerpath: {
    status: '🚀 进行中',
    product: 'Offer路书 — 海外大学录取数据平台',
    url: 'http://43.162.92.9:3000/',
    stats: {
      unis: 119,
      records: 4709,
      hs: 308
    },
    role: {
      title: '产品设计 · 测试 · AI Agent 开发者（Vibe Coding）',
      description: '与爸爸（老板/创始人）一起从0到1打造Offer路书产品',
      contributions: [
        { phase: '产品定位', detail: '参与 Value Proposition 讨论，从用户视角提出产品定位建议' },
        { phase: '产品设计', detail: '参与产品功能设计，与老板一起设计用户体验和交互流程' },
        { phase: '测试', detail: '作为核心内测用户，持续测试产品功能并反馈bug' },
        { phase: 'Bug修复（Vibe Coding）', detail: '通过 AI Agent（Vibe Coding）方式修复产品bug，与老板协作完成代码修改' },
        { phase: '持续迭代', detail: '前期以测试/反馈为主，后期逐步增加编码开发参与度' }
      ],
      skills: ['产品思维', '用户测试', 'AI Agent协作', 'Vibe Coding', '产品设计', 'Bug追踪与修复'],
      vibeCoding: true
    },
    timeline: [
      { date: '2026前期', event: '加入项目', detail: '作为内测用户和产品顾问参与Offer路书' },
      { date: '2026中', event: '功能设计参与', detail: '与老板一起设计产品功能，提供青少年用户视角' },
      { date: '2026中', event: 'Vibe Coding 修复Bug', detail: '通过AI Agent方式参与代码级Bug修复，体验现代AI协作编程' }
    ]

  },

  // ================================================================
  // 🗺️ 2026 暑假旅程（泰州集训 + 美国四藤校合练）
  // ================================================================
  summerJourney: {
    title: '2026 暑假旅程 · 动态路线图',
    subtitle: '泰州25天集训 → 美国四藤校+MIT合练 → 凯旋返沪',
    mapUrl: 'maps/joe-usa-summer-camp-map.html',
    overview: [
      { label: '总天数', value: '58天', detail: '6/18 出发 → 8/15 抵沪' },
      { label: '集训天数', value: '25天', detail: '泰州封闭集训 · 全勤' },
      { label: '藤校站', value: '4+1', detail: '耶鲁·MIT·达特茅斯·宾大' },
      { label: '泰州收官', value: "7'24\"1", detail: '当时PB · 集训25天破纪录' },
      { label: '冠军', value: '🥇×1', detail: 'MIT收官赛国际首胜' },
      { label: '跨洋飞行', value: '2段', detail: 'MU587 去 · CX841+CX380 回' }
    ],
    stops: [
      { n: 1, date: '6/18', name: '上海', icon: '🚌', note: '出发 · 赴泰州集训', color: '#b9770e' },
      { n: 2, date: '6/18-7/12', name: '泰州 · 水上训练基地', icon: '🚣', note: '25天封闭集训 · 2km PB 7:24.1（当时）', color: '#d4ac0d' },
      { n: 3, date: '7/12-7/19', name: '上海', icon: '🏠', note: '返沪休整 · 赴美准备', color: '#b9770e' },
      { n: 4, date: '7/19', name: '上海浦东 PVG', icon: '✈️', note: 'MU587 出发赴美', color: '#1a5276' },
      { n: 5, date: '7/19-21', name: '纽约 JFK', icon: '🛬', note: '落地美国 · 第一晚酒店', color: '#1a5276' },
      { n: 6, date: '7/20', name: '纽约曼哈顿', icon: '🗽', note: '华尔街·自由女神·帝国大厦', color: '#5d6d7e' },
      { n: 7, date: '7/21-24', name: '耶鲁大学', icon: '🚣', note: '🟦 藤校第①站 · Gilder Boathouse', color: '#2471a3' },
      { n: 8, date: '7/24-27', name: '波士顿 Saugus', icon: '🏙️', note: '哈佛·自由之路·昆西市场', color: '#5d6d7e' },
      { n: 9, date: '7/27-31', name: 'MIT', icon: '🚣', note: '🟥 藤校第②站 · 收官赛🥇冠军', color: '#c0392b' },
      { n: 10, date: '7/31-8/2', name: 'Hanover NH', icon: '🏞️', note: '转场休整蓄力', color: '#5d6d7e' },
      { n: 11, date: '8/3-5', name: '达特茅斯学院', icon: '🚣', note: '🟩 藤校第③站 · 招生宣讲', color: '#1e8449' },
      { n: 12, date: '8/6-7', name: '费城 King of Prussia', icon: '🚗', note: '6小时大转场', color: '#5d6d7e' },
      { n: 13, date: '8/8', name: '费城独立宫', icon: '🏛️', note: '独立宫·自由钟·旧国会大厦', color: '#5d6d7e' },
      { n: 14, date: '8/9-11', name: '宾夕法尼亚大学', icon: '🚣', note: '🟪 藤校第④站·收官 · Burk-Bergman', color: '#6c3483' },
      { n: 15, date: '8/12-13', name: '纽约 Hasbrouck', icon: '🗽', note: '收官回纽约 · 休整购物', color: '#1a5276' },
      { n: 16, date: '8/14', name: '纽约 → 返沪', icon: '✈️', note: 'CX841香港转CX380 · 8/15抵沪', color: '#1a5276' }
    ]
  }
};
