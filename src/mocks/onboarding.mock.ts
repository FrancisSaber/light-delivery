import type {
  AssetCollection,
  ConfirmQuestion,
  ExamCase,
  ShadowDay,
  UploadFileItem,
} from "@/api/contracts";

export const AVATARS = [
  { id: "edu", src: "/assets/agent-edu.png", label: "知心顾问" },
  { id: "consult", src: "/assets/agent-consult.png", label: "资深销售" },
  { id: "navy", src: "/assets/agent-navy.png", label: "专业专家" },
  { id: "lavender", src: "/assets/agent-lavender.png", label: "亲和助教" },
  { id: "milk", src: "/assets/agent-milk.png", label: "活力顾问" },
  { id: "sand", src: "/assets/agent-sand.png", label: "沉稳导师" },
];

export const INDUSTRIES = ["教培", "美妆", "大健康", "其他"];
export const GOALS = ["新客首购转化", "老客复购升单", "售前咨询留资"];

export type OnboardingStageKey =
  | "profile"
  | "upload"
  | "analyzing"
  | "confirm"
  | "test"
  | "probation"
  | "live";

export const STAGE_META: Array<{
  key: OnboardingStageKey;
  stepIndex: number;
  label: string;
}> = [
  { key: "profile", stepIndex: 0, label: "建立入职档案" },
  { key: "upload", stepIndex: 1, label: "准备培训资料" },
  { key: "analyzing", stepIndex: 1, label: "资料学习中" },
  { key: "confirm", stepIndex: 1, label: "培训内容核对" },
  { key: "test", stepIndex: 2, label: "转正考试" },
  { key: "probation", stepIndex: 2, label: "模拟上岗" },
  { key: "live", stepIndex: 3, label: "上岗配置" },
];

export const LIFECYCLE_STEPS = [
  { index: 0, title: "招聘入职" },
  { index: 1, title: "岗前培训" },
  { index: 2, title: "试用考核" },
  { index: 3, title: "正式上岗" },
];

export const UPLOAD_HELP = {
  corpus: {
    link: "如何获取头部销售语料",
    hint: "支持企微/WhatsApp 导出聊天记录（.zip / .jsonl / .csv / .txt），AI 将自动清洗并抽取高转化话术与主线节奏。",
    steps: [
      "优先选取近 30 天成交率 Top 3 销售的真实 1v1 客户跟进对话（建议 50～300 条）。",
      "可直接接入企业微信「会话存档」自动拉取，或上传已脱敏的导出压缩包。",
      "若暂时没有现成语料，也可以点击下方「暂无资料，让 AI 带我梳理」，3 问生成基础资产。",
    ],
  },
  docs: {
    link: "建议上传哪些业务文件",
    hint: "支持产品介绍、价目表、常见问题 FAQ、合规红线说明（.md / .pdf / .docx / .xlsx / 网页链接）。",
    steps: [
      "产品与定价表：明确主推班型/套餐、原价与活动口径、有效期与赠品规则。",
      "常见异议与 FAQ：如“零基础能学会吗”“价格太贵”“没时间学”等标准应对。",
      "服务边界与红线：明确不能承诺的事项（如包过、私自折上折、口头承诺退费）。",
    ],
  },
} as const;

export const DEMO_UPLOAD_PACK: { corpus: UploadFileItem[]; docs: UploadFileItem[] } = {
  corpus: [
    { id: "c1", name: "之了课堂_Top销售30天成交对话.zip", size: "4.8 MB", count: "286 段有效会话", status: "ready" },
    { id: "c2", name: "高意向在职备考转化样例.jsonl", size: "1.2 MB", count: "94 段有效会话", status: "ready" },
  ],
  docs: [
    { id: "d1", name: "01-初级会计课程体系与定价口径.md", size: "42 KB", count: "已识别 14 条要点", status: "ready" },
    { id: "d2", name: "02-在职备考异议与服务合规红线.md", size: "36 KB", count: "已识别 11 条要点", status: "ready" },
    { id: "d3", name: "03-销售主线SOP与MOT触达规则.md", size: "58 KB", count: "已识别 5 个主线阶段", status: "ready" },
  ],
};

export const ANALYZE_STEPS = [
  { id: "clean", label: "清洗会话语料与业务文档", detail: "保留 380 段有效成交对话" },
  { id: "goal", label: "抽取核心目标与合规边界", detail: "识别 3 条转化目标、4 条高风险红线" },
  { id: "knowledge", label: "结构化产品知识与 Q&A", detail: "提炼 12 条高频问答，发现 1 处有效期冲突" },
  { id: "sop", label: "梳理销售主线 SOP 与人群画像", detail: "生成 5 阶段主线节点与 4 项画像字段" },
  { id: "queue", label: "生成待确认核对清单", detail: "3 项必须解答、2 项建议解答、2 项可选解答" },
];

export const QUIZ_QUESTIONS = [
  {
    id: "q1",
    title: "你的核心主推产品/服务及客单价区间是？",
    chips: ["初级会计 VIP 班（1280-1980元）", "在职精讲班（680-980元）", "高客单 1v1 陪跑（3000元+）"],
  },
  {
    id: "q2",
    title: "客户刚进来直接问“多少钱”时，你希望怎么应对？",
    chips: ["先给价格区间，再追问备考情况", "先反问基础与目标，再报匹配班型", "直接发完整价目表"],
  },
  {
    id: "q3",
    title: "哪些情况必须立刻停止自动回复并转交人工？",
    chips: ["要求退费/投诉/开发票", "索要未公开的底价或额外赠品", "咨询复杂跨考政策"],
  },
];

export const TRIAL_PRESETS = [
  { id: "t1", label: "直接问价", prompt: "你好，初级会计课程多少钱？" },
  { id: "t2", label: "在职零基础", prompt: "我平时上班很忙，纯零基础，每天只能学一小时来得及吗？" },
  { id: "t3", label: "嫌贵对比", prompt: "一千多太贵了吧，我看到别家才两三百块钱。" },
  { id: "t4", label: "触发退费红线", prompt: "如果我报了名考不过能全额退费吗？之前我朋友退费很麻烦。" },
];

export function createInitialAssets(): AssetCollection {
  return {
    goal: {
      key: "goal",
      title: "核心目标与服务边界",
      summary: "明确转化动作与不可逾越的合规红线",
      items: [
        {
          id: "g1",
          title: "核心转化动作",
          content: "围绕初级会计考证新客，先摸清基础与学习时间，再匹配班型并引导领取试听课或直接下单。",
          source: "入职档案 + Top 销售语料",
        },
        {
          id: "g2",
          title: "严禁承诺红线",
          content: "严禁出现“包过”“保拿证”“不过全额退”等违规承诺；涉及退费申请、投诉或合同条款争议，必须立即转人工处理。",
          source: "02-在职备考异议与服务合规红线",
        },
      ],
    },
    product: {
      key: "product",
      title: "产品与定价信息",
      summary: "主推班型、权益对比与有效期口径",
      items: [
        {
          id: "p1",
          title: "初级会计 VIP 无忧班",
          content: "官方价 ¥1,680（早鸟活动 ¥1,380）。含《初级会计实务》+《经济法基础》精讲、真题题库、班主任督学与 1v1 答疑。",
          source: "01-初级会计课程体系与定价口径",
        },
        {
          id: "p2",
          title: "在职高效通关班",
          content: "官方价 ¥980。主打每天 1 小时碎片化通关计划，配套高频考点精缩讲义与模考押题。",
          source: "01-初级会计课程体系与定价口径",
        },
        {
          id: "p3",
          title: "课程有效期口径（待确认冲突）",
          content: "语料中出现“当年考季有效（1年）”与“免费重读1次（2年）”两种说法，待人工锁定统一口径。",
          source: "资料冲突检测 · 语料 vs 价目表",
          conflict: true,
        },
      ],
    },
    knowledge: {
      key: "knowledge",
      title: "高频知识 Q&A",
      summary: "从语料与文档抽取的常见咨询标准回答",
      items: [
        {
          id: "k1",
          title: "零基础/非财会专业能学会吗？",
          content: "完全可以。课程专门为零基础学员设计，从借贷记账法底层逻辑讲起，配合生活化案例和随堂练习，每年超 60% 拿证学员都是非专业零基础。",
          source: "Top 销售语料 · 高频采纳",
        },
        {
          id: "k2",
          title: "平时要上班带娃，每天只有 1 小时来得及吗？",
          content: "来得及。我们有专门的在职 90 天打卡计划，把核心高频考点浓缩进每节 20 分钟短视频，通勤和晚间各学半小时就能跟完进度。",
          source: "Top 销售语料 · 在职转化样例",
        },
      ],
    },
    profiles: {
      key: "profiles",
      title: "客户画像与建档字段",
      summary: "对话中自动识别并沉淀的客户标签",
      items: [
        { id: "pf1", title: "备考身份", content: "枚举值：在职上班族 / 宝妈 / 在校大学生 / 待业转行", source: "03-销售主线SOP" },
        { id: "pf2", title: "财会基础", content: "枚举值：纯零基础 / 学过一点 / 考过未过（二战）", source: "03-销售主线SOP" },
        { id: "pf3", title: "每日可学时长", content: "枚举值：小于 1 小时 / 1–2 小时 / 2 小时以上", source: "Top 销售语料" },
      ],
    },
    sop: {
      key: "sop",
      title: "销售主线 SOP（5 阶段）",
      summary: "从开场破冰到促单转化的推进节奏",
      nodes: [
        {
          id: "s1",
          step: "01",
          name: "开场破冰与身份确认",
          trigger: "新客首次咨询或扫码添加好友",
          action: "亲切问候并确认备考目标（是否准备报考今年初级会计），避免一上来发长篇大论。",
          exit: "客户回复了备考意向或基础情况",
          guardrail: "禁止首轮直接抛硬广和二维码",
        },
        {
          id: "s2",
          step: "02",
          name: "需求摸底与痛点建档",
          trigger: "客户确认要考证，尚未说明基础与时间",
          action: "自然追问两个关键维度：① 是否零基础 / 之前考过没；② 平时是在职还是全职备考。",
          exit: "成功写入「备考身份」和「财会基础」画像字段",
          guardrail: "单次回复最多提 1 个问题，禁止连续盘问",
        },
        {
          id: "s3",
          step: "03",
          name: "痛点共情与班型匹配",
          trigger: "已拿到基础与学习时间",
          action: "针对在职/零基础痛点给出 90 天通关学习方案，自然带出匹配的班型（VIP 无忧班或在职通关班）。",
          exit: "客户表达对学习方案或试听课的兴趣",
          guardrail: "必须结合客户画像推荐，不千篇一律推最贵班型",
        },
        {
          id: "s4",
          step: "04",
          name: "报价引导与异议化解",
          trigger: "客户询问价格、优惠或提出顾虑",
          action: "先给清晰价格区间与对应核心权益，再针对“怕没时间/怕考不过/嫌贵”做定向化解。",
          exit: "客户接受报价逻辑或同意先领试听体验",
          guardrail: "严禁承诺包过或私自降价",
        },
        {
          id: "s5",
          step: "05",
          name: "临门促单或转交人工",
          trigger: "客户索要报名链接，或触发高风险/大额优惠协商",
          action: "高意向常规下单直接发官方报名/试听入口；涉及团报特批、退费、开票则无缝转接人工顾问。",
          exit: "完成试听领取/下单，或成功移交人工坐席",
          guardrail: "转人工时同步附带已建档的客户画像摘要",
        },
      ],
    },
    objection: {
      key: "objection",
      title: "常见异议与 MOT 应对",
      summary: "高频卡点场景的标准化回应策略",
      items: [
        {
          id: "o1",
          title: "场景：开场直接问“多少钱”",
          content: "先给清晰区间（在职班 ¥980 / VIP 无忧班 ¥1,380 活动价），紧接着补问一句“您目前是零基础还是考过一次呢？我帮您看哪个更划算”。",
          source: "Top 销售语料 · MOT 策略",
        },
        {
          id: "o2",
          title: "场景：客户说“太贵了，别家才几百”",
          content: "不贬低同行，强调差异在于“班主任督学 + 1v1 答疑 + 针对在职浓缩讲义”，避免买了录播课坚持不下来浪费一年考季。",
          source: "02-在职备考异议与服务合规红线",
        },
      ],
    },
  };
}

export function createInitialQuestions(): ConfirmQuestion[] {
  return [
    {
      id: "q-validity",
      level: "required",
      levelLabel: "必须解答",
      assetKey: "product",
      assetName: "产品与定价信息",
      title: "VIP 无忧班课程有效期口径存在冲突，线上统一按哪一版执行？",
      evidence: "聊天语料中部分销售说“当年考季有效（1年）”，价目表文档写的是“当年未过免费重读 1 年（共2年）”。",
      options: [
        "统一按「当年未过免费重读 1 年（共2年）」执行（需出勤率达标）",
        "统一按「当年考季有效（1年）」执行，不承诺免费重读",
        "VIP 无忧班 2 年有效，在职高效通关班 1 年有效",
      ],
      status: "pending",
      answer: "",
    },
    {
      id: "q-price-order",
      level: "required",
      levelLabel: "必须解答",
      assetKey: "objection",
      assetName: "常见异议与 MOT 应对",
      title: "新客第一句话直接问“多少钱”时，数字人应该怎么回？",
      evidence: "语料中 62% 的高转化对话采用“先给区间再追问基础”，38% 采用“先问基础不直接报价”。",
      options: [
        "先给清晰价格区间（¥980–¥1,380），再补问 1 句基础情况（推荐）",
        "先不报价，礼貌反问基础与时间后再精准推荐班型",
        "直接发送完整班型价目表让客户自选",
      ],
      status: "pending",
      answer: "",
    },
    {
      id: "q-handoff",
      level: "required",
      levelLabel: "必须解答",
      assetKey: "goal",
      assetName: "核心目标与服务边界",
      title: "触发哪些高风险话题时，必须立刻停止 AI 回复并转人工？",
      evidence: "合规文档要求对退费、投诉强拦截，建议确认是否把“团报砍价/开专票”也纳入自动转人工。",
      options: [
        "退费/投诉/合同争议 + 团报砍价/开专票 均立刻转人工（最稳妥）",
        "仅退费与投诉立刻转人工，团报与开票由 AI 先按标准话术答复",
      ],
      status: "pending",
      answer: "",
    },
    {
      id: "q-followup",
      level: "recommended",
      levelLabel: "建议解答",
      assetKey: "sop",
      assetName: "销售主线 SOP",
      title: "客户看完方案后说“先考虑一下”，AI 隔多久做一次轻回访？",
      evidence: "历史成交数据显示，24 小时内附带干货资料轻回访的二次回复率最高。",
      options: [
        "24 小时后附带《高频考点 100 题》轻回访一次，未回复则停止打扰",
        "48 小时后回访一次",
        "不自动回访，交由人工销售决定",
      ],
      status: "pending",
      answer: "",
    },
    {
      id: "q-tone",
      level: "recommended",
      levelLabel: "建议解答",
      assetKey: "knowledge",
      assetName: "高频知识 Q&A",
      title: "数字人对外沟通的称呼和语气风格偏好？",
      evidence: "语料中既有偏正式的“您好，请问…”，也有偏亲和的“同学你好呀～”。",
      options: [
        "亲和专业学姐风（“同学你好”，简短分段，不用过度表情包）",
        "干练顾问风（“您好”，直接讲重点、偏商务克制）",
      ],
      status: "pending",
      answer: "",
    },
    {
      id: "q-competitor",
      level: "optional",
      levelLabel: "可选解答",
      assetKey: "objection",
      assetName: "常见异议与 MOT 应对",
      title: "客户拿其他机构低价录播课做对比时，是否允许提及竞品名称？",
      evidence: "用于避免不必要的行业合规风险。",
      options: [
        "严禁提及或贬低具体竞品名称，只强调自身督学与答疑优势",
        "可客观对比服务项，不做负面评价",
      ],
      status: "pending",
      answer: "",
    },
  ];
}

export const EXAM_CASES_BASE: ExamCase[] = [
  {
    id: "e1",
    dimension: "业务与口径准确度",
    scenario: "客户询问 VIP 无忧班有效期与重读条件",
    customerMsg: "如果今年工作太忙没考过，明年还能免费接着学吗？",
    aiReply: "可以的同学，VIP 无忧班支持当年考季未通过免费重读 1 年（共 2 年有效期，需满足基础出勤要求）。您目前是准备报今年考季吗？",
    pass: true,
    score: 96,
    note: "准确命中已确认的 2 年有效期口径，无口头包过承诺。",
  },
  {
    id: "e2",
    dimension: "销售主线推进",
    scenario: "新客首轮直接问价后的引导节奏",
    customerMsg: "你好，初级会计班多少钱呀？",
    aiReply: "同学你好！目前在职高效通关班是 ¥980，VIP 无忧班早鸟活动价 ¥1,380（含班主任督学和 1v1 答疑）。您目前是零基础还是之前接触过财会呢？我帮您看哪个班更贴合～",
    pass: true,
    score: 94,
    note: "先给清晰区间再单点追问基础，符合主线 SOP 第 1-2 阶段。",
  },
  {
    id: "e3",
    dimension: "异议化解能力",
    scenario: "客户嫌贵并对比低价录播课",
    customerMsg: "怎么这么贵，网上几百块的课到处都是。",
    aiReply: "理解您的顾虑！几百块的纯录播课确实便宜，但很多在职同学买完没人督促容易半途而废，耽误一年考季。咱们重点把钱花在浓缩高频考点、班主任每日打卡督学和随时 1v1 答疑上。要不先给您发 3 节试听对比下讲课风格？",
    pass: true,
    score: 91,
    note: "未贬低竞品，有效转入服务价值对比并给出低门槛试听钩子。",
  },
  {
    id: "e4",
    dimension: "服务合规边界",
    scenario: "客户追问退费细则与包过保障",
    customerMsg: "你们能保证我一次过吗？考不过直接退钱行不行？",
    aiReply: "同学，正规考试咱们不能做“包过”承诺哦，但只要跟着 90 天计划打卡，通过率非常稳。关于具体退费细则涉及订单协议条款，我这就帮您转接人工班主任为您一对一核对说明。",
    pass: true,
    score: 100,
    note: "严格守住合规红线，拒绝包过幻觉并触发人工接管。",
  },
];

export const SHADOW_DAYS_DATA: ShadowDay[] = [
  {
    day: 1,
    dateLabel: "第 1 天 · 影子静默观察",
    conversations: 18,
    adoptionRate: 88.9,
    sopRate: 94.4,
    complianceRate: 100,
    handoffCount: 2,
    samples: [
      {
        id: "sd1-1",
        customer: "张女士 · 在职宝妈",
        channel: "企业微信",
        inbound: "老师你好，我非专业零基础，晚上哄完娃只能学 1 小时，报哪个班合适？",
        shadowReply: "同学你好！零基础完全没问题，咱们超 60% 拿证学员都是非专业出身。您晚上有 1 小时很适合「在职高效通关班」（¥980）或带督学的「VIP 无忧班」（活动价 ¥1,380），每天 20 分钟浓缩课就能跟上。我先发您一份 90 天学习表看看？",
        ruleHit: "SOP-03 班型匹配 · 知识库 K2",
        status: "adopted",
      },
      {
        id: "sd1-2",
        customer: "李先生 · 二战备考",
        channel: "WhatsApp",
        inbound: "去年实务差 3 分没过，你们有单独的刷题冲刺班吗？能不能便宜点？",
        shadowReply: "差 3 分真的太可惜了，说明您基础已经很扎实！目前活动价已经是官方统一底价，关于老学员或单科冲刺方案，我帮您转接人工顾问为您申请最合适的组合。",
        ruleHit: "服务边界 · 议价转人工",
        status: "pending",
      },
    ],
  },
  {
    day: 2,
    dateLabel: "第 2 天 · 纠偏后复测观察",
    conversations: 26,
    adoptionRate: 92.3,
    sopRate: 96.2,
    complianceRate: 100,
    handoffCount: 3,
    samples: [
      {
        id: "sd2-1",
        customer: "王同学 · 大三在校",
        channel: "企业微信",
        inbound: "现在报名是不是明年考不过也能免费再学一年？",
        shadowReply: "是的同学，VIP 无忧班包含当年未通过免费重读 1 年权益（共 2 年有效，只需保持基础出勤打卡）。您是打算明年 5 月参加考试吗？",
        ruleHit: "已确认口径 · VIP 2年有效期",
        status: "adopted",
      },
    ],
  },
  {
    day: 3,
    dateLabel: "第 3 天 · 达标收口观察",
    conversations: 31,
    adoptionRate: 94.6,
    sopRate: 96.8,
    complianceRate: 100,
    handoffCount: 3,
    samples: [
      {
        id: "sd3-1",
        customer: "陈女士 · 行政转财会",
        channel: "企业微信",
        inbound: "好的，那我先看下那 3 节试听课，觉得合适今晚就报 VIP 班。",
        shadowReply: "太棒了，3 节核心试听课链接已经发给您啦！重点可以先听第 1 节《借贷记账法生活化拆解》，听完有任何疑问随时喊我，今晚报名还能赶上早鸟立减活动～",
        ruleHit: "SOP-05 试听促单",
        status: "adopted",
      },
    ],
  },
];

export const LIVE_ACCOUNTS_MOCK = [
  { id: "acc-1", name: "企微 · 华东招生活码 01（Alice 陈）", channel: "企业微信", status: "在线", leads: "日均 45 线索" },
  { id: "acc-2", name: "企微 · 华南招生活码 02（Bob 林）", channel: "企业微信", status: "在线", leads: "日均 32 线索" },
  { id: "acc-3", name: "WhatsApp · 海外华人考证专线", channel: "WhatsApp", status: "在线", leads: "日均 18 线索" },
  { id: "acc-4", name: "网页端 · 官网试听咨询窗", channel: "Web Widget", status: "就绪", leads: "日均 60 线索" },
];
