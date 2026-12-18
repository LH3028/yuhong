(() => {
  "use strict";

  const CONFIG = Object.freeze({
    herName: "小鱼🐟",
    fromName: "LH",
    systemName: "小鱼 OS",
    assistantName: "小鱼",
    version: "27.0",
    storageKey: "xiaoyu-os-birthday-update-v1",
  });

  const STORAGE_VERSION = 4;

  const patches = [
    {
      kind: "hug",
      short: "抱抱修复",
      badge: "抱抱模块 在线",
      kicker: "补丁 01 · 正在修复",
      title: "先修好「没人抱」<br>这个小故障。",
      lead: "有些小情绪不用讲道理，也不用立刻变好。系统给出的修复方案很简单：一个够紧、够久的抱抱。",
      speech: "这个漏洞，抱一下就好。",
      successSpeech: "抱到了！漏洞已修复。",
      status: "正在安装补丁 1 / 6 · 抱抱模块",
      successStatus: "补丁 1 已安装 · 抱抱永久在线",
      successMood: "hug",
    },
    {
      kind: "like",
      short: "喜欢值扩容",
      badge: "喜欢值 已溢出",
      kicker: "补丁 02 · 正在修复",
      title: "再把喜欢值，<br>装到溢出来。",
      lead: "这个功能没有上限，也不会占内存。每点一下，系统就多存一点喜欢；存满三格，今天份的偏爱正式上线。",
      speech: "进度条不会骗人，喜欢你会。",
      successSpeech: "满了满了，喜欢溢出来了！",
      status: "正在安装补丁 2 / 6 · 喜欢值扩容",
      successStatus: "补丁 2 已安装 · 喜欢值没有上限",
      successMood: "happy",
    },
    {
      kind: "memory",
      short: "照片回忆",
      badge: "照片回忆",
      kicker: "补丁 03 · 正在修复",
      title: "把我们的照片，<br>装进系统里。",
      lead: "新版本新增了「照片回忆放映机」。打开放映机翻翻照片，记录这和小鱼的难忘时光，准备好后随时进入下一个补丁。",
      speech: "内存已经腾好了，专放我们的回忆。",
      successSpeech: "照片回忆已经装好啦！",
      status: "正在安装补丁 3 / 6 · 照片回忆",
      successStatus: "补丁 3 已安装 · 照片回忆已归档",
      successMood: "happy",
    },
    {
      kind: "shine",
      short: "笑容亮度优化",
      badge: "笑容亮度 100%",
      kicker: "补丁 04 · 正在优化",
      title: "把今天的快乐，<br>调到最亮。",
      lead: "已检测到：你笑起来的时候，整个桌面都会变亮。请拖动滑杆，把今日快乐指数调到 100%。",
      speech: "调到最亮，也比不上你笑起来。",
      successSpeech: "叮，亮度刚刚好！",
      status: "正在安装补丁 4 / 6 · 笑容亮度优化",
      successStatus: "补丁 4 已安装 · 今天特别好看",
      successMood: "happy",
    },
    {
      kind: "windows",
      short: "今日窗口整理",
      badge: "快乐模式 已置顶",
      kicker: "补丁 05 · 正在清理",
      title: "把占内存的小事，<br>先最小化。",
      lead: "桌面上有三个偷偷占用内存的窗口：必须完美、别人的目光、还没发生的事。把想放下的窗口最小化，留点空间给今天。",
      speech: "今天的内存，只留给开心。",
      successSpeech: "桌面清爽了！今天只负责开心。",
      status: "正在安装补丁 5 / 6 · 今日窗口整理",
      successStatus: "补丁 5 已安装 · 快乐模式已置顶",
      successMood: "happy",
    },
    {
      kind: "wish",
      short: "许愿吹蜡烛",
      badge: "生日愿望 已升空",
      kicker: "补丁 06 · 最后一步",
      title: "最后，把今天的愿望<br>发射到天上去。",
      lead: "先挑一颗最想带走的愿望星，再划过三簇烛光。今晚不用把愿望说得太大声，系统会替它安排一条只通往好运的轨道。",
      speech: "先选一颗愿望星，我替你把发射台点亮。",
      successSpeech: "三簇烛光已签收，愿望正在升空！",
      status: "正在安装补丁 6 / 6 · 许愿吹蜡烛",
      successStatus: "补丁 6 已安装 · 愿望已安全升空",
      successMood: "happy",
    },
  ];

  const patchByKind = (kind) => patches.find((patch) => patch.kind === kind);

  const coupons = [
    {
      id: "hug",
      tag: "抱抱",
      name: "无限续杯券",
      description: "有效期内不限次数，抱到满意为止。",
      code: "NO. 001 · 永久有效",
    },
    {
      id: "dessert",
      tag: "甜品",
      name: "无条件甜品券",
      description: "想吃就吃，今天不讨论热量。",
      code: "NO. 002 · 随时兑换",
    },
    {
      id: "boss",
      tag: "任性",
      name: "今日你说了算券",
      description: "合法任性一次，管理员无条件配合。",
      code: "NO. 003 · 仅限本人",
    },
    {
      id: "date",
      tag: "约会",
      name: "说走就走约会券",
      description: "时间地点由你指定，负责人准时出现。",
      code: "NO. 004 · 永不过期",
    },
    {
      id: "chores",
      tag: "偷懒",
      name: "家务全包券",
      description: "今天你只管躺着，剩下的都交给我。",
      code: "NO. 005 · 即抽即用",
    },
    {
      id: "favor",
      tag: "偏爱",
      name: "越哄越喜欢券",
      description: "不开心可以直接兑换，不退不换，只续杯。",
      code: "NO. 006 · 永久有效",
    },
  ];

  const memoryCopy = [
    ["把这一刻收好", "有些瞬间不需要特别安排，只要你在旁边，就值得被记住。"],
    ["镜头里的日常", "后来最喜欢翻看的，往往就是这些没有被提前计划的画面。"],
    ["认真记下的你", "我负责按下快门，你负责在画面里发光。"],
    ["和你一起的时间", "时间没有慢下来，只是和你在一起的时候，我舍不得快进。"],
    ["普通的一天", "因为身边是你，普通的一天也有了被收藏的理由。"],
    ["轻松出镜", "不用刻意营业，随便一站，赢过所有风景"],
    ["雪山认证", "背景固然好看，比耶的你才是照片c位"],
    ["同框的瞬间", "雪山和阳光都很好，但我偏爱镜头里，我们挨在一起的样子。"],
    ["小时候的你", "考古成功，原来小时候就把你紧紧抱在怀里"],
    ["双向存档", "普通的数字，因为我们，变得格外有意义。"],
    ["峨眉暮色同行", "山里夜色安静，有你同行就很安心"],
    ["限定笑容", "肆无忌惮的笑容，湖边风景都成了配角。"],
    ["赴一场海风", "风掠过水面，我在身后，收藏这一刻温柔的你。"],
    ["想再看一次", "有些画面看一眼就会笑，这张大概就是。"],
    ["树影栖光", "树枝滤下温柔阳光，恰好落在你的眉眼。"],
    ["夜光摇曳", "霓虹揉碎夜色，留住这帧灵动的身影。"],
    ["来日可期", "故事还会继续，照片也会，我们慢慢把后面的空白填满。"],
  ];

  const memories = memoryCopy.map(([title, text], index) => {
    const sequence = String(index + 1).padStart(2, "0");
    return {
      src: `./assets/memories/${sequence}.jpg`,
      thumb: `./assets/memories/thumbs/${sequence}.jpg`,
      alt: `被珍藏的照片回忆 ${sequence}`,
      date: `回忆 ${sequence}`,
      title,
      text,
    };
  });

  const state = {
    phase: "loading",
    currentPatch: 0,
    patchProgress: 0,
    likeCount: 0,
    shineValue: 35,
    couponCount: 0,
    drawnCoupons: [],
    couponDeck: [],
    resumeProgress: null,
    memoryIndex: 0,
    memoryMode: "finale",
    wishChoice: "",
    soundEnabled: false,
  };

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

  const els = {
    app: document.getElementById("app"),
    stageHost: document.getElementById("stageHost"),
    soundToggle: document.getElementById("soundToggle"),
    soundLabel: document.getElementById("soundLabel"),
    systemClock: document.getElementById("systemClock"),
    curtain: document.getElementById("rebootCurtain"),
    curtainLabel: document.getElementById("rebootLabel"),
    confetti: document.getElementById("confettiLayer"),
    dialog: document.getElementById("letterDialog"),
    replayDialog: document.getElementById("replayDialog"),
    confirmReplay: document.getElementById("confirmReplay"),
    patchLogDialog: document.getElementById("patchLogDialog"),
    memoryDialog: document.getElementById("memoryDialog"),
  };

  let stageSwapTimer = 0;
  let speechTimer = 0;
  let confettiTimer = 0;
  let clockTimer = 0;
  let rebootTimer = 0;
  let letterCloseTimer = 0;
  let memoryCloseTimer = 0;

  const eyeState = {
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    raf: 0,
  };

  const prefersReduced = () => motionQuery.matches;

  const MUSIC_PATTERN = [
    [392.0, 0.75],
    [392.0, 0.25],
    [440.0, 1],
    [392.0, 1],
    [523.25, 1],
    [493.88, 2],
    [392.0, 0.75],
    [392.0, 0.25],
    [440.0, 1],
    [392.0, 1],
    [587.33, 1],
    [523.25, 2],
    [392.0, 0.75],
    [392.0, 0.25],
    [783.99, 1],
    [659.25, 1],
    [523.25, 1],
    [493.88, 1],
    [440.0, 2],
    [698.46, 0.75],
    [698.46, 0.25],
    [659.25, 1],
    [523.25, 1],
    [587.33, 1],
    [523.25, 2],
    [0, 1.25],
  ];

  const Sound = {
    enabled: false,
    context: null,
    musicGain: null,
    musicTimer: 0,
    musicNextTime: 0,
    musicStep: 0,
    musicRunning: false,

    ensureContext() {
      if (!this.context) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return null;
        this.context = new AudioContextClass();
      }
      if (this.context.state === "suspended") {
        this.context.resume().catch(() => {});
      }
      return this.context;
    },

    tone(frequency, duration, type = "sine", delay = 0, volume = 0.03) {
      if (!this.enabled) return;
      const context = this.ensureContext();
      if (!context) return;
      const start = context.currentTime + delay;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.035);
    },

    scheduleMusicVoice(frequency, start, duration, type, volume) {
      if (!this.musicGain) return;
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      gain.connect(this.musicGain);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.04);
    },

    scheduleMusicNote(frequency, start, beatLength) {
      if (!this.musicGain) return;
      const ring = Math.min(1.05, Math.max(0.38, beatLength * 0.92));
      this.scheduleMusicVoice(frequency, start, ring, "sine", 0.072);
      this.scheduleMusicVoice(frequency * 2, start, ring * 0.62, "sine", 0.019);
      this.scheduleMusicVoice(frequency / 2, start, ring * 0.8, "triangle", 0.02);
    },

    scheduleMusic() {
      if (!this.enabled || !this.musicRunning || !this.context || !this.musicGain) return;
      const beat = 0.52;
      const lookahead = 0.34;
      if (this.musicNextTime < this.context.currentTime - 0.6) {
        this.musicNextTime = this.context.currentTime + 0.08;
      }
      while (this.musicNextTime < this.context.currentTime + lookahead) {
        const [frequency, beats] = MUSIC_PATTERN[this.musicStep % MUSIC_PATTERN.length];
        const duration = beats * beat;
        if (frequency > 0) this.scheduleMusicNote(frequency, this.musicNextTime, duration);
        this.musicNextTime += duration;
        this.musicStep += 1;
      }
    },

    startMusic() {
      if (!this.enabled || this.musicRunning) return;
      const context = this.ensureContext();
      if (!context) return;
      this.musicRunning = true;
      this.musicStep = 0;
      this.musicNextTime = context.currentTime + 0.1;
      this.musicGain = context.createGain();
      this.musicGain.gain.setValueAtTime(0.0001, context.currentTime);
      this.musicGain.gain.exponentialRampToValueAtTime(0.96, context.currentTime + 0.7);
      this.musicGain.connect(context.destination);
      this.scheduleMusic();
      this.musicTimer = window.setInterval(() => this.scheduleMusic(), 100);
    },

    stopMusic() {
      this.musicRunning = false;
      window.clearInterval(this.musicTimer);
      this.musicTimer = 0;
      const context = this.context;
      const gain = this.musicGain;
      this.musicGain = null;
      if (!context || !gain) return;
      const now = context.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      window.setTimeout(() => {
        try {
          gain.disconnect();
        } catch {
          // The master gain may already be disconnected during a quick toggle.
        }
      }, 220);
    },

    pop() {
      this.tone(540, 0.085, "sine", 0, 0.032);
      this.tone(760, 0.075, "sine", 0.045, 0.02);
    },

    success() {
      [523.25, 659.25, 783.99].forEach((frequency, index) => {
        this.tone(frequency, 0.16, "sine", index * 0.065, 0.028);
      });
    },

    wishPuff(index = 0) {
      this.tone(349.23 + index * 71.8, 0.12, "sine", 0, 0.022);
    },

    finale() {
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
        this.tone(frequency, 0.25, "sine", index * 0.09, 0.03);
      });
    },
  };

  const icons = {
    power: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 3 V11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M7.2 6.4 A8 8 0 1 0 16.8 6.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
      </svg>`,
    heart: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 20.4 C6.4 16.6 3.8 13.7 3.8 9.9 A4.6 4.6 0 0 1 12 7.2 A4.6 4.6 0 0 1 20.2 9.9 C20.2 13.7 17.6 16.6 12 20.4Z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>
      </svg>`,
    heartSmall: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 20.4 C6.4 16.6 3.8 13.7 3.8 9.9 A4.6 4.6 0 0 1 12 7.2 A4.6 4.6 0 0 1 20.2 9.9 C20.2 13.7 17.6 16.6 12 20.4Z"/>
      </svg>`,
    restart: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M19.3 9 A8 8 0 1 0 20 14.6" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M19.6 4.7 L19.4 9.4 L14.8 8.7" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
    lock: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M8 10 V7.8 A4 4 0 0 1 16 7.8 V10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        <g class="lock-body">
          <rect x="5" y="10" width="14" height="10.2" rx="3" fill="currentColor"/>
          <circle cx="12" cy="14.5" r="1.3" fill="var(--color-paper)"/>
          <path d="M12 15.2 V17.4" stroke="var(--color-paper)" stroke-width="1.8" stroke-linecap="round"/>
        </g>
      </svg>`,
    wish: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 21 C7.3 17.6 5 14.6 5 11.4 A7 7 0 0 1 12 6.8 A7 7 0 0 1 19 11.4 C19 14.6 16.7 17.6 12 21Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
        <path d="M12 2.8 C14.5 5.8 14.5 7.9 12 9.6 C9.5 7.9 9.5 5.8 12 2.8Z" fill="currentColor"/>
      </svg>`,
    ticket: `
      <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <path d="M7 13 H41 V20 A4 4 0 0 0 41 28 V35 H7 V28 A4 4 0 0 0 7 20Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
        <path d="M19 15 V33" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="3 4" stroke-linecap="round"/>
        <path d="M26 20 H34 M26 26 H34" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
      </svg>`,
    lockLetter: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 20.2 C6.6 16.5 4 13.8 4 10.1 A4.4 4.4 0 0 1 12 7.4 A4.4 4.4 0 0 1 20 10.1 C20 13.8 17.4 16.5 12 20.2Z" fill="currentColor"/>
      </svg>`,
    camera: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M4 8.5 H7.2 L8.8 5.7 H15.2 L16.8 8.5 H20 A1.6 1.6 0 0 1 21.6 10.1 V18 A1.6 1.6 0 0 1 20 19.6 H4 A1.6 1.6 0 0 1 2.4 18 V10.1 A1.6 1.6 0 0 1 4 8.5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="12" cy="13.8" r="3.4" fill="none" stroke="currentColor" stroke-width="2"/>
      </svg>`,
  };

  function mascotSvg(mood = "idle") {
    return `
      <svg class="mascot-svg" data-mood="${mood}" viewBox="0 0 320 334" aria-hidden="true" focusable="false">
        <circle class="mascot-aura" cx="160" cy="177" r="132" fill="#ffd45a"/>
        <ellipse cx="160" cy="308" rx="92" ry="12" fill="#282342" opacity="0.13"/>

        <path d="M226 241 C251 236 272 218 281 194 C289 219 280 247 260 262 C249 270 236 274 222 271 Z" fill="#62c4dc" stroke="#282342" stroke-width="6" stroke-linejoin="round"/>
        <path class="mascot-arm arm-left" d="M97 188 C72 176 48 186 40 215 C59 222 82 216 100 203 Z" fill="#6fc9df" stroke="#282342" stroke-width="6" stroke-linejoin="round"/>
        <path class="mascot-arm arm-right" d="M223 188 C248 176 272 186 280 215 C261 222 238 216 220 203 Z" fill="#6fc9df" stroke="#282342" stroke-width="6" stroke-linejoin="round"/>

        <g class="mascot-spout">
          <path d="M160 41 C163 51 168 54 168 62 C168 69 164 73 160 73 C156 73 152 69 152 62 C152 54 157 51 160 41Z" fill="#8ed8e8" stroke="#282342" stroke-width="5"/>
          <path d="M131 56 C133 64 138 67 138 73 C138 79 135 82 131 82 C127 82 124 79 124 73 C124 67 129 64 131 56Z" fill="#8ed8e8" stroke="#282342" stroke-width="5"/>
          <path d="M189 56 C191 64 196 67 196 73 C196 79 193 82 189 82 C185 82 182 79 182 73 C182 67 187 64 189 56Z" fill="#8ed8e8" stroke="#282342" stroke-width="5"/>
        </g>

        <path d="M160 74 C118 74 92 105 86 152 C79 210 100 263 148 278 C183 288 219 278 238 247 C251 225 249 184 241 151 C232 105 203 74 160 74Z" fill="#8ed8e8" stroke="#282342" stroke-width="7"/>
        <path d="M109 122 C117 104 131 94 147 89" fill="none" stroke="#d8f5fa" stroke-width="8" stroke-linecap="round"/>
        <circle cx="213" cy="113" r="8" fill="#d8f5fa"/>

        <rect x="89" y="130" width="142" height="110" rx="55" fill="#fffdf7" stroke="#282342" stroke-width="7"/>

        <g class="mascot-eyes">
          <g class="eyes-open">
            <ellipse cx="130" cy="170" rx="9.5" ry="13.5" fill="#282342"/>
            <ellipse cx="190" cy="170" rx="9.5" ry="13.5" fill="#282342"/>
            <circle cx="133" cy="165" r="3.2" fill="#fffdf7"/>
            <circle cx="193" cy="165" r="3.2" fill="#fffdf7"/>
          </g>
          <g class="eyes-happy">
            <path d="M117 171 Q130 156 143 171" fill="none" stroke="#282342" stroke-width="6" stroke-linecap="round"/>
            <path d="M177 171 Q190 156 203 171" fill="none" stroke="#282342" stroke-width="6" stroke-linecap="round"/>
          </g>
        </g>

        <circle cx="112" cy="196" r="9" fill="#ff9db0"/>
        <circle cx="208" cy="196" r="9" fill="#ff9db0"/>

        <path class="mouth-smile" d="M145 207 Q160 220 175 207" fill="none" stroke="#282342" stroke-width="6" stroke-linecap="round"/>
        <ellipse class="mouth-oh" cx="160" cy="209" rx="7" ry="9" fill="none" stroke="#282342" stroke-width="5"/>
        <path class="mouth-big" d="M140 203 Q160 230 180 203" fill="none" stroke="#282342" stroke-width="6" stroke-linecap="round"/>

        <path d="M160 272 C151 266 146 261 146 255 A6.8 6.8 0 0 1 160 251.8 A6.8 6.8 0 0 1 174 255 C174 261 169 266 160 272Z" fill="#fffdf7" stroke="#282342" stroke-width="4.5" stroke-linejoin="round"/>

        <path class="mascot-crown" d="M112 85 L122 44 L143 65 L160 32 L177 65 L198 44 L208 85Z" fill="#ffd45a" stroke="#282342" stroke-width="6" stroke-linejoin="round"/>
      </svg>`;
  }

  function wishSvg() {
    return `
      <svg class="wish-illustration" viewBox="0 0 280 184" aria-hidden="true" focusable="false">
        <g class="wish-sparkles" fill="none" stroke="#fffdf7" stroke-width="4" stroke-linecap="round">
          <path d="M43 63 V78 M35.5 70.5 H50.5"/>
          <path d="M235 54 V69 M227.5 61.5 H242.5"/>
          <path d="M238 115 L247 106 M227 106 L236 115"/>
          <path d="M42 111 L51 120 M51 111 L42 120"/>
        </g>

        <g class="wish-flight" fill="#ffd45a" stroke="#fffdf7" stroke-width="3" stroke-linejoin="round">
          <path class="wish-star wish-star--one" d="M120 48 L123 54 L129.5 54.8 L124.8 59.4 L126 66 L120 62.7 L114 66 L115.2 59.4 L110.5 54.8 L117 54Z"/>
          <path class="wish-star wish-star--two" d="M140 29 L143.4 36 L151 37 L145.4 42.4 L146.8 50 L140 46.2 L133.2 50 L134.6 42.4 L129 37 L136.6 36Z"/>
          <path class="wish-star wish-star--three" d="M160 48 L163 54 L169.5 54.8 L164.8 59.4 L166 66 L160 62.7 L154 66 L155.2 59.4 L150.5 54.8 L157 54Z"/>
        </g>

        <ellipse cx="140" cy="166" rx="104" ry="10" fill="#282342" opacity="0.12"/>
        <rect x="34" y="144" width="212" height="20" rx="10" fill="#fffdf7" stroke="#282342" stroke-width="6"/>
        <rect x="56" y="113" width="168" height="35" rx="12" fill="#f6bfd0" stroke="#282342" stroke-width="6"/>
        <circle cx="80" cy="131" r="4.5" fill="#fffdf7"/>
        <circle cx="108" cy="131" r="4.5" fill="#fffdf7"/>
        <circle cx="136" cy="131" r="4.5" fill="#fffdf7"/>
        <circle cx="164" cy="131" r="4.5" fill="#fffdf7"/>
        <circle cx="192" cy="131" r="4.5" fill="#fffdf7"/>
        <rect x="73" y="86" width="134" height="32" rx="12" fill="#fff8e9" stroke="#282342" stroke-width="6"/>
        <path d="M77 99 Q88 112 99 99 T121 99 T143 99 T165 99 T187 99 T203 99" fill="none" stroke="#f06955" stroke-width="7" stroke-linecap="round"/>

        <g class="wish-candles">
          <g class="wish-candle" data-candle="0">
            <rect x="81" y="54" width="10" height="34" rx="5" fill="#ffd45a" stroke="#282342" stroke-width="4"/>
            <path d="M86 59 V83" fill="none" stroke="#f06955" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M86 54 V47" fill="none" stroke="#282342" stroke-width="3.5" stroke-linecap="round"/>
            <g class="wish-flame">
              <path d="M86 47 C98 37 95 28 86 17 C77 27 74 37 86 47Z" fill="#f06955" stroke="#fffdf7" stroke-width="4" stroke-linejoin="round"/>
              <path d="M86 41 C91 36 90 31 86 25 C82 31 81 36 86 41Z" fill="#ffd45a"/>
            </g>
            <g class="wish-smoke" fill="none" stroke="#fffdf7" stroke-width="3.5" stroke-linecap="round">
              <path d="M86 43 C78 36 94 31 86 23 C81 18 89 14 85 9"/>
            </g>
          </g>

          <g class="wish-candle" data-candle="1">
            <rect x="135" y="54" width="10" height="34" rx="5" fill="#f6bfd0" stroke="#282342" stroke-width="4"/>
            <path d="M140 59 V83" fill="none" stroke="#fffdf7" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M140 54 V47" fill="none" stroke="#282342" stroke-width="3.5" stroke-linecap="round"/>
            <g class="wish-flame">
              <path d="M140 47 C152 37 149 28 140 17 C131 27 128 37 140 47Z" fill="#ffd45a" stroke="#fffdf7" stroke-width="4" stroke-linejoin="round"/>
              <path d="M140 41 C145 36 144 31 140 25 C136 31 135 36 140 41Z" fill="#f06955"/>
            </g>
            <g class="wish-smoke" fill="none" stroke="#fffdf7" stroke-width="3.5" stroke-linecap="round">
              <path d="M140 43 C132 36 148 31 140 23 C135 18 143 14 139 9"/>
            </g>
          </g>

          <g class="wish-candle" data-candle="2">
            <rect x="189" y="54" width="10" height="34" rx="5" fill="#96d9c2" stroke="#282342" stroke-width="4"/>
            <path d="M194 59 V83" fill="none" stroke="#214fc6" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M194 54 V47" fill="none" stroke="#282342" stroke-width="3.5" stroke-linecap="round"/>
            <g class="wish-flame">
              <path d="M194 47 C206 37 203 28 194 17 C185 27 182 37 194 47Z" fill="#f06955" stroke="#fffdf7" stroke-width="4" stroke-linejoin="round"/>
              <path d="M194 41 C199 36 198 31 194 25 C190 31 189 36 194 41Z" fill="#fffdf7"/>
            </g>
            <g class="wish-smoke" fill="none" stroke="#fffdf7" stroke-width="3.5" stroke-linecap="round">
              <path d="M194 43 C186 36 202 31 194 23 C189 18 197 14 193 9"/>
            </g>
          </g>
        </g>
      </svg>`;
  }

  function updateShellMarkup() {
    const patchItems = patches
      .map(
        (patch, index) => `
          <li class="patch-item" data-patch="${index}" data-state="pending">
            <span class="patch-marker" aria-hidden="true">${index + 1}</span>
            <span class="patch-text">${patch.short}</span>
          </li>`,
      )
      .join("");
    return `
      <section class="window update-window" aria-labelledby="windowTitle">
        <header class="window-bar">
          <span class="window-dots" aria-hidden="true">
            <span class="window-dot"></span>
            <span class="window-dot"></span>
            <span class="window-dot"></span>
          </span>
          <div class="window-title" id="windowTitle">人生系统更新</div>
          <span class="window-meta">build ${CONFIG.version} · birthday</span>
        </header>

        <div class="window-body update-layout">
          <aside class="patch-rail" aria-label="更新队列">
            <div class="rail-head">
              <span>补丁队列</span>
              <span class="rail-counter" id="railCounter">0 / ${patches.length}</span>
            </div>
            <div
              class="progress-track"
              id="updateProgress"
              role="progressbar"
              aria-label="更新进度"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow="0"
              aria-valuetext="0%"
            >
              <div class="progress-fill" id="progressFill"></div>
            </div>
            <ol class="patch-list" id="patchList">${patchItems}</ol>
            <p class="rail-note">
              <strong>小提示：</strong>这些更新不会占用内存，只会多占一点你的偏爱。
            </p>
          </aside>

          <div class="main-stage">
            <aside class="companion" aria-label="系统助手${CONFIG.assistantName}">
              <div class="speech-bubble" id="speechBubble">先检查一下，你的生日更新已经准备好了。</div>
              <div class="mascot-frame">${mascotSvg("idle")}</div>
              <span class="mascot-nameplate">${CONFIG.assistantName} · 常驻系统助手</span>
            </aside>
            <div class="stage-copy" id="stageCopy"></div>
          </div>
        </div>

        <footer class="window-footer">
          <div class="statusline">
            <span class="status-dot" aria-hidden="true"></span>
            <span class="status-text" id="sysStatus" role="status" aria-live="polite">系统正常 · 等待安装</span>
          </div>
          <span class="footer-note">有一份偏爱，永久有效</span>
        </footer>
      </section>`;
  }

  function introMarkup(resume = null) {
    if (resume) {
      const completedCount = Number(resume.completedCount) || 0;
      const allComplete =
        resume.phase === "patchComplete" &&
        (Number(resume.currentPatch) >= patches.length - 1 || completedCount >= patches.length);
      const nextIndex =
        resume.phase === "patchComplete"
          ? Math.min(patches.length - 1, Number(resume.currentPatch) + 1)
          : Math.max(0, Number(resume.currentPatch) || 0);
      const nextPatch = patches[nextIndex];
      const resumeLead = allComplete
        ? `上次已经装好 ${patches.length} / ${patches.length} 个补丁，现在只差重启。进度还好好保存在这台设备上，不用重新开始。`
        : `上次已经装好 ${completedCount} / ${patches.length} 个补丁，接下来是「${nextPatch.short}」。进度还好好保存在这台设备上，不用重新开始。`;
      return `
        <p class="stage-kicker">发现上次的更新进度</p>
        <h1 class="stage-title" id="stageHeading">${CONFIG.herName}，<br>接着上次继续？</h1>
        <p class="stage-lead">
          ${resumeLead}
        </p>
        <div class="stage-action">
          <button id="resumeUpdate" class="btn btn--primary btn--large" type="button">
            ${icons.power}
            <span>继续上次更新</span>
          </button>
          <button id="restartFromScratch" class="btn btn--quiet" type="button">从头开始</button>
          <p class="microcopy">从头开始会清空已经安装的进度，再走一遍全部 ${patches.length} 个补丁。</p>
        </div>`;
    }

    return `
      <p class="stage-kicker">可用更新</p>
      <h1 class="stage-title" id="stageHeading">${CONFIG.herName}，<br>今天该被偏爱。</h1>
      <p class="stage-lead">
        人生系统发现了一个重要日子：你的生日。新版本已经打包好，里面有 ${patches.length} 个小补丁，需要你亲手签收。
      </p>
      <div class="stage-action">
        <button id="startUpdate" class="btn btn--primary btn--large" type="button">
          ${icons.power}
          <span>立即更新</span>
        </button>
        <p class="microcopy">预计用时：一小会儿。剩下的时间，都用来陪你。</p>
      </div>`;
  }

  function hugMarkup() {
    const patch = patchByKind("hug");
    return `
      <p class="stage-kicker">${patch.kicker}</p>
      <h1 class="stage-title" id="stageHeading">${patch.title}</h1>
      <p class="stage-lead">${patch.lead}</p>
      <div class="stage-action">
        <div class="hug-control">
          <button id="hugButton" class="hold-button" type="button">
            <span class="hold-fill" aria-hidden="true"></span>
            <span class="hold-label" id="hugLabel">${icons.heartSmall}<span>按住，给我一个抱抱</span></span>
          </button>
          <p class="field-hint">按住约 1 秒。松开也没关系，可以重新抱。</p>
        </div>
      </div>`;
  }

  function memoryMarkup() {
    const patch = patchByKind("memory");
    return `
      <p class="stage-kicker">${patch.kicker}</p>
      <h1 class="stage-title" id="stageHeading">${patch.title}</h1>
      <p class="stage-lead">${patch.lead}</p>
      <div class="stage-action">
        <div class="memory-install">
          <div class="memory-install-summary">
            <span class="memory-install-icon" aria-hidden="true">${icons.camera}</span>
            <span class="memory-install-copy">
              <strong>照片回忆放映机</strong>
              <small>${memories.length} 张回忆已就绪，支持横图与竖图</small>
            </span>
          </div>
          <button id="openPatchMemories" class="btn btn--primary" type="button">
            ${icons.camera}
            <span>查看照片放映机</span>
          </button>
          <p class="field-hint">不用全部看完，随时可以进入下一个补丁。</p>
        </div>
      </div>`;
  }

  function likeMarkup() {
    const patch = patchByKind("like");
    const hearts = [0, 1, 2]
      .map(() => `<span class="heart-token">${icons.heartSmall}</span>`)
      .join("");
    return `
      <p class="stage-kicker">${patch.kicker}</p>
      <h1 class="stage-title" id="stageHeading">${patch.title}</h1>
      <p class="stage-lead">${patch.lead}</p>
      <div class="stage-action">
        <div class="like-control">
          <div class="heart-row" id="heartRow" aria-hidden="true">${hearts}</div>
          <div class="like-button-wrap">
            <button id="likeButton" class="btn btn--primary like-button" type="button">
              ${icons.heart}
              <span id="likeButtonLabel">多喜欢你一点</span>
            </button>
            <div class="floating-words" id="floatingWords" aria-hidden="true"></div>
          </div>
          <p class="field-hint">
            <span class="like-count" id="likeCount" aria-live="polite">0 / 3</span>
            · 点击三下，把今天的喜欢值装满。
          </p>
        </div>
      </div>`;
  }

  function shineMarkup() {
    const patch = patchByKind("shine");
    return `
      <p class="stage-kicker">${patch.kicker}</p>
      <h1 class="stage-title" id="stageHeading">${patch.title}</h1>
      <p class="stage-lead">${patch.lead}</p>
      <div class="stage-action">
        <div class="shine-control" id="shineControl">
          <div class="shine-meter-row">
            <label class="shine-label" for="shineRange">今日快乐指数</label>
            <output class="range-value" id="shineValue" for="shineRange">35%</output>
          </div>
          <div class="range-wrap">
            <div class="range-rail" aria-hidden="true">
              <div class="range-fill" id="shineFill"></div>
            </div>
            <input
              class="range-input"
              id="shineRange"
              type="range"
              min="10"
              max="100"
              step="5"
              value="35"
              aria-describedby="shineHint"
            />
          </div>
          <p class="field-hint" id="shineHint">拖动圆点，或者用方向键慢慢调。目标：100%。</p>
        </div>
      </div>`;
  }

  function tidyMarkup() {
    const patch = patchByKind("windows");
    return `
      <p class="stage-kicker">${patch.kicker}</p>
      <h1 class="stage-title" id="stageHeading">${patch.title}</h1>
      <p class="stage-lead">${patch.lead}</p>
      <div class="stage-action">
        <div class="tidy-control" id="tidyControl">
          <div class="tidy-desk" id="tidyDesk">
            <article class="tidy-window tidy-window--happy" id="tidyHappyWindow" aria-label="今天只负责开心">
              <header class="tidy-window-head">
                <span class="tidy-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="tidy-window-name">今天只负责开心.os</span>
              </header>
              <div class="tidy-window-body">
                <strong>快乐模式，正在置顶。</strong>
                <p>快乐的小鱼已经加载完成</p>
              </div>
            </article>

            <article class="tidy-window tidy-window--perfection" data-tidy-window="0">
              <header class="tidy-window-head">
                <span class="tidy-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="tidy-window-name">必须完美.exe</span>
                <button class="tidy-close" type="button" data-tidy-close="0" aria-label="最小化「必须完美」窗口">最小化</button>
              </header>
              <div class="tidy-window-body">
                <strong>一点小瑕疵，就会被看见吗？</strong>
                <p>今天允许刚刚好。</p>
              </div>
            </article>

            <article class="tidy-window tidy-window--gaze" data-tidy-window="1">
              <header class="tidy-window-head">
                <span class="tidy-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="tidy-window-name">别人怎么看.txt</span>
                <button class="tidy-close" type="button" data-tidy-close="1" aria-label="最小化「别人怎么看」窗口">最小化</button>
              </header>
              <div class="tidy-window-body">
                <strong>他们其实没有你想的那么忙。</strong>
                <p>今天只照顾自己的感受。</p>
              </div>
            </article>

            <article class="tidy-window tidy-window--later" data-tidy-window="2">
              <header class="tidy-window-head">
                <span class="tidy-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="tidy-window-name">明天再说也行.app</span>
                <button class="tidy-close" type="button" data-tidy-close="2" aria-label="最小化「明天再说也行」窗口">最小化</button>
              </header>
              <div class="tidy-window-body">
                <strong>还没发生的事，不必提前缴费。</strong>
                <p>明天的问题，明天再处理。</p>
              </div>
            </article>

            <div class="tidy-taskbar" aria-hidden="true">
              <span class="tidy-dock-item" data-dock="0"></span>
              <span class="tidy-dock-item" data-dock="1"></span>
              <span class="tidy-dock-item" data-dock="2"></span>
              <span class="tidy-memory">
                <span id="tidyMemoryLabel">内存被占了 72%</span>
                <span class="tidy-memory-bar"><b id="tidyMemoryFill"></b></span>
              </span>
            </div>
          </div>
          <p class="field-hint" id="tidyHint" aria-live="polite">把想放下的窗口最小化，留点空间给今天。</p>
        </div>
      </div>`;
  }

  function wishMarkup() {
    const patch = patchByKind("wish");
    return `
      <p class="stage-kicker">${patch.kicker}</p>
      <h1 class="stage-title" id="stageHeading">${patch.title}</h1>
      <p class="stage-lead">${patch.lead}</p>
      <div class="stage-action">
        <div class="wish-control" id="wishControl">
          <div class="wish-scene" id="wishScene" data-step="pick">
            <span class="wish-orbit wish-orbit--one" aria-hidden="true"></span>
            <span class="wish-orbit wish-orbit--two" aria-hidden="true"></span>
            <div class="wish-topbar">
              <span class="wish-console-label">愿望发射台</span>
              <span class="wish-ribbon" id="wishRibbon" aria-hidden="true">等待愿望星</span>
            </div>
            <fieldset class="wish-options" id="wishOptions">
              <legend class="sr-only">选择今天的愿望星</legend>
              <label class="wish-option">
                <input type="radio" name="wishChoice" value="好运常伴" />
                <span class="wish-option-face wish-option-face--coral">好运常伴</span>
              </label>
              <label class="wish-option">
                <input type="radio" name="wishChoice" value="万事顺遂" />
                <span class="wish-option-face wish-option-face--sun">万事顺遂</span>
              </label>
              <label class="wish-option">
                <input type="radio" name="wishChoice" value="天天开心" />
                <span class="wish-option-face wish-option-face--mint">天天开心</span>
              </label>
            </fieldset>
            <span class="wish-glow" aria-hidden="true"></span>
            ${wishSvg()}
            <span class="wish-payload" id="wishPayload" aria-hidden="true"><span></span></span>
            <div class="wish-receipt" id="wishReceipt" aria-live="polite" hidden>
              <span class="wish-receipt-label">愿望回执 · 已寄往新一岁</span>
              <strong id="wishReceiptTitle"></strong>
              <p>三簇烛光已替你签收</p>
            </div>
            <span class="wish-wind" id="wishWind" aria-hidden="true"><i></i><i></i><i></i></span>
          </div>
          <div class="wish-actions">
            <button id="wishButton" class="btn wish-button" type="button" disabled>
              ${icons.wish}
              <span id="wishButtonLabel">先选一颗愿望星</span>
            </button>
            <p class="field-hint" id="wishHint" aria-live="polite">第一步：选一颗今天的愿望星。</p>
          </div>
        </div>
      </div>`;
  }

  function readyMarkup() {
    return `
      <p class="stage-kicker">更新完成 · 100%</p>
      <h1 class="stage-title" id="stageHeading">所有补丁，<br>都装好了。</h1>
      <p class="stage-lead">
        新的生日版本已经就绪。现在只差最后一步：重启一次，让「被爱包围」正式生效。
      </p>
      <div class="stage-action">
        <div class="ready-control">
          <p class="ready-badge">${patches.length} 个补丁已安全安装</p>
          <button id="restartButton" class="btn btn--primary btn--large" type="button">
            ${icons.restart}
            <span>重启，进入生日</span>
          </button>
          <p class="microcopy">别担心，进度已经保存，不会丢失今天的偏爱。</p>
        </div>
      </div>`;
  }

  function finaleMarkup() {
    const chips = patches
      .map((patch, index) => {
        if (patch.kind === "memory") {
          return `
            <button
              id="openMemories"
              class="installed-chip memory-chip"
              type="button"
              aria-label="打开照片回忆，共 ${memories.length} 张"
            >
              ${icons.camera}
              <span>${patch.badge}</span>
              <span class="memory-chip-count">${memories.length} 张</span>
            </button>`;
        }
        return `<button class="installed-chip" type="button" data-revisit="${index}" aria-label="查看${patch.short}安装日志">${patch.badge}</button>`;
      })
      .join("");

    return `
      <section class="window finale-window" aria-labelledby="finaleTitle">
        <header class="window-bar">
          <span class="window-dots" aria-hidden="true">
            <span class="window-dot"></span>
            <span class="window-dot"></span>
            <span class="window-dot"></span>
          </span>
          <div class="window-title">${CONFIG.systemName} · 更新完成</div>
          <span class="window-meta">all patches installed</span>
        </header>

        <div class="finale-body">
          <section class="finale-hero">
            <div class="finale-copy">
              <p class="stage-kicker">更新完成 · 100%</p>
              <h1 class="finale-title" id="finaleTitle" tabindex="-1">生日快乐，${CONFIG.herName}。</h1>
              <p class="finale-lead">
                人生系统已升级至「被爱包围」版。本次更新永久有效，不支持卸载，也不需要续费。
              </p>
              <div class="installed-chips" aria-label="已安装的功能与照片回忆">${chips}</div>
            </div>
            <div class="finale-mascot">
              <div class="party-bubble">叮！生日模式已开启</div>
              <div class="mascot-frame">${mascotSvg("party")}</div>
            </div>
          </section>

          <div class="finale-grid">
            <section class="finale-panel coupon-panel" aria-labelledby="couponTitle">
              <h2 class="panel-heading" id="couponTitle">今日特权抽奖机</h2>
              <p class="panel-copy">每次抽一张，张张有效。用完可以继续来找管理员兑现。</p>
              <div class="coupon-machine" id="couponMachine" aria-live="polite" aria-atomic="true">
                <div class="coupon-empty">
                  ${icons.ticket}
                  <span>机器已就绪，抽一张只属于今天的特权。</span>
                </div>
              </div>
              <div class="coupon-footer">
                <button
                  id="drawCoupon"
                  class="btn btn--primary"
                  type="button"
                  aria-label="抽一张今日特权"
                >
                  ${icons.ticket}
                  <span id="drawCouponLabel">抽一张今日特权</span>
                </button>
                <p class="coupon-count" id="couponCount">还没有抽取 · 每次一张</p>
              </div>
            </section>

            <section class="finale-panel letter-panel" aria-labelledby="letterPanelTitle">
              <h2 class="panel-heading" id="letterPanelTitle">一封没写进日志的信</h2>
              <p class="panel-copy">系统更新负责把今天变得开心，这封信负责把真心话交给你。</p>
              <div class="letter-preview">
                <p class="letter-preview-text">“喜欢你，是我所有版本里最确定的一段代码。”</p>
                <span class="envelope-seal" aria-hidden="true">${icons.lockLetter}</span>
              </div>
              <button id="openLetter" class="btn" type="button">
                ${icons.heart}
                <span>拆开这封信</span>
              </button>
            </section>
          </div>

          <footer class="finale-footer">
            <p class="finale-note">
              ${CONFIG.fromName} 为你签发 · 本更新长期有效，最终解释权归偏爱所有。
            </p>
            <button id="replayExperience" class="replay-button" type="button">再体验一次更新</button>
          </footer>
        </div>
      </section>`;
  }

  function clearTimers() {
    window.clearTimeout(stageSwapTimer);
    window.clearTimeout(speechTimer);
    window.clearTimeout(confettiTimer);
    window.clearTimeout(rebootTimer);
    window.clearTimeout(letterCloseTimer);
    window.clearTimeout(memoryCloseTimer);
  }

  function mountUpdateShell() {
    window.clearTimeout(stageSwapTimer);
    window.clearTimeout(speechTimer);
    els.stageHost.innerHTML = updateShellMarkup();
    els.app.dataset.phase = "updating";
    eyeState.x = 0;
    eyeState.y = 0;
    eyeState.targetX = 0;
    eyeState.targetY = 0;
  }

  function setSpeech(text, { instant = false } = {}) {
    const bubble = document.getElementById("speechBubble");
    if (!bubble || bubble.textContent === text) return;
    window.clearTimeout(speechTimer);

    if (instant || prefersReduced()) {
      bubble.classList.remove("is-swapping");
      bubble.textContent = text;
      return;
    }

    bubble.classList.add("is-swapping");
    speechTimer = window.setTimeout(() => {
      if (!bubble.isConnected) return;
      bubble.textContent = text;
      window.requestAnimationFrame(() => {
        if (bubble.isConnected) bubble.classList.remove("is-swapping");
      });
    }, 110);
  }

  function setMascotMood(mood) {
    const mascot = document.querySelector(".mascot-svg");
    if (mascot) mascot.dataset.mood = mood;
  }

  function setAura(opacity) {
    const aura = document.querySelector(".mascot-aura");
    if (aura) aura.style.opacity = String(opacity);
  }

  function setStatus(text) {
    const status = document.getElementById("sysStatus");
    if (status) status.textContent = text;
  }

  function updateRail() {
    const progressFill = document.getElementById("progressFill");
    const progressBar = document.getElementById("updateProgress");
    const railCounter = document.getElementById("railCounter");
    if (!progressFill || !progressBar || !railCounter) return;

    let completed = 0;
    if (state.phase !== "intro") {
      completed = Math.min(patches.length, Math.floor(state.currentPatch + state.patchProgress));
    } else if (state.resumeProgress) {
      completed = Math.max(0, Math.min(patches.length, Number(state.resumeProgress.completedCount) || 0));
    }

    const progressValue =
      state.phase === "finale" ? 100 : Math.round((completed / patches.length) * 100);
    progressFill.style.transform = `scaleX(${progressValue / 100})`;
    progressBar.setAttribute("aria-valuenow", String(progressValue));
    progressBar.setAttribute("aria-valuetext", `${progressValue}%`);
    railCounter.textContent = `${completed} / ${patches.length}`;

    document.querySelectorAll(".patch-item").forEach((item) => {
      const index = Number(item.dataset.patch);
      const marker = item.querySelector(".patch-marker");
      const isDone = index < completed;
      const isActive =
        state.phase === "updating" &&
        index === state.currentPatch &&
        state.patchProgress < 1 &&
        completed === index;
      const itemState = isDone ? "done" : isActive ? "active" : "pending";
      item.dataset.state = itemState;
      if (marker) marker.textContent = isDone ? "✓" : String(index + 1);
    });
  }

  function focusStageControl(copy, focusSelector) {
    if (!focusSelector) return;
    window.requestAnimationFrame(() => {
      if (copy.isConnected) {
        copy.querySelector(focusSelector)?.focus({ preventScroll: true });
      }
    });
  }

  function swapStage(markup, bind, { instant = false, focusSelector = null } = {}) {
    const copy = document.getElementById("stageCopy");
    if (!copy) return;

    window.clearTimeout(stageSwapTimer);
    const reduce = prefersReduced();
    const hasContent = copy.innerHTML.trim().length > 0;

    if (!hasContent || instant || reduce) {
      copy.innerHTML = markup;
      copy.inert = false;
      delete copy.dataset.leaving;
      bind?.();
      focusStageControl(copy, focusSelector);
      if (!instant && !reduce) {
        copy.dataset.entering = "true";
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            if (copy.isConnected) delete copy.dataset.entering;
          });
        });
      } else {
        delete copy.dataset.entering;
      }
      return;
    }

    copy.inert = true;
    copy.dataset.leaving = "true";
    stageSwapTimer = window.setTimeout(() => {
      if (!copy.isConnected) return;
      copy.innerHTML = markup;
      copy.inert = false;
      delete copy.dataset.leaving;
      bind?.();
      focusStageControl(copy, focusSelector);
      copy.dataset.entering = "true";
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          if (copy.isConnected) delete copy.dataset.entering;
        });
      });
    }, 95);
  }

  function bindIntro(resume = null) {
    if (resume) {
      document.getElementById("resumeUpdate")?.addEventListener("click", () => {
        if (state.phase !== "intro") return;
        Sound.pop();
        resumeUpdateFlow(resume);
      });
      document.getElementById("restartFromScratch")?.addEventListener("click", () => {
        if (state.phase !== "intro") return;
        Sound.pop();
        clearProgress();
        showIntro({ instant: false, focusSelector: "#startUpdate" });
      });
      return;
    }

    document.getElementById("startUpdate")?.addEventListener("click", () => {
      if (state.phase !== "intro") return;
      Sound.pop();
      startPatch(0);
    });
  }

  function bindHug() {
    const button = document.getElementById("hugButton");
    const fill = button?.querySelector(".hold-fill");
    const label = document.getElementById("hugLabel");
    const armLeft = document.querySelector(".mascot-svg .arm-left");
    const armRight = document.querySelector(".mascot-svg .arm-right");
    if (!button || !fill || !label) return;

    const duration = 1000;
    let holding = false;
    let progress = 0;
    let startedAt = 0;
    let rafId = 0;

    const paint = (value) => {
      fill.style.transform = `scaleX(${value})`;
    };

    const paintArms = (value) => {
      if (prefersReduced() || !armLeft || !armRight) return;
      const rotation = 58 * value;
      const translateX = 9 * value;
      const translateY = 8 * value;
      armLeft.style.transform = `rotate(${-rotation}deg) translate(${translateX}px, ${translateY}px)`;
      armRight.style.transform = `rotate(${rotation}deg) translate(${-translateX}px, ${translateY}px)`;
    };

    const resetArms = () => {
      if (armLeft) armLeft.style.transform = "";
      if (armRight) armRight.style.transform = "";
    };

    const animate = (now) => {
      if (!holding) return;
      progress = Math.min(1, (now - startedAt) / duration);
      paint(progress);
      paintArms(progress);

      if (progress >= 1) {
        holding = false;
        button.removeAttribute("data-holding");
        button.classList.add("is-complete");
        button.disabled = true;
        button.setAttribute("aria-label", "抱抱已完成");
        label.innerHTML = `${icons.heartSmall}<span>抱到了 · 漏洞已修复</span>`;
        resetArms();
        setMascotMood("hug");
        completeCurrentPatch();
        return;
      }
      rafId = window.requestAnimationFrame(animate);
    };

    const begin = () => {
      if (holding || state.patchProgress >= 1 || button.disabled) return;
      holding = true;
      button.dataset.holding = "true";
      fill.style.transition = "none";
      startedAt = performance.now() - progress * duration;
      setMascotMood("charging");
      if (state.soundEnabled) Sound.tone(260 + progress * 170, 0.09, "sine", 0, 0.018);
      rafId = window.requestAnimationFrame(animate);
    };

    const end = () => {
      if (!holding) return;
      holding = false;
      window.cancelAnimationFrame(rafId);
      button.removeAttribute("data-holding");
      if (progress < 1) {
        fill.style.transition = prefersReduced()
          ? "none"
          : "transform 220ms cubic-bezier(0.23, 1, 0.32, 1)";
        paint(0);
        progress = 0;
        setMascotMood("idle");
        resetArms();
      }
    };

    button.addEventListener("pointerdown", (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      try {
        button.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is not available in synthetic or older environments.
      }
      begin();
    });
    button.addEventListener("pointerup", end);
    button.addEventListener("pointercancel", end);
    button.addEventListener("lostpointercapture", end);

    button.addEventListener("keydown", (event) => {
      if ((event.key === " " || event.key === "Enter") && !event.repeat) {
        event.preventDefault();
        begin();
      }
    });
    button.addEventListener("keyup", (event) => {
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        end();
      }
    });
    button.addEventListener("blur", end);
  }

  function bindMemoryPatch() {
    const button = document.getElementById("openPatchMemories");
    button?.addEventListener("click", () => {
      if (
        state.phase !== "updating" ||
        patches[state.currentPatch]?.kind !== "memory"
      ) {
        return;
      }
      if (state.patchProgress < 1) completeCurrentPatch();
      openMemoryDialog("patch");
    });
  }

  function bindLike() {
    const button = document.getElementById("likeButton");
    const label = document.getElementById("likeButtonLabel");
    const countText = document.getElementById("likeCount");
    const hearts = [...document.querySelectorAll("#heartRow .heart-token")];
    const floatingWords = document.getElementById("floatingWords");
    if (!button || !label || !countText || !floatingWords) return;

    let count = 0;
    state.likeCount = 0;

    button.addEventListener("click", () => {
      if (count >= 3 || state.patchProgress >= 1) return;
      count += 1;
      state.likeCount = count;
      hearts.forEach((heart, index) => heart.classList.toggle("is-filled", index < count));
      countText.textContent = `${count} / 3`;
      label.textContent = count === 1 ? "再来一点" : count === 2 ? "还差一点点" : "喜欢溢出来了";

      if (!prefersReduced()) {
        const floatWord = document.createElement("span");
        floatWord.className = "float-like";
        floatWord.textContent = "+1";
        floatWord.style.marginLeft = `${-30 + (count - 1) * 22}px`;
        floatingWords.appendChild(floatWord);
        window.setTimeout(() => floatWord.remove(), 760);
      }

      Sound.pop();
      if (count >= 3) {
        button.disabled = true;
        button.classList.add("is-complete");
        completeCurrentPatch();
      }
    });
  }

  function bindShine() {
    const range = document.getElementById("shineRange");
    const valueText = document.getElementById("shineValue");
    const control = document.getElementById("shineControl");
    const fill = document.getElementById("shineFill");
    if (!range || !valueText || !control || !fill) return;

    const update = () => {
      const value = Number(range.value);
      state.shineValue = value;
      valueText.textContent = `${value}%`;
      range.setAttribute("aria-valuetext", `今日快乐指数 ${value}%`);
      fill.style.transform = `scaleX(${(value - 10) / 90})`;
      control.dataset.energy = value >= 100 ? "max" : value >= 70 ? "high" : value >= 45 ? "warm" : "low";
      setAura(Math.max(0, (value - 20) / 80));

      if (value >= 100 && state.patchProgress < 1) {
        control.classList.add("is-bright");
        range.disabled = true;
        Sound.success();
        completeCurrentPatch();
      } else if (value < 100) {
        control.classList.remove("is-bright");
      }
    };

    range.value = String(state.shineValue);
    update();
    range.addEventListener("input", update);
  }

  function bindTidy() {
    const desk = document.getElementById("tidyDesk");
    const hint = document.getElementById("tidyHint");
    const memoryLabel = document.getElementById("tidyMemoryLabel");
    const memoryFill = document.getElementById("tidyMemoryFill");
    const windows = [...document.querySelectorAll("[data-tidy-window]")];
    const buttons = [...document.querySelectorAll("[data-tidy-close]")];
    const dockItems = [...document.querySelectorAll(".tidy-dock-item")];
    const happyWindow = document.getElementById("tidyHappyWindow");
    if (
      !desk ||
      !hint ||
      !memoryLabel ||
      !memoryFill ||
      !windows.length ||
      !buttons.length ||
      !dockItems.length ||
      !happyWindow
    ) {
      return;
    }

    let minimized = 0;
    const memoryCopy = [
      "内存被占了 72%",
      "内存被占了 48%",
      "内存被占了 24%",
      "留给快乐 100%",
    ];
    const memoryScale = [0.72, 0.48, 0.24, 1];
    const finishDelay = prefersReduced() ? 50 : 280;

    const finishTidy = () => {
      if (desk.classList.contains("is-clear")) return;
      desk.classList.add("is-clear");
      happyWindow.classList.add("is-revealed");
      hint.textContent = "桌面整理完成：今天只负责开心。";
      completeCurrentPatch();
    };

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        if (desk.classList.contains("is-clear") || button.disabled) return;
        const index = Number(button.dataset.tidyClose);
        const windowEl = windows[index];
        const dockItem = dockItems[index];
        if (!windowEl) return;

        button.disabled = true;
        windowEl.classList.add("is-minimized");
        windowEl.setAttribute("aria-hidden", "true");
        dockItem?.classList.add("is-docked");
        minimized += 1;
        memoryLabel.textContent = memoryCopy[minimized];
        memoryFill.style.transform = `scaleX(${memoryScale[minimized]})`;
        Sound.pop();

        window.setTimeout(() => {
          windowEl.hidden = true;
        }, finishDelay);

        if (minimized === windows.length) {
          window.setTimeout(finishTidy, finishDelay);
          return;
        }

        const nextButton = buttons.find((candidate) => !candidate.disabled);
        window.requestAnimationFrame(() => {
          nextButton?.focus({ preventScroll: true });
        });
      });
    });
  }

  function bindWish() {
    const control = document.getElementById("wishControl");
    const button = document.getElementById("wishButton");
    const label = document.getElementById("wishButtonLabel");
    const hint = document.getElementById("wishHint");
    const ribbon = document.getElementById("wishRibbon");
    const scene = document.getElementById("wishScene");
    const wind = document.getElementById("wishWind");
    const options = document.getElementById("wishOptions");
    const radios = [...document.querySelectorAll('input[name="wishChoice"]')];
    const receipt = document.getElementById("wishReceipt");
    const receiptTitle = document.getElementById("wishReceiptTitle");
    const candles = [...document.querySelectorAll(".wish-candle")];
    if (
      !control ||
      !button ||
      !label ||
      !hint ||
      !ribbon ||
      !scene ||
      !wind ||
      !options ||
      !receipt ||
      !receiptTitle ||
      !candles.length
    ) {
      return;
    }

    let finishing = false;
    let gustStarted = false;
    let activePointer = null;
    let hideWindTimer = 0;
    let nudgeTimer = 0;

    const remainingCount = () =>
      candles.filter((candle) => !candle.classList.contains("is-out")).length;

    const updateCharge = () => {
      const extinguished = candles.length - remainingCount();
      scene.style.setProperty("--charge", String(extinguished / candles.length));
    };

    const nudgeChoice = () => {
      options.classList.remove("is-nudged");
      window.clearTimeout(nudgeTimer);
      window.requestAnimationFrame(() => {
        if (options.isConnected) options.classList.add("is-nudged");
      });
      nudgeTimer = window.setTimeout(() => {
        options.classList.remove("is-nudged");
      }, 420);
      hint.textContent = "先选一颗愿望星，再吹蜡烛。";
    };

    const selectWish = (value) => {
      if (!value || finishing || state.patchProgress >= 1) return;
      state.wishChoice = value;
      control.dataset.choice = value;
      scene.style.setProperty(
        "--wish-color",
        value === "好运常伴"
          ? "var(--color-accent)"
          : value === "万事顺遂"
            ? "var(--color-sun)"
            : "var(--color-mint)",
      );
      scene.classList.add("has-wish");
      scene.dataset.step = "armed";
      button.disabled = false;
      label.textContent = "吹灭烛光，发射愿望";
      ribbon.textContent = "愿望星已装填";
      hint.textContent = "愿望星已装填。划过烛光，或者点下面的按钮。";
      Sound.pop();
    };

    radios.forEach((radio) => {
      radio.addEventListener("change", () => {
        if (radio.checked) selectWish(radio.value);
      });
    });

    const updateCopy = () => {
      const remaining = remainingCount();
      if (remaining <= 0) return;
      ribbon.textContent = remaining === candles.length ? "愿望星已装填" : `还剩 ${remaining} 簇烛光`;
      hint.textContent =
        remaining === candles.length
          ? "愿望星已装填。划过烛光，或者点下面的按钮。"
          : `还剩 ${remaining} 簇烛光，继续划过烛光，或者点下面的按钮。`;
    };

    const finishWish = () => {
      if (finishing || state.patchProgress >= 1) return;
      finishing = true;
      scene.classList.remove("is-gusting");
      scene.classList.add("is-wished");
      scene.dataset.step = "wished";
      scene.style.setProperty("--charge", "1");
      ribbon.textContent = "已安全升空";
      label.textContent = "愿望已升空";
      hint.textContent = `「${state.wishChoice}」已经发往你的新一岁。`;
      receiptTitle.textContent = state.wishChoice;
      receipt.hidden = false;
      button.classList.add("is-complete");
      completeCurrentPatch();
    };

    const extinguish = (index) => {
      const candle = candles[index];
      if (!candle || candle.classList.contains("is-out") || finishing) return;
      candle.classList.add("is-out");
      updateCharge();
      Sound.wishPuff(index);
      updateCopy();
      if (remainingCount() === 0) finishWish();
    };

    const extinguishAtPoint = (clientX, clientY) => {
      candles.forEach((candle, index) => {
        if (candle.classList.contains("is-out")) return;
        const flame = candle.querySelector(".wish-flame");
        if (!flame) return;
        const rect = flame.getBoundingClientRect();
        if (
          clientX >= rect.left - 24 &&
          clientX <= rect.right + 24 &&
          clientY >= rect.top - 20 &&
          clientY <= rect.bottom + 20
        ) {
          extinguish(index);
        }
      });
    };

    const moveWind = (event) => {
      const rect = scene.getBoundingClientRect();
      wind.style.left = `${event.clientX - rect.left}px`;
      wind.style.top = `${event.clientY - rect.top}px`;
      wind.classList.add("is-visible");
      window.clearTimeout(hideWindTimer);
      hideWindTimer = window.setTimeout(() => {
        wind.classList.remove("is-visible");
      }, 180);
    };

    scene.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (finishing || state.patchProgress >= 1) return;
      if (event.target.closest("label, input, button")) return;
      if (!state.wishChoice) {
        nudgeChoice();
        return;
      }
      activePointer = event.pointerId;
      try {
        scene.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is not available in synthetic or older environments.
      }
      moveWind(event);
      extinguishAtPoint(event.clientX, event.clientY);
    });

    scene.addEventListener("pointermove", (event) => {
      if (event.pointerId !== activePointer || finishing || state.patchProgress >= 1) return;
      moveWind(event);
      extinguishAtPoint(event.clientX, event.clientY);
    });

    const endPointer = (event) => {
      if (event.pointerId !== activePointer) return;
      activePointer = null;
      wind.classList.remove("is-visible");
    };
    scene.addEventListener("pointerup", endPointer);
    scene.addEventListener("pointercancel", endPointer);
    scene.addEventListener("lostpointercapture", endPointer);

    button.addEventListener("click", () => {
      if (!state.wishChoice) {
        nudgeChoice();
        return;
      }
      if (gustStarted || finishing || state.patchProgress >= 1) return;
      gustStarted = true;
      scene.classList.add("is-gusting");
      const pending = candles
        .map((candle, index) => ({ candle, index }))
        .filter(({ candle }) => !candle.classList.contains("is-out"))
        .map(({ index }) => index);
      pending.forEach((index, order) => {
        window.setTimeout(() => extinguish(index), 90 + order * 190);
      });
    });
  }

  function bindReady() {
    const button = document.getElementById("restartButton");
    button?.addEventListener("click", restartSystem);
  }

  function scrollMobileStageToTop() {
    if (window.matchMedia("(max-width: 680px)").matches && window.scrollY > 0) {
      document.getElementById("stageHost")?.scrollIntoView({ block: "start", behavior: "auto" });
    }
  }

  function showIntro({ instant = false, resume = null, focusSelector = null } = {}) {
    clearTimers();
    state.phase = "intro";
    state.currentPatch = resume ? Math.max(0, Number(resume.currentPatch) || 0) : 0;
    state.patchProgress = 0;
    state.likeCount = 0;
    state.shineValue = 35;
    state.wishChoice = typeof resume?.wishChoice === "string" ? resume.wishChoice : "";
    state.resumeProgress = resume;
    mountUpdateShell();
    els.app.dataset.phase = "intro";
    delete els.app.dataset.patch;
    setMascotMood("idle");
    setSpeech(
      resume ? "上次的进度还在，准备好了我们就继续。" : "先检查一下，你的生日更新已经准备好了。",
      { instant: true },
    );
    setStatus(
      resume
        ? `已保存进度 · ${Math.max(0, Number(resume.completedCount) || 0)} / ${patches.length}`
        : "系统正常 · 等待安装",
    );
    updateRail();
    swapStage(introMarkup(resume), () => bindIntro(resume), { instant, focusSelector });
  }

  function startPatch(index) {
    const patch = patches[index];
    state.phase = "updating";
    state.currentPatch = index;
    state.patchProgress = 0;
    state.likeCount = 0;
    state.shineValue = 35;
    state.resumeProgress = null;
    if (patch.kind === "memory") state.memoryIndex = 0;
    if (patch.kind === "wish") state.wishChoice = "";
    els.app.dataset.phase = "updating";
    els.app.dataset.patch = patch.kind;
    setAura(0);
    updateRail();
    saveProgress({
      phase: "updating",
      currentPatch: index,
      completedCount: index,
    });

    setMascotMood("idle");
    setSpeech(patch.speech);
    setStatus(patch.status);

    let markup;
    let bind;
    let focusSelector;
    if (patch.kind === "hug") {
      markup = hugMarkup();
      bind = bindHug;
      focusSelector = "#hugButton";
    } else if (patch.kind === "like") {
      markup = likeMarkup();
      bind = bindLike;
      focusSelector = "#likeButton";
    } else if (patch.kind === "memory") {
      markup = memoryMarkup();
      bind = bindMemoryPatch;
      focusSelector = "#openPatchMemories";
    } else if (patch.kind === "shine") {
      markup = shineMarkup();
      bind = bindShine;
      focusSelector = "#shineRange";
    } else if (patch.kind === "windows") {
      markup = tidyMarkup();
      bind = bindTidy;
      focusSelector = '[data-tidy-close="0"]';
    } else {
      markup = wishMarkup();
      bind = bindWish;
      focusSelector = 'input[name="wishChoice"]';
    }

    swapStage(markup, bind, { focusSelector });
    scrollMobileStageToTop();
  }

  function appendContinueAction(index, copy) {
    const action = copy?.querySelector(".stage-action");
    if (!action) return;
    const isLast = index === patches.length - 1;
    const row = document.createElement("div");
    row.className = "continue-row";
    row.dataset.entering = "true";
    row.innerHTML = `
      <button id="nextPatchButton" class="btn btn--primary" type="button">
        ${icons.power}
        <span>${isLast ? "安装完成，去重启" : "继续下一项"}</span>
      </button>
      <p class="microcopy">${
        isLast ? `${patches.length} 个补丁都装好了，按你的节奏重启。` : "不着急，准备好了再继续。"
      }</p>`;
    action.appendChild(row);

    const button = row.querySelector("#nextPatchButton");
    button?.addEventListener("click", () => {
      if (state.phase !== "updating" || state.currentPatch !== index || state.patchProgress < 1) return;
      Sound.pop();
      if (isLast) {
        showRestartReady();
      } else {
        startPatch(index + 1);
      }
    });

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (row.isConnected) delete row.dataset.entering;
      });
    });
    window.requestAnimationFrame(() => {
      button?.focus({ preventScroll: true });
    });
  }

  function completeCurrentPatch() {
    if (state.patchProgress >= 1) return;
    const index = state.currentPatch;
    const patch = patches[index];
    state.patchProgress = 1;
    updateRail();
    setStatus(patch.successStatus);
    setMascotMood(patch.successMood);
    setSpeech(patch.successSpeech);
    Sound.success();
    saveProgress({
      phase: "patchComplete",
      currentPatch: index,
      completedCount: index + 1,
      ...(patch.kind === "wish" && state.wishChoice ? { wishChoice: state.wishChoice } : {}),
    });

    const copy = document.getElementById("stageCopy");
    copy?.querySelectorAll("button, input").forEach((control) => {
      if (control.id !== "hugButton" && control.id !== "likeButton" && control.id !== "shineRange") {
        control.disabled = true;
      }
    });
    appendContinueAction(index, copy);
  }

  function showRestartReady({ focus = true } = {}) {
    if (state.phase !== "updating" || state.currentPatch !== patches.length - 1) return;
    state.patchProgress = 1;
    delete els.app.dataset.patch;
    updateRail();
    setAura(0);
    setMascotMood("happy");
    setSpeech("都装好啦，重启一下就能见到惊喜。");
    setStatus(patches[patches.length - 1].successStatus);
    swapStage(readyMarkup(), bindReady, { focusSelector: focus ? "#restartButton" : null });
    scrollMobileStageToTop();
  }

  function resumeUpdateFlow(resume) {
    if (!resume) {
      startPatch(0);
      return;
    }
    const current = Math.max(0, Math.min(patches.length - 1, Number(resume.currentPatch) || 0));
    if (resume.phase === "patchComplete") {
      if (current < patches.length - 1) {
        startPatch(current + 1);
        return;
      }
      clearTimers();
      mountUpdateShell();
      state.phase = "updating";
      state.currentPatch = patches.length - 1;
      state.patchProgress = 1;
      els.app.dataset.phase = "updating";
      updateRail();
      showRestartReady();
      return;
    }
    startPatch(current);
  }

  function restartSystem() {
    if (state.phase !== "updating") return;
    state.phase = "rebooting";
    els.app.dataset.phase = "rebooting";
    delete els.app.dataset.patch;
    Sound.finale();
    els.curtainLabel.textContent = "正在重启，进入生日模式…";
    els.curtain.classList.add("is-visible");
    els.curtain.setAttribute("aria-hidden", "false");

    window.clearTimeout(rebootTimer);
    rebootTimer = window.setTimeout(
      () => {
        renderFinale({ celebrate: true });
        els.curtain.classList.remove("is-visible");
        els.curtain.setAttribute("aria-hidden", "true");
      },
      prefersReduced() ? 140 : 540,
    );
  }

  function saveProgress(progress) {
    try {
      window.localStorage.setItem(
        CONFIG.storageKey,
        JSON.stringify({ version: STORAGE_VERSION, ...progress }),
      );
    } catch {
      // The experience still works when storage is unavailable.
    }
  }

  function readProgress() {
    try {
      const raw = window.localStorage.getItem(CONFIG.storageKey);
      if (!raw) return null;
      if (raw === "done") {
        return {
          version: STORAGE_VERSION,
          phase: "finale",
          completedCount: patches.length,
          drawnCoupons: [],
          couponDeck: [],
        };
      }
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        parsed.version === STORAGE_VERSION &&
        ["updating", "patchComplete", "finale"].includes(parsed.phase)
      ) {
        return parsed;
      }
    } catch {
      // Invalid or blocked storage falls back to a fresh experience.
    }
    return null;
  }

  function clearProgress() {
    try {
      window.localStorage.removeItem(CONFIG.storageKey);
    } catch {
      // Ignore storage restrictions.
    }
  }

  function shuffle(values) {
    const shuffled = [...values];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const target = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
    }
    return shuffled;
  }

  function couponById(id) {
    return coupons.find((coupon) => coupon.id === id) || null;
  }

  function saveFinaleProgress() {
    saveProgress({
      phase: "finale",
      completedCount: patches.length,
      drawnCoupons: state.drawnCoupons,
      couponDeck: state.couponDeck,
      ...(state.wishChoice ? { wishChoice: state.wishChoice } : {}),
    });
  }

  function createCouponTicket(coupon, { entering = false } = {}) {
    const ticket = document.createElement("article");
    ticket.className = "coupon-ticket";
    ticket.dataset.couponId = coupon.id;
    if (entering) ticket.dataset.entering = "true";
    ticket.innerHTML = `
      <span class="coupon-stub">${coupon.tag}<br>特权</span>
      <div class="coupon-main">
        <h3 class="coupon-name">${coupon.name}</h3>
        <p class="coupon-desc">${coupon.description}</p>
        <p class="coupon-code">${coupon.code}</p>
      </div>`;
    return ticket;
  }

  function syncCouponPanel({ animate = false } = {}) {
    const machine = document.getElementById("couponMachine");
    const countText = document.getElementById("couponCount");
    const button = document.getElementById("drawCoupon");
    const label = document.getElementById("drawCouponLabel");
    if (!machine || !countText || !button || !label) return;

    const count = state.drawnCoupons.length;
    state.couponCount = count;
    if (count === 0) {
      label.textContent = "抽一张今日特权";
      button.setAttribute("aria-label", "抽一张今日特权");
      countText.textContent = "还没有抽取 · 每次一张";
      return;
    }

    const lastCoupon = couponById(state.drawnCoupons[count - 1]);
    if (!lastCoupon) return;
    const ticket = createCouponTicket(lastCoupon, { entering: animate });
    machine.replaceChildren(ticket);
    if (animate) {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          if (ticket.isConnected) delete ticket.dataset.entering;
        });
      });
    }
    label.textContent = "再抽一张";
    button.setAttribute("aria-label", "再抽一张今日特权");
    countText.textContent =
      count === 1 ? "已领取 1 张 · 永久有效" : `已领取 ${count} 张 · 张张有效`;
  }

  function renderFinale({ celebrate = false, savedProgress = null } = {}) {
    clearTimers();
    state.phase = "finale";
    state.currentPatch = patches.length - 1;
    state.patchProgress = 1;

    if (savedProgress) {
      state.drawnCoupons = Array.isArray(savedProgress.drawnCoupons)
        ? savedProgress.drawnCoupons.filter((id) => couponById(id))
        : [];
      state.couponDeck = Array.isArray(savedProgress.couponDeck)
        ? savedProgress.couponDeck.filter((id) => couponById(id))
        : [];
      state.couponCount = state.drawnCoupons.length;
      state.wishChoice =
        typeof savedProgress.wishChoice === "string" ? savedProgress.wishChoice : "";
    } else {
      state.drawnCoupons = [];
      state.couponDeck = [];
      state.couponCount = 0;
    }
    saveFinaleProgress();

    els.app.dataset.phase = "finale";
    delete els.app.dataset.patch;
    els.stageHost.innerHTML = finaleMarkup();
    bindFinale();
    syncCouponPanel();

    if (celebrate) {
      launchConfetti();
      Sound.finale();
    }

    window.requestAnimationFrame(() => {
      document.getElementById("finaleTitle")?.focus({ preventScroll: true });
    });
  }

  function bindFinale() {
    const drawButton = document.getElementById("drawCoupon");
    drawButton?.addEventListener("click", drawCoupon);
    document.getElementById("openLetter")?.addEventListener("click", openLetter);
    document.getElementById("openMemories")?.addEventListener("click", openMemories);
    document.getElementById("replayExperience")?.addEventListener("click", openReplayDialog);
    document.querySelectorAll(".installed-chip[data-revisit]").forEach((chip) => {
      chip.addEventListener("click", () => {
        openPatchLog(Number(chip.dataset.revisit));
      });
    });
  }

  function drawCoupon() {
    const machine = document.getElementById("couponMachine");
    const countText = document.getElementById("couponCount");
    const button = document.getElementById("drawCoupon");
    const label = document.getElementById("drawCouponLabel");
    if (!machine || !countText || !button || !label) return;

    if (state.couponDeck.length === 0) {
      state.couponDeck = shuffle(coupons.map((coupon) => coupon.id));
      const lastDrawn = state.drawnCoupons[state.drawnCoupons.length - 1];
      if (
        lastDrawn &&
        state.couponDeck.length > 1 &&
        state.couponDeck[state.couponDeck.length - 1] === lastDrawn
      ) {
        const first = state.couponDeck[0];
        const lastIndex = state.couponDeck.length - 1;
        state.couponDeck[0] = state.couponDeck[lastIndex];
        state.couponDeck[lastIndex] = first;
      }
    }

    const couponId = state.couponDeck.pop();
    const coupon = couponById(couponId);
    if (!coupon) return;
    state.drawnCoupons.push(coupon.id);
    state.couponCount = state.drawnCoupons.length;

    syncCouponPanel({ animate: true });
    saveFinaleProgress();
    Sound.pop();
  }

  function openLetter() {
    if (!els.dialog || els.dialog.open) return;
    Sound.pop();
    window.clearTimeout(letterCloseTimer);
    els.dialog.classList.remove("is-closing");
    if (typeof els.dialog.showModal === "function") {
      els.dialog.showModal();
    } else {
      els.dialog.setAttribute("open", "");
    }
    document.documentElement.classList.add("has-dialog");
    window.requestAnimationFrame(() => {
      els.dialog.classList.add("is-visible");
    });
  }

  function requestCloseLetter() {
    if (!els.dialog?.open || els.dialog.classList.contains("is-closing")) return;
    els.dialog.classList.remove("is-visible");
    els.dialog.classList.add("is-closing");
    window.clearTimeout(letterCloseTimer);
    letterCloseTimer = window.setTimeout(
      () => {
        els.dialog.classList.remove("is-closing");
        if (els.dialog.open) els.dialog.close();
        closeLetterState();
      },
      prefersReduced() ? 85 : 160,
    );
  }

  function closeLetterState() {
    els.dialog.classList.remove("is-visible", "is-closing");
    document.documentElement.classList.remove("has-dialog");
  }

  function openReplayDialog() {
    if (!els.replayDialog || els.replayDialog.open) return;
    Sound.pop();
    els.replayDialog.showModal();
  }

  function openPatchLog(index) {
    if (!els.patchLogDialog || els.patchLogDialog.open) return;
    const patch = patches[index];
    if (!patch) return;
    const kicker = document.getElementById("logDialogKicker");
    const title = document.getElementById("logDialogTitle");
    const lead = document.getElementById("logDialogLead");
    const result = document.getElementById("logDialogResult");
    if (kicker) kicker.textContent = `已安装 · 补丁 ${String(index + 1).padStart(2, "0")}`;
    if (title) title.textContent = patch.short;
    if (lead) {
      lead.textContent =
        patch.kind === "wish" && state.wishChoice
          ? `${patch.lead} 当时装进系统里的愿望是「${state.wishChoice}」。`
          : patch.lead;
    }
    if (result) result.textContent = `${patch.successSpeech} ${patch.successStatus}`;
    Sound.pop();
    els.patchLogDialog.showModal();
  }

  function buildMemoryFilmstrip() {
    const strip = document.getElementById("memoryFilmstrip");
    if (!strip) return;
    strip.replaceChildren();
    memories.forEach((memory, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "memory-thumb";
      button.dataset.memoryIndex = String(index);
      button.setAttribute("aria-label", `第 ${index + 1} 张回忆：${memory.title}`);
      const image = document.createElement("img");
      image.src = memory.thumb || memory.src;
      image.alt = "";
      image.width = 160;
      image.height = 106;
      image.loading = "lazy";
      image.draggable = false;
      button.appendChild(image);
      button.addEventListener("click", () => {
        showMemory(index);
        Sound.tone(620, 0.07, "sine", 0, 0.018);
      });
      strip.appendChild(button);
    });
  }

  function showMemory(index, { animate = true } = {}) {
    if (!memories.length) return;
    const total = memories.length;
    const nextIndex = ((Number(index) || 0) % total + total) % total;
    state.memoryIndex = nextIndex;
    const memory = memories[nextIndex];
    const photo = document.getElementById("memoryPhoto");
    const image = document.getElementById("memoryImage");
    const counter = document.getElementById("memoryCounter");
    const date = document.getElementById("memoryDate");
    const title = document.getElementById("memoryTitle");
    const text = document.getElementById("memoryText");
    const frame = image?.closest(".memory-photo-frame");
    if (!photo || !image || !frame || !counter || !date || !title || !text) return;

    const applyAspect = () => {
      if (state.memoryIndex !== nextIndex) return;
      const detected = image.naturalWidth && image.naturalHeight ? image.naturalWidth / image.naturalHeight : 1.5;
      const ratio = Math.max(0.45, Math.min(2.8, Number(memory.aspect) || detected));
      const isCompact = window.matchMedia("(max-width: 680px)").matches;
      const portrait = ratio < 0.9;
      const hasPatchFooter = state.memoryMode === "patch";
      const maxWidth = Math.max(140, photo.clientWidth - 4);
      let maxHeight;
      if (isCompact) {
        maxHeight = portrait
          ? Math.min(hasPatchFooter ? 350 : 390, window.innerHeight * (hasPatchFooter ? 0.4 : 0.46))
          : Math.min(300, window.innerHeight * 0.34);
      } else {
        maxHeight = portrait
          ? Math.min(hasPatchFooter ? 430 : 520, window.innerHeight * (hasPatchFooter ? 0.43 : 0.52))
          : Math.min(500, window.innerHeight * 0.46);
      }
      let width = maxWidth;
      let height = width / ratio;
      if (height > maxHeight) {
        height = maxHeight;
        width = height * ratio;
      }
      if (width > maxWidth) {
        width = maxWidth;
        height = width / ratio;
      }
      frame.style.setProperty("--photo-ratio", String(ratio));
      frame.style.setProperty("--photo-width", `${Math.round(width)}px`);
      frame.style.setProperty("--photo-height", `${Math.round(height)}px`);
      frame.dataset.orientation = ratio < 0.9 ? "portrait" : ratio > 1.15 ? "landscape" : "square";
    };

    image.onload = applyAspect;
    image.src = memory.src;
    image.alt = memory.alt;
    if (image.complete && image.naturalWidth > 0) applyAspect();
    counter.textContent = `${String(nextIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    date.textContent = memory.date;
    title.textContent = memory.title;
    text.textContent = memory.text;

    document.querySelectorAll(".memory-thumb").forEach((thumb) => {
      const active = Number(thumb.dataset.memoryIndex) === nextIndex;
      thumb.classList.toggle("is-active", active);
      if (active) {
        thumb.setAttribute("aria-current", "true");
        thumb.scrollIntoView({ block: "nearest", inline: "center", behavior: "auto" });
      } else {
        thumb.removeAttribute("aria-current");
      }
    });

    if (animate && !prefersReduced()) {
      photo.dataset.entering = "true";
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          if (photo.isConnected) delete photo.dataset.entering;
        });
      });
    } else {
      delete photo.dataset.entering;
    }
  }

  function stepMemory(delta) {
    showMemory(state.memoryIndex + delta);
    Sound.tone(delta > 0 ? 659.25 : 587.33, 0.065, "sine", 0, 0.018);
  }

  function updateMemoryFooter() {
    const footer = document.getElementById("memoryDialogFooter");
    if (!footer) return;
    footer.hidden = state.memoryMode !== "patch";
  }

  function openMemoryDialog(mode = "finale") {
    if (!els.memoryDialog || els.memoryDialog.open || !memories.length) return;
    state.memoryMode = mode;
    Sound.pop();
    window.clearTimeout(memoryCloseTimer);
    els.memoryDialog.classList.remove("is-closing");
    buildMemoryFilmstrip();
    updateMemoryFooter();
    if (typeof els.memoryDialog.showModal === "function") {
      els.memoryDialog.showModal();
    } else {
      els.memoryDialog.setAttribute("open", "");
    }
    showMemory(state.memoryIndex, { animate: false });
    document.documentElement.classList.add("has-dialog");
    window.requestAnimationFrame(() => {
      els.memoryDialog.classList.add("is-visible");
    });
  }

  function openMemories() {
    openMemoryDialog("finale");
  }

  function closeMemoryState() {
    els.memoryDialog?.classList.remove("is-visible", "is-closing");
    if (!els.dialog?.open) document.documentElement.classList.remove("has-dialog");
  }

  function requestCloseMemories(afterClose = null) {
    if (!els.memoryDialog?.open || els.memoryDialog.classList.contains("is-closing")) return;
    els.memoryDialog.classList.remove("is-visible");
    els.memoryDialog.classList.add("is-closing");
    window.clearTimeout(memoryCloseTimer);
    memoryCloseTimer = window.setTimeout(
      () => {
        els.memoryDialog.classList.remove("is-closing");
        if (els.memoryDialog.open) els.memoryDialog.close();
        closeMemoryState();
        if (typeof afterClose === "function") afterClose();
      },
      prefersReduced() ? 85 : 160,
    );
  }

  function finishMemoryPatch() {
    const currentIndex = state.currentPatch;
    if (
      state.memoryMode !== "patch" ||
      state.phase !== "updating" ||
      patches[currentIndex]?.kind !== "memory"
    ) {
      return;
    }
    requestCloseMemories(() => {
      if (
        state.phase !== "updating" ||
        state.currentPatch !== currentIndex ||
        patches[currentIndex]?.kind !== "memory"
      ) {
        return;
      }
      if (state.patchProgress < 1) completeCurrentPatch();
      if (currentIndex < patches.length - 1) startPatch(currentIndex + 1);
    });
  }

  function replayExperience() {
    clearProgress();
    if (els.dialog.open) els.dialog.close();
    if (els.memoryDialog?.open) els.memoryDialog.close();
    if (els.patchLogDialog?.open) els.patchLogDialog.close();
    closeLetterState();
    closeMemoryState();
    els.confetti.replaceChildren();
    state.couponCount = 0;
    state.drawnCoupons = [];
    state.couponDeck = [];
    state.resumeProgress = null;
    state.memoryIndex = 0;
    state.memoryMode = "finale";
    state.wishChoice = "";
    showIntro({ instant: false });
    window.requestAnimationFrame(() => {
      document.getElementById("startUpdate")?.focus({ preventScroll: true });
    });
  }

  function launchConfetti() {
    if (prefersReduced()) return;
    const colors = ["#f06955", "#ffd45a", "#96d9c2", "#f6bfd0", "#214fc6", "#fffdf7"];
    const fragment = document.createDocumentFragment();
    const count = 40;

    for (let index = 0; index < count; index += 1) {
      const piece = document.createElement("span");
      const variant = index % 5 === 0 ? " confetti-piece--round" : index % 4 === 0 ? " confetti-piece--strip" : "";
      piece.className = `confetti-piece${variant}`;
      const angle = (Math.PI * 2 * index) / count + (Math.random() - 0.5) * 0.42;
      const distance = 170 + Math.random() * 270;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance + 78;
      piece.style.setProperty("--piece-color", colors[index % colors.length]);
      piece.style.setProperty("--piece-dx", `${dx.toFixed(1)}px`);
      piece.style.setProperty("--piece-dy", `${dy.toFixed(1)}px`);
      piece.style.setProperty("--piece-rot", `${Math.round((Math.random() - 0.5) * 700)}deg`);
      piece.style.setProperty("--piece-delay", `${Math.round(Math.random() * 130)}ms`);
      fragment.appendChild(piece);
    }

    els.confetti.replaceChildren(fragment);
    window.clearTimeout(confettiTimer);
    confettiTimer = window.setTimeout(() => {
      els.confetti.replaceChildren();
    }, 2050);
  }

  function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    els.systemClock.textContent = `${hours}:${minutes}`;
    els.systemClock.dateTime = now.toISOString();
  }

  function applyConfig() {
    document.title = `${CONFIG.herName}的人生系统 · 生日特别更新`;
    els.app.dataset.storageKey = CONFIG.storageKey;
    document.querySelector(".brand")?.setAttribute("aria-label", CONFIG.systemName);
    document.querySelectorAll("[data-her-name]").forEach((node) => {
      node.textContent = CONFIG.herName;
    });
    document.querySelectorAll("[data-from-name]").forEach((node) => {
      node.textContent = CONFIG.fromName;
    });
    document.querySelectorAll("[data-system-name]").forEach((node) => {
      node.textContent = CONFIG.systemName;
    });
    document.querySelectorAll("[data-version]").forEach((node) => {
      node.textContent = CONFIG.version;
    });
  }

  function bindGlobalControls() {
    els.soundToggle.addEventListener("click", () => {
      state.soundEnabled = !state.soundEnabled;
      Sound.enabled = state.soundEnabled;
      els.soundToggle.setAttribute("aria-pressed", String(state.soundEnabled));
      els.soundToggle.setAttribute(
        "aria-label",
        state.soundEnabled ? "关闭背景音乐" : "开启背景音乐",
      );
      els.soundLabel.textContent = state.soundEnabled ? "音乐开" : "音乐关";
      if (state.soundEnabled) {
        Sound.startMusic();
        Sound.pop();
      } else {
        Sound.stopMusic();
      }
    });

    els.dialog.addEventListener("close", closeLetterState);
    els.dialog.addEventListener("submit", (event) => {
      event.preventDefault();
      requestCloseLetter();
    });
    els.dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      requestCloseLetter();
    });
    els.dialog.addEventListener("click", (event) => {
      if (event.target === els.dialog) requestCloseLetter();
    });
    els.replayDialog?.addEventListener("click", (event) => {
      if (event.target === els.replayDialog) els.replayDialog.close();
    });
    els.patchLogDialog?.addEventListener("click", (event) => {
      if (event.target === els.patchLogDialog) els.patchLogDialog.close();
    });
    els.confirmReplay?.addEventListener("click", () => {
      els.replayDialog?.close();
      replayExperience();
    });

    els.memoryDialog?.addEventListener("close", closeMemoryState);
    els.memoryDialog?.addEventListener("cancel", (event) => {
      event.preventDefault();
      requestCloseMemories();
    });
    els.memoryDialog?.addEventListener("click", (event) => {
      if (event.target === els.memoryDialog) requestCloseMemories();
    });
    document.getElementById("closeMemories")?.addEventListener("click", requestCloseMemories);
    document.getElementById("prevMemory")?.addEventListener("click", () => stepMemory(-1));
    document.getElementById("nextMemory")?.addEventListener("click", () => stepMemory(1));
    document.getElementById("nextFromMemories")?.addEventListener("click", finishMemoryPatch);
    els.memoryDialog?.addEventListener("keydown", (event) => {
      if (!els.memoryDialog.open) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepMemory(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepMemory(1);
      } else if (event.key === "Home") {
        event.preventDefault();
        showMemory(0);
      } else if (event.key === "End") {
        event.preventDefault();
        showMemory(memories.length - 1);
      }
    });

    let swipeStart = null;
    const memoryFrame = document.getElementById("memoryPhotoFrame");
    memoryFrame?.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      swipeStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    });
    memoryFrame?.addEventListener("pointerup", (event) => {
      if (!swipeStart || swipeStart.id !== event.pointerId) return;
      const deltaX = event.clientX - swipeStart.x;
      const deltaY = event.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(deltaX) > 44 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
        stepMemory(deltaX < 0 ? 1 : -1);
      }
    });
    memoryFrame?.addEventListener("pointercancel", () => {
      swipeStart = null;
    });

    window.addEventListener("resize", () => {
      if (els.memoryDialog?.open) showMemory(state.memoryIndex, { animate: false });
    });

    document.addEventListener("visibilitychange", () => {
      if (!Sound.enabled) return;
      if (document.hidden) {
        Sound.stopMusic();
      } else {
        Sound.startMusic();
      }
    });

    window.addEventListener("pointermove", (event) => {
      if (prefersReduced() || !finePointerQuery.matches) return;
      if (state.phase === "finale" || state.phase === "rebooting" || state.phase === "loading") return;
      eyeState.targetX = ((event.clientX / window.innerWidth - 0.5) * 2) * 4.2;
      eyeState.targetY = ((event.clientY / window.innerHeight - 0.5) * 2) * 3;
      if (!eyeState.raf) eyeState.raf = window.requestAnimationFrame(animateEyes);
    });

    document.documentElement.addEventListener("pointerleave", () => {
      eyeState.targetX = 0;
      eyeState.targetY = 0;
      if (!eyeState.raf) eyeState.raf = window.requestAnimationFrame(animateEyes);
    });

    motionQuery.addEventListener?.("change", () => {
      if (prefersReduced()) {
        eyeState.targetX = 0;
        eyeState.targetY = 0;
        eyeState.x = 0;
        eyeState.y = 0;
        const eyes = document.querySelector(".mascot-eyes");
        if (eyes) eyes.style.transform = "";
      }
    });
  }

  function animateEyes() {
    const eyes = document.querySelector(".mascot-eyes");
    if (!eyes || prefersReduced()) {
      eyeState.raf = 0;
      return;
    }

    if (state.phase === "finale" || state.phase === "rebooting" || state.phase === "loading") {
      eyeState.raf = 0;
      return;
    }

    eyeState.x += (eyeState.targetX - eyeState.x) * 0.22;
    eyeState.y += (eyeState.targetY - eyeState.y) * 0.22;
    eyes.style.transform = `translate(${eyeState.x.toFixed(2)}px, ${eyeState.y.toFixed(2)}px)`;

    if (
      Math.abs(eyeState.targetX - eyeState.x) > 0.06 ||
      Math.abs(eyeState.targetY - eyeState.y) > 0.06
    ) {
      eyeState.raf = window.requestAnimationFrame(animateEyes);
    } else {
      eyeState.x = eyeState.targetX;
      eyeState.y = eyeState.targetY;
      eyes.style.transform = `translate(${eyeState.x.toFixed(2)}px, ${eyeState.y.toFixed(2)}px)`;
      eyeState.raf = 0;
    }
  }

  function init() {
    applyConfig();
    bindGlobalControls();
    updateClock();
    clockTimer = window.setInterval(updateClock, 15000);

    const saved = readProgress();
    if (!saved) {
      showIntro({ instant: false });
    } else if (saved.phase === "finale") {
      renderFinale({ celebrate: false, savedProgress: saved });
    } else {
      showIntro({ instant: false, resume: saved });
    }
  }

  init();
})();
