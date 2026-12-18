import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ORIGIN = process.env.BIRTHDAY_URL || "http://127.0.0.1:4188/";
const PORT = Number(process.env.CDP_PORT || 9341);
const OUT = path.resolve("screenshots");

await mkdir(OUT, { recursive: true });

const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--no-first-run",
    "--disable-background-networking",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=/tmp/birthday-os-cdp-${process.pid}`,
    "about:blank",
  ],
  { stdio: "ignore" },
);

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForJson(url, timeout = 12000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    try {
      const response = await fetch(url);
      if (response.ok) return response.json();
    } catch {
      // Chrome is still starting.
    }
    await delay(120);
  }
  throw new Error(`CDP endpoint not ready: ${url}`);
}

class CDP {
  constructor(url) {
    this.socket = new WebSocket(url);
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
  }

  async open() {
    await new Promise((resolve, reject) => {
      this.socket.addEventListener("open", resolve, { once: true });
      this.socket.addEventListener("error", reject, { once: true });
    });
    this.socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(`${pending.method}: ${message.error.message}`));
        else pending.resolve(message.result);
        return;
      }
      const handlers = this.listeners.get(message.method) || [];
      handlers.forEach((handler) => handler(message.params));
    });
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject, method });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  on(method, handler) {
    const handlers = this.listeners.get(method) || [];
    handlers.push(handler);
    this.listeners.set(method, handlers);
  }
}

const targets = await waitForJson(`http://127.0.0.1:${PORT}/json`);
const pageTarget = targets.find((target) => target.type === "page");
if (!pageTarget) throw new Error("No page target");

const cdp = new CDP(pageTarget.webSocketDebuggerUrl);
await cdp.open();
await cdp.send("Page.enable");
await cdp.send("Runtime.enable");
await cdp.send("Log.enable");
await cdp.send("Emulation.setFocusEmulationEnabled", { enabled: true });

const runtimeErrors = [];
cdp.on("Runtime.exceptionThrown", (event) => {
  runtimeErrors.push(event.exceptionDetails?.exception?.description || event.exceptionDetails?.text || "Runtime exception");
});
cdp.on("Log.entryAdded", (event) => {
  if (event.entry?.level === "error") runtimeErrors.push(event.entry.text);
});

async function evaluate(expression) {
  const result = await cdp.send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  }
  return result.result?.value;
}

async function waitFor(expression, timeout = 6000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (await evaluate(`Boolean(${expression})`)) return;
    await delay(60);
  }
  throw new Error(`Timed out waiting for: ${expression}`);
}

async function screenshot(name) {
  // A discarded capture flushes pending frames and CSS transitions in mobile emulation,
  // where requestAnimationFrame promises can stay paused until a paint is requested.
  await cdp.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: false,
  });
  await delay(260);
  const result = await cdp.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: false,
  });
  const file = path.join(OUT, `${name}.png`);
  await writeFile(file, Buffer.from(result.data, "base64"));
  return file;
}

async function rectOf(selector) {
  return evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height };
  })()`);
}

async function click(selector) {
  const ok = await evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return false;
    el.click();
    return true;
  })()`);
  if (!ok) throw new Error(`Cannot click missing element: ${selector}`);
}

async function mouseMove(x, y) {
  await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y, button: "none", buttons: 0 });
}

async function mouseHold(selector, ms) {
  const rect = await rectOf(selector);
  if (!rect) throw new Error(`Cannot hold missing element: ${selector}`);
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  await mouseMove(x, y);
  await cdp.send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    x,
    y,
    button: "left",
    buttons: 1,
    clickCount: 1,
  });
  await delay(ms);
  await cdp.send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    x,
    y,
    button: "left",
    buttons: 0,
    clickCount: 1,
  });
}

async function pointerHold(selector, ms) {
  const dispatch = async (type) => {
    const isDown = type === "pointerdown";
    const ok = await evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return false;
      el.dispatchEvent(new PointerEvent(${JSON.stringify(type)}, {
        bubbles: true,
        cancelable: true,
        pointerId: 7,
        pointerType: "touch",
        isPrimary: true,
        button: ${isDown ? 0 : -1},
        buttons: ${isDown ? 1 : 0}
      }));
      return true;
    })()`);
    if (!ok) throw new Error(`Cannot pointer-${type} missing element: ${selector}`);
  };

  await dispatch("pointerdown");
  const started = Date.now();
  while (Date.now() - started < ms) {
    // Headless mobile emulation only advances requestAnimationFrame when a frame is requested.
    await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
    await delay(45);
  }
  await dispatch("pointerup");
}

async function pressKey(key, code, keyCode) {
  await cdp.send("Input.dispatchKeyEvent", {
    type: "rawKeyDown",
    key,
    code,
    windowsVirtualKeyCode: keyCode,
    nativeVirtualKeyCode: keyCode,
  });
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyUp",
    key,
    code,
    windowsVirtualKeyCode: keyCode,
    nativeVirtualKeyCode: keyCode,
  });
}

async function setRange(selector, value) {
  const ok = await evaluate(`(() => {
    const input = document.querySelector(${JSON.stringify(selector)});
    if (!input) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    setter.call(input, ${JSON.stringify(String(value))});
    input.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  })()`);
  if (!ok) throw new Error(`Cannot set range: ${selector}`);
}

async function configureViewport({ width, height, mobile = false, reducedMotion = "no-preference" }) {
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile,
    screenWidth: width,
    screenHeight: height,
    screenOrientation: { type: "portraitPrimary", angle: 0 },
  });
  await cdp.send("Emulation.setTouchEmulationEnabled", {
    enabled: mobile,
    maxTouchPoints: mobile ? 5 : 1,
  });
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: reducedMotion }],
  });
}

async function navigateFresh() {
  await cdp.send("Page.navigate", { url: ORIGIN });
  await waitFor(`document.readyState === "complete"`);
  await evaluate(`localStorage.clear()`);
  await cdp.send("Page.reload", { ignoreCache: true });
  await waitFor(`document.readyState === "complete" && document.querySelector("#startUpdate")`);
  await delay(320);
}

function report(name, pass, detail = "") {
  console.log(`${pass ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
}

const results = [];
function check(name, pass, detail = "") {
  results.push({ name, pass: Boolean(pass), detail });
  report(name, Boolean(pass), detail);
}

async function assertNoHorizontalOverflow(label) {
  const metrics = await evaluate(`({
    innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: document.body.scrollWidth
  })`);
  check(
    `${label} has no horizontal overflow`,
    metrics.scrollWidth <= metrics.innerWidth + 1 && metrics.bodyScrollWidth <= metrics.innerWidth + 1,
    `viewport=${metrics.innerWidth}, document=${metrics.scrollWidth}, body=${metrics.bodyScrollWidth}`,
  );
}

async function auditAccessibleNames(label) {
  const audit = await evaluate(`(() => {
    const unnamedButtons = [...document.querySelectorAll("button")].filter((button) => {
      const aria = button.getAttribute("aria-label");
      return !(aria && aria.trim()) && !(button.textContent || "").trim();
    });
    const headings = [...document.querySelectorAll("h1, h2, h3")].map((node) => node.tagName);
    const range = document.querySelector("input[type=range]");
    return {
      unnamed: unnamedButtons.length,
      h1Count: headings.filter((tag) => tag === "H1").length,
      rangeHasLabel: range ? range.labels.length > 0 : true,
    };
  })()`);
  check(`${label} buttons all have accessible names`, audit.unnamed === 0, `unnamed=${audit.unnamed}`);
  check(`${label} has exactly one h1`, audit.h1Count === 1, `h1=${audit.h1Count}`);
  check(`${label} range is programmatically labeled`, audit.rangeHasLabel);
}

async function runDesktopJourney() {
  await configureViewport({ width: 1440, height: 1000, mobile: false });
  await navigateFresh();

  const herName = await evaluate(`document.querySelector("[data-her-name]").textContent.trim()`);
  const storageKey = await evaluate(`document.querySelector("#app").dataset.storageKey`);

  check("desktop intro is visible with six update patches", await evaluate(`document.querySelector("#app").dataset.phase === "intro" && document.querySelector("#startUpdate") !== null && document.querySelectorAll(".patch-item").length === 6`));
  check("intro uses personalized name", await evaluate(`document.querySelector("#stageHeading")?.textContent.includes(${JSON.stringify(herName)})`), herName);
  await assertNoHorizontalOverflow("desktop intro");
  await auditAccessibleNames("desktop intro");
  await screenshot("desktop-01-intro");

  await mouseMove(300, 360);
  await delay(280);
  const eyeFollow = await evaluate(`document.querySelector(".mascot-eyes")?.style.transform || ""`);
  check("mascot eyes respond to pointer", eyeFollow.includes("translate("), eyeFollow);

  await click("#startUpdate");
  await waitFor(`document.querySelector("#hugButton")`);
  await delay(260);
  check("patch 1 opens with hug interaction", await evaluate(`document.querySelector("#sysStatus").textContent.includes("正在安装补丁 1 / 6")`));
  check("rail marks patch 1 active", await evaluate(`document.querySelector('[data-patch="0"]').dataset.state === "active"`));
  await screenshot("desktop-02-hug");

  await mouseHold("#hugButton", 300);
  await delay(330);
  check("releasing a short hug resets the charge", await evaluate(`!document.querySelector("#hugButton").classList.contains("is-complete") && Number(document.querySelector("#updateProgress").getAttribute("aria-valuenow")) === 0`));

  await mouseHold("#hugButton", 1120);
  await waitFor(`document.querySelector("#hugButton")?.classList.contains("is-complete")`);
  check("holding completes patch 1", await evaluate(`document.querySelector("#updateProgress").getAttribute("aria-valuenow") === "17" && document.querySelector("#hugButton").disabled`));

  await waitFor(`document.querySelector("#nextPatchButton")`);
  await delay(100);
  check("completed patch offers a user-paced continue action", await evaluate(`document.querySelector("#nextPatchButton").textContent.includes("继续下一项") && document.querySelector("#likeButton") === null`));
  check("continue action receives keyboard focus", (await evaluate(`document.activeElement?.id`)) === "nextPatchButton");
  await delay(1200);
  check("next patch does not auto-advance", await evaluate(`document.querySelector("#likeButton") === null && document.querySelector("#hugButton")?.classList.contains("is-complete")`));

  await cdp.send("Page.reload", { ignoreCache: true });
  await waitFor(`document.querySelector("#resumeUpdate") && document.querySelector("#app").dataset.phase === "intro"`);
  await delay(260);
  check(
    "mid-progress reload offers resume and preserves checkpoint",
    await evaluate(`document.querySelector("#stageHeading").textContent.includes("接着上次继续") && document.querySelector("#sysStatus").textContent.includes("1 / 6") && document.querySelector("#updateProgress").getAttribute("aria-valuenow") === "17"`),
  );
  await click("#resumeUpdate");
  await waitFor(`document.querySelector("#likeButton")`);
  await delay(280);
  check("resume continues at the like patch with progress intact", await evaluate(`document.querySelector("#updateProgress").getAttribute("aria-valuenow") === "17" && document.querySelector('[data-patch="1"]').dataset.state === "active"`));
  check("new stage focus moves to its primary control", (await evaluate(`document.activeElement?.id`)) === "likeButton");
  await screenshot("desktop-03-like");

  await click("#likeButton");
  await delay(70);
  await click("#likeButton");
  await delay(70);
  await click("#likeButton");
  await waitFor(`document.querySelector("#likeButton")?.disabled`);
  check(
    "three taps fill all hearts",
    await evaluate(`document.querySelectorAll(".heart-token.is-filled").length === 3 && document.querySelector("#likeCount").textContent.trim() === "3 / 3"`),
  );
  check("like patch advances progress to 33%", await evaluate(`document.querySelector("#updateProgress").getAttribute("aria-valuenow") === "33"`));

  await waitFor(`document.querySelector("#nextPatchButton")`);
  await click("#nextPatchButton");
  await waitFor(`document.querySelector("#openPatchMemories")`);
  await delay(280);
  check("like patch enters the memory patch next", await evaluate(`document.querySelector("#updateProgress").getAttribute("aria-valuenow") === "33" && document.querySelector('[data-patch="2"]').dataset.state === "active"`));

  await click("#openPatchMemories");
  await waitFor(`document.querySelector("#memoryDialog").open`);
  await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await waitFor(`document.querySelector("#memoryDialog").classList.contains("is-visible")`);
  await delay(300);
  check(
    "memory patch opens gallery and completes without viewing every photo",
    await evaluate(`document.querySelector("#updateProgress").getAttribute("aria-valuenow") === "50" && !document.querySelector("#memoryDialogFooter").hidden && document.querySelector("#nextFromMemories").disabled === false && document.querySelector("#memoryCounter").textContent === "01 / 17"`),
  );
  await screenshot("desktop-03-memory-patch");
  await click("#nextFromMemories");
  await waitFor(`!document.querySelector("#memoryDialog").open && document.querySelector("#shineRange")`);
  await delay(280);
  check("memory gallery CTA enters the smile patch directly", await evaluate(`document.querySelector("#updateProgress").getAttribute("aria-valuenow") === "50" && document.querySelector('[data-patch="3"]').dataset.state === "active"`));
  await auditAccessibleNames("desktop shine stage");
  await screenshot("desktop-04-shine");

  await setRange("#shineRange", 70);
  check(
    "range updates readout, fill, and energy tier",
    await evaluate(`document.querySelector("#shineValue").textContent === "70%" && document.querySelector("#shineFill").style.transform.includes("scaleX") && document.querySelector("#shineControl").dataset.energy === "high"`),
  );
  await setRange("#shineRange", 100);
  await waitFor(`document.querySelector("#shineControl")?.classList.contains("is-bright")`);
  check("reaching 100% completes smile patch", await evaluate(`document.querySelector("#updateProgress").getAttribute("aria-valuenow") === "67" && document.querySelector("#shineRange").disabled`));

  await waitFor(`document.querySelector("#nextPatchButton")`);
  await click("#nextPatchButton");
  await waitFor(`document.querySelector('[data-tidy-close="0"]')`);
  await delay(280);
  const tidyOpen = await evaluate(`(() => {
    const desk = document.querySelector("#tidyDesk").getBoundingClientRect();
    return {
      progress: document.querySelector("#updateProgress").getAttribute("aria-valuenow"),
      active: document.querySelector('[data-patch="4"]').dataset.state,
      closes: document.querySelectorAll("[data-tidy-close]").length,
      focus: document.activeElement?.dataset.tidyClose,
      desk: { width: desk.width, height: desk.height }
    };
  })()`);
  check(
    "tidy patch opens as a mini desktop with three pressure windows",
    tidyOpen.progress === "67" && tidyOpen.active === "active" && tidyOpen.closes === 3 && tidyOpen.focus === "0" && tidyOpen.desk.width >= 760 && tidyOpen.desk.height >= 340,
    JSON.stringify(tidyOpen),
  );
  await screenshot("desktop-05-tidy-open");
  await click('[data-tidy-close="0"]');
  await delay(90);
  check(
    "minimizing the first window lowers memory use and advances focus",
    await evaluate(`document.querySelectorAll(".tidy-window.is-minimized").length === 1 && document.querySelector("#tidyMemoryLabel").textContent === "内存被占了 48%" && document.activeElement?.dataset.tidyClose === "1"`),
  );
  await click('[data-tidy-close="1"]');
  await delay(90);
  await click('[data-tidy-close="2"]');
  await waitFor(`document.querySelector("#tidyDesk")?.classList.contains("is-clear")`);
  await delay(430);
  const tidyClear = await evaluate(`(() => {
    const desk = document.querySelector("#tidyDesk").getBoundingClientRect();
    const happy = document.querySelector("#tidyHappyWindow").getBoundingClientRect();
    const taskbar = document.querySelector(".tidy-taskbar").getBoundingClientRect();
    return {
      hidden: document.querySelectorAll("[data-tidy-window][aria-hidden='true']").length,
      memory: document.querySelector("#tidyMemoryLabel").textContent,
      progress: document.querySelector("#updateProgress").getAttribute("aria-valuenow"),
      happy: { width: happy.width, height: happy.height, top: happy.top, bottom: happy.bottom },
      desk: { width: desk.width, height: desk.height, top: desk.top },
      taskbarTop: taskbar.top
    };
  })()`);
  check(
    "minimizing all three windows maximizes the happy window over the desktop",
    tidyClear.hidden === 3 &&
      tidyClear.memory === "留给快乐 100%" &&
      tidyClear.progress === "83" &&
      tidyClear.happy.width >= tidyClear.desk.width - 8 &&
      tidyClear.happy.height >= tidyClear.desk.height - 48 &&
      Math.abs(tidyClear.happy.top - tidyClear.desk.top) <= 4 &&
      Math.abs(tidyClear.happy.bottom - tidyClear.taskbarTop) <= 4,
    JSON.stringify(tidyClear),
  );
  await screenshot("desktop-05-tidy-clear");
  await waitFor(`document.querySelector("#nextPatchButton")`);
  await click("#nextPatchButton");
  await waitFor(`document.querySelector("#wishButton")`);
  await delay(280);
  await screenshot("desktop-05-wish-lit");
  const wishArmed = await evaluate(`(() => {
    const before = {
      buttonDisabled: document.querySelector("#wishButton").disabled,
      options: document.querySelectorAll('input[name="wishChoice"]').length,
      patchMode: document.querySelector("#app").dataset.patch,
      receiptHidden: document.querySelector("#wishReceipt").hidden
    };
    const radio = document.querySelector('input[name="wishChoice"][value="好运常伴"]');
    radio.focus();
    radio.click();
    return {
      before,
      after: {
        checked: radio.checked,
        buttonDisabled: document.querySelector("#wishButton").disabled,
        buttonLabel: document.querySelector("#wishButtonLabel").textContent,
        ribbon: document.querySelector("#wishRibbon").textContent,
        armed: document.querySelector("#wishScene").classList.contains("has-wish")
      }
    };
  })()`);
  check(
    "wish patch starts in launch-console mode and requires choosing a wish star",
    wishArmed.before.buttonDisabled &&
      wishArmed.before.options === 3 &&
      wishArmed.before.patchMode === "wish" &&
      wishArmed.before.receiptHidden &&
      wishArmed.after.checked &&
      !wishArmed.after.buttonDisabled &&
      wishArmed.after.armed &&
      wishArmed.after.buttonLabel.includes("发射愿望"),
    JSON.stringify(wishArmed),
  );
  await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await delay(180);
  await screenshot("desktop-05-wish-armed");
  const swipeResult = await evaluate(`(() => {
    const scene = document.querySelector("#wishScene");
    const flames = [...document.querySelectorAll(".wish-flame")];
    const fire = (type, x, y) => scene.dispatchEvent(new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 17,
      pointerType: "touch",
      isPrimary: true,
      clientX: x,
      clientY: y,
      button: type === "pointerdown" ? 0 : -1,
      buttons: type === "pointerup" ? 0 : 1
    }));
    flames.slice(0, 2).forEach((flame) => {
      const rect = flame.getBoundingClientRect();
      fire("pointermove", rect.left + rect.width / 2, rect.top + rect.height / 2);
    });
    const first = flames[0].getBoundingClientRect();
    fire("pointerdown", first.left + first.width / 2, first.top + first.height / 2);
    const second = flames[1].getBoundingClientRect();
    fire("pointermove", second.left + second.width / 2, second.top + second.height / 2);
    fire("pointerup", second.left + second.width / 2, second.top + second.height / 2);
    return {
      out: document.querySelectorAll(".wish-candle.is-out").length,
      hint: document.querySelector("#wishHint").textContent,
      progress: document.querySelector("#updateProgress").getAttribute("aria-valuenow")
    };
  })()`);
  check(
    "swiping across candle flames extinguishes them one by one",
    swipeResult.out === 2 && swipeResult.hint.includes("还剩 1 簇") && swipeResult.progress === "83",
    JSON.stringify(swipeResult),
  );
  await click("#wishButton");
  await waitFor(`document.querySelector("#wishScene")?.classList.contains("is-wished")`);
  check(
    "wish button finishes remaining candles and announces completion",
    await evaluate(`document.querySelectorAll(".wish-candle.is-out").length === 3 && document.querySelector("#wishButton").disabled && document.querySelector("#wishButtonLabel").textContent === "愿望已升空" && !document.querySelector("#wishReceipt").hidden && document.querySelector("#wishReceiptTitle").textContent === "好运常伴" && document.querySelector("#updateProgress").getAttribute("aria-valuenow") === "100"`),
  );
  await screenshot("desktop-05-wish-done");

  await waitFor(`document.querySelector("#nextPatchButton")`);
  check("wish result stays visible before restart", await evaluate(`document.querySelector("#restartButton") === null && document.querySelector("#nextPatchButton").textContent.includes("去重启")`));
  await click("#nextPatchButton");
  await waitFor(`document.querySelector("#restartButton")`);
  await delay(280);
  check("all six patches are marked done", await evaluate(`document.querySelectorAll('.patch-item[data-state="done"]').length === 6 && document.querySelector("#railCounter").textContent.trim() === "6 / 6"`));
  await screenshot("desktop-06-ready");

  await click("#restartButton");
  check("reboot curtain appears", await evaluate(`document.querySelector("#rebootCurtain").classList.contains("is-visible") && document.querySelector("#rebootCurtain").getAttribute("aria-hidden") === "false"`));
  await waitFor(`document.querySelector("#app").dataset.phase === "finale" && document.querySelector("#finaleTitle")`, 3000);
  await delay(160);
  check("finale has celebratory confetti", (await evaluate(`document.querySelectorAll(".confetti-piece").length`)) === 40);
  check(
    "completion is persisted with versioned state",
    await evaluate(`(() => { const value = JSON.parse(localStorage.getItem(${JSON.stringify(storageKey)})); return value.version === 4 && value.phase === "finale" && value.completedCount === 6 && value.wishChoice === "好运常伴"; })()`),
  );
  await assertNoHorizontalOverflow("desktop finale");
  await auditAccessibleNames("desktop finale");
  await screenshot("desktop-07-finale-confetti");

  await delay(1900);
  check("confetti cleans itself up", (await evaluate(`document.querySelectorAll(".confetti-piece").length`)) === 0);
  await screenshot("desktop-08-finale");

  await evaluate(`document.querySelector('.installed-chip[data-revisit="0"]').focus(); document.querySelector('.installed-chip[data-revisit="0"]').click();`);
  await waitFor(`document.querySelector("#patchLogDialog").open`);
  check(
    "installed badge opens its patch log",
    await evaluate(`document.querySelector("#logDialogTitle").textContent === "抱抱修复" && document.querySelector("#logDialogLead").textContent.length > 10 && document.querySelector("#patchLogDialog").matches(":modal")`),
  );
  await pressKey("Escape", "Escape", 27);
  await waitFor(`!document.querySelector("#patchLogDialog").open`);
  check("patch log returns focus to its badge", (await evaluate(`document.activeElement?.dataset.revisit`)) === "0");

  await evaluate(`document.querySelector('.installed-chip[data-revisit="5"]').focus(); document.querySelector('.installed-chip[data-revisit="5"]').click();`);
  await waitFor(`document.querySelector("#patchLogDialog").open`);
  check(
    "wish installation log remembers the chosen wish",
    await evaluate(`document.querySelector("#logDialogTitle").textContent === "许愿吹蜡烛" && document.querySelector("#logDialogLead").textContent.includes("「好运常伴」")`),
  );
  await pressKey("Escape", "Escape", 27);
  await waitFor(`!document.querySelector("#patchLogDialog").open`);

  await evaluate(`document.querySelector("#openMemories").focus(); document.querySelector("#openMemories").click();`);
  await waitFor(`document.querySelector("#memoryDialog").open`);
  await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await waitFor(`document.querySelector("#memoryDialog").classList.contains("is-visible")`);
  const memoryInitial = await evaluate(`(() => {
    const image = document.querySelector("#memoryImage");
    return {
      modal: document.querySelector("#memoryDialog").matches(":modal"),
      thumbs: document.querySelectorAll(".memory-thumb").length,
      counter: document.querySelector("#memoryCounter").textContent,
      title: document.querySelector("#memoryTitle").textContent,
      src: image.getAttribute("src"),
      loaded: image.complete && image.naturalWidth > 0,
      footerHidden: document.querySelector("#memoryDialogFooter").hidden,
      orientation: document.querySelector("#memoryPhotoFrame").dataset.orientation,
      filmstripScrolls: document.querySelector("#memoryFilmstrip").scrollWidth > document.querySelector("#memoryFilmstrip").clientWidth + 20,
      thumbFit: getComputedStyle(document.querySelector(".memory-thumb img")).objectFit
    };
  })()`);
  check(
    "photo memory dialog opens with first memory and thumbnails",
    memoryInitial.modal && memoryInitial.thumbs === 17 && memoryInitial.counter === "01 / 17" && memoryInitial.loaded && memoryInitial.src.includes("01.jpg") && memoryInitial.footerHidden && memoryInitial.filmstripScrolls && memoryInitial.thumbFit === "contain",
    JSON.stringify(memoryInitial),
  );
  await screenshot("desktop-12-memory");

  const actualMemoryFits = [];
  for (let index = 0; index < 17; index += 1) {
    await evaluate(`document.querySelector('.memory-thumb[data-memory-index="${index}"]').click()`);
    const sequence = String(index + 1).padStart(2, "0");
    await waitFor(`document.querySelector("#memoryCounter").textContent.startsWith("${sequence} /")`);
    await waitFor(`(() => {
      const image = document.querySelector("#memoryImage");
      const frame = document.querySelector("#memoryPhotoFrame");
      if (!image.complete || !image.naturalWidth) return false;
      const frameRect = frame.getBoundingClientRect();
      return frameRect.width > 0 && frameRect.height > 0 && Math.abs(frameRect.width / frameRect.height - image.naturalWidth / image.naturalHeight) < 0.03;
    })()`);
    actualMemoryFits.push(
      await evaluate(`(() => {
        const image = document.querySelector("#memoryImage");
        const frame = document.querySelector("#memoryPhotoFrame");
        const rect = frame.getBoundingClientRect();
        return {
          sequence: "${sequence}",
          natural: image.naturalWidth + "x" + image.naturalHeight,
          frame: Math.round(rect.width) + "x" + Math.round(rect.height),
          orientation: frame.dataset.orientation
        };
      })()`),
    );
  }
  check(
    "every configured photo matches its rendered frame ratio",
    actualMemoryFits.length === 17,
    actualMemoryFits.map((item) => `${item.sequence}:${item.natural}→${item.frame}`).join(" | "),
  );
  check(
    "memories 05 and 06 are stored and rendered upright as portrait photos",
    ["05", "06"].every((sequence) => {
      const memory = actualMemoryFits.find((item) => item.sequence === sequence);
      return memory?.orientation === "portrait" && Number(memory.natural.split("x")[1]) > Number(memory.natural.split("x")[0]);
    }),
    ["05", "06"].map((sequence) => {
      const memory = actualMemoryFits.find((item) => item.sequence === sequence);
      return `${sequence}:${memory?.natural}`;
    }).join(" | "),
  );
  await evaluate(`document.querySelector('.memory-thumb[data-memory-index="8"]').click()`);
  await waitFor(`document.querySelector("#memoryCounter").textContent.startsWith("09 /")`);
  await screenshot("desktop-13-memory-portrait");
  await evaluate(`document.querySelector('.memory-thumb[data-memory-index="0"]').click()`);
  await waitFor(`document.querySelector("#memoryCounter").textContent.startsWith("01 /")`);

  await evaluate(`document.querySelector("#memoryImage").src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='720' height='1280'%3E%3Crect width='720' height='1280' fill='%23f06955'/%3E%3C/svg%3E"`);
  await waitFor(`document.querySelector("#memoryPhotoFrame").dataset.orientation === "portrait"`);
  const portraitFit = await evaluate(`(() => {
    const frame = document.querySelector("#memoryPhotoFrame");
    const rect = frame.getBoundingClientRect();
    return { orientation: frame.dataset.orientation, ratio: rect.width / rect.height, height: rect.height };
  })()`);
  check(
    "9:16 portrait photo fits the gallery frame without cropping",
    portraitFit.orientation === "portrait" && Math.abs(portraitFit.ratio - 9 / 16) < 0.03 && portraitFit.height >= 510,
    JSON.stringify(portraitFit),
  );
  await evaluate(`document.querySelector("#memoryImage").src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1280' height='720'%3E%3Crect width='1280' height='720' fill='%2396d9c2'/%3E%3C/svg%3E"`);
  await waitFor(`document.querySelector("#memoryPhotoFrame").dataset.orientation === "landscape"`);
  const landscapeFit = await evaluate(`(() => {
    const frame = document.querySelector("#memoryPhotoFrame");
    const rect = frame.getBoundingClientRect();
    return { orientation: frame.dataset.orientation, ratio: rect.width / rect.height };
  })()`);
  check(
    "16:9 landscape photo fits the gallery frame without cropping",
    landscapeFit.orientation === "landscape" && Math.abs(landscapeFit.ratio - 16 / 9) < 0.03,
    JSON.stringify(landscapeFit),
  );

  await pressKey("ArrowRight", "ArrowRight", 39);
  await delay(120);
  check(
    "ArrowRight advances memory and updates live caption",
    await evaluate(`document.querySelector("#memoryCounter").textContent === "02 / 17" && document.querySelector("#memoryTitle").textContent.includes("日常") && document.querySelector('.memory-thumb[data-memory-index="1"]').classList.contains("is-active")`),
  );
  await pressKey("End", "End", 35);
  await delay(100);
  check("End jumps to the last memory", await evaluate(`document.querySelector("#memoryCounter").textContent === "17 / 17"`));
  await evaluate(`(() => {
    const frame = document.querySelector("#memoryPhotoFrame");
    frame.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 9, pointerType: "touch", clientX: 320, clientY: 300, button: 0 }));
    frame.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 9, pointerType: "touch", clientX: 210, clientY: 304, button: 0 }));
  })()`);
  await delay(100);
  check("swiping left wraps to the first memory", await evaluate(`document.querySelector("#memoryCounter").textContent === "01 / 17"`));
  await evaluate(`document.querySelector('.memory-thumb[data-memory-index="2"]').click()`);
  await delay(100);
  check(
    "thumbnail selects its memory",
    await evaluate(`document.querySelector("#memoryCounter").textContent === "03 / 17" && document.querySelector("#memoryTitle").textContent.includes("认真记下")`),
  );
  await pressKey("Escape", "Escape", 27);
  await waitFor(`!document.querySelector("#memoryDialog").open && !document.documentElement.classList.contains("has-dialog")`);
  await delay(100);
  check("closing memory returns focus to its trigger", (await evaluate(`document.activeElement?.id`)) === "openMemories");

  await click("#drawCoupon");
  await delay(300);
  const firstCouponId = await evaluate(`document.querySelector(".coupon-ticket").dataset.couponId`);
  check(
    "coupon machine reveals a privilege and updates count",
    await evaluate(`Boolean(${JSON.stringify(firstCouponId)}) && document.querySelector(".coupon-ticket").textContent.length > 20 && document.querySelector("#couponCount").textContent.includes("已领取 1 张")`),
  );
  check("coupon button changes its next action", await evaluate(`document.querySelector("#drawCouponLabel").textContent === "再抽一张"`));
  await screenshot("desktop-09-coupon");

  for (let index = 0; index < 5; index += 1) {
    await click("#drawCoupon");
    await delay(90);
  }
  const drawnCoupons = await evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(storageKey)})).drawnCoupons`);
  check("six draws form a shuffled deck without repeats", Array.isArray(drawnCoupons) && new Set(drawnCoupons).size === 6, (drawnCoupons || []).join(","));
  check("coupon count reaches six and persists", await evaluate(`document.querySelector("#couponCount").textContent.includes("已领取 6 张")`));
  const lastCouponId = drawnCoupons[drawnCoupons.length - 1];

  await evaluate(`document.querySelector("#openLetter").focus(); document.querySelector("#openLetter").click();`);
  await waitFor(`document.querySelector("#letterDialog").open`);
  await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await waitFor(`document.querySelector("#letterDialog").open && document.querySelector("#letterDialog").classList.contains("is-visible")`);
  await delay(80);
  check("letter dialog opens as a native modal", await evaluate(`document.querySelector("#letterDialog").matches(":modal")`));
  check("letter dialog focuses its close control", (await evaluate(`document.activeElement?.getAttribute("aria-label")`)) === "关闭这封信");
  await screenshot("desktop-10-letter");
  await pressKey("Escape", "Escape", 27);
  await waitFor(`!document.querySelector("#letterDialog").open && !document.documentElement.classList.contains("has-dialog")`);
  await delay(100);
  check("Escape closes letter and restores focus", (await evaluate(`document.activeElement?.id`)) === "openLetter");
  const lockState = await evaluate(`({
    hasDialog: document.documentElement.classList.contains("has-dialog"),
    htmlClass: document.documentElement.className,
    dialogOpen: document.querySelector("#letterDialog").open,
    dialogClass: document.querySelector("#letterDialog").className
  })`);
  check("background scroll lock is released", !lockState.hasDialog, JSON.stringify(lockState));

  await evaluate(`(() => {
    window.__oscCount = 0;
    const proto = window.AudioContext?.prototype;
    if (proto?.createOscillator && !window.__origCreateOscillator) {
      window.__origCreateOscillator = proto.createOscillator;
      proto.createOscillator = function () {
        window.__oscCount += 1;
        return window.__origCreateOscillator.call(this);
      };
    }
  })()`);
  await click("#soundToggle");
  await delay(170);
  const playingCount = await evaluate(`window.__oscCount`);
  check(
    "sound toggle starts synthesized background music",
    await evaluate(`document.querySelector("#soundToggle").getAttribute("aria-pressed") === "true" && document.querySelector("#soundLabel").textContent === "音乐开" && document.querySelector("#soundToggle").getAttribute("aria-label") === "关闭背景音乐"`) && playingCount > 4,
    `oscillators=${playingCount}`,
  );
  await delay(240);
  const continuedCount = await evaluate(`window.__oscCount`);
  check("background music keeps scheduling notes", continuedCount > playingCount, `${playingCount} → ${continuedCount}`);
  await click("#soundToggle");
  await delay(180);
  const stoppedCount = await evaluate(`window.__oscCount`);
  await delay(280);
  const stoppedLater = await evaluate(`window.__oscCount`);
  check(
    "sound can be muted and music stops scheduling",
    await evaluate(`document.querySelector("#soundToggle").getAttribute("aria-pressed") === "false" && document.querySelector("#soundLabel").textContent === "音乐关"`) && stoppedLater === stoppedCount,
    `${stoppedCount} → ${stoppedLater}`,
  );

  await cdp.send("Page.reload", { ignoreCache: true });
  await waitFor(`document.querySelector("#app").dataset.phase === "finale" && document.querySelector("#finaleTitle")`);
  check(
    "reload restores birthday desktop and drawn coupons",
    await evaluate(`document.querySelector("#finaleTitle").textContent.includes(${JSON.stringify(herName)}) && document.querySelectorAll(".confetti-piece").length === 0 && document.querySelector("#couponCount").textContent.includes("已领取 6 张") && document.querySelector(".coupon-ticket")?.dataset.couponId === ${JSON.stringify(lastCouponId)}`),
  );

  await click("#replayExperience");
  await waitFor(`document.querySelector("#replayDialog").open`);
  check("replay asks for confirmation before clearing progress", await evaluate(`document.querySelector("#replayDialog").matches(":modal") && document.activeElement?.classList.contains("confirm-cancel")`));
  await click(".confirm-cancel");
  await waitFor(`!document.querySelector("#replayDialog").open`);
  check(
    "cancel keeps completed state and coupons",
    await evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(storageKey)})).phase === "finale" && document.querySelectorAll(".coupon-ticket").length === 1`),
  );
  await click("#replayExperience");
  await waitFor(`document.querySelector("#replayDialog").open`);
  await click("#confirmReplay");
  await waitFor(`document.querySelector("#startUpdate")`);
  check("confirmed replay clears state and restores intro", await evaluate(`localStorage.getItem(${JSON.stringify(storageKey)}) === null && document.querySelector("#app").dataset.phase === "intro"`));
}

async function runMobileJourney() {
  await configureViewport({ width: 390, height: 844, mobile: true });
  await navigateFresh();
  await assertNoHorizontalOverflow("mobile intro");
  const introLayout = await evaluate(`(() => {
    const read = (selector) => {
      const rect = document.querySelector(selector).getBoundingClientRect();
      return { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right, width: rect.width, height: rect.height };
    };
    return { action: read("#startUpdate"), companion: read(".companion"), mascot: read(".companion .mascot-frame") };
  })()`);
  const introRect = introLayout.action;
  check("mobile primary action fits viewport", introRect && introRect.left >= 0 && introRect.right <= 390, introRect ? `${introRect.left.toFixed(1)}–${introRect.right.toFixed(1)}` : "missing");
  check("mobile primary action is at least 44px tall", introRect && introRect.height >= 44, `${introRect?.height.toFixed(1)}px`);
  check(
    "mobile intro keeps assistant and primary action above the fold",
    introLayout.companion.bottom <= 844 && introLayout.action.bottom <= 844 && introLayout.mascot.height > 60 && introLayout.companion.height < 150,
    `assistant=${introLayout.companion.bottom.toFixed(0)}px, action=${introLayout.action.bottom.toFixed(0)}px, height=${introLayout.companion.height.toFixed(0)}px`,
  );
  await screenshot("mobile-01-intro");

  await click("#startUpdate");
  await waitFor(`document.querySelector("#hugButton")`);
  await delay(260);
  await assertNoHorizontalOverflow("mobile patch 1");
  const mobileHugLayout = await evaluate(`(() => {
    const companion = document.querySelector(".companion").getBoundingClientRect();
    const action = document.querySelector("#hugButton").getBoundingClientRect();
    return { companionBottom: companion.bottom, actionTop: action.top, actionBottom: action.bottom };
  })()`);
  check(
    "mobile hug keeps assistant and hold control visible together",
    mobileHugLayout.companionBottom <= 844 && mobileHugLayout.actionTop <= 844 && mobileHugLayout.actionBottom <= 844,
    `assistant=${mobileHugLayout.companionBottom.toFixed(0)}px, action=${mobileHugLayout.actionBottom.toFixed(0)}px`,
  );
  await screenshot("mobile-02-hug");

  await pointerHold("#hugButton", 1120);
  await waitFor(`document.querySelector("#nextPatchButton")`);
  await click("#nextPatchButton");
  await waitFor(`document.querySelector("#likeButton")`);
  await delay(220);
  await click("#likeButton");
  await delay(70);
  await click("#likeButton");
  await delay(70);
  await click("#likeButton");
  await waitFor(`document.querySelector("#nextPatchButton")`);
  await click("#nextPatchButton");
  await waitFor(`document.querySelector("#openPatchMemories")`);
  await delay(160);
  await click("#openPatchMemories");
  await waitFor(`document.querySelector("#memoryDialog").open`);
  await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await waitFor(`document.querySelector("#memoryDialog").classList.contains("is-visible")`);
  await delay(300);
  const mobilePatchMemory = await evaluate(`(() => {
    const footer = document.querySelector("#memoryDialogFooter");
    const next = document.querySelector("#nextFromMemories");
    const rect = next.getBoundingClientRect();
    return {
      footerVisible: !footer.hidden,
      label: next.textContent.trim(),
      counter: document.querySelector("#memoryCounter").textContent,
      nextHeight: rect.height,
      progress: document.querySelector("#updateProgress").getAttribute("aria-valuenow")
    };
  })()`);
  check(
    "mobile memory patch can continue immediately without viewing every photo",
    mobilePatchMemory.footerVisible && mobilePatchMemory.label === "进入下一个补丁" && mobilePatchMemory.counter === "01 / 17" && mobilePatchMemory.nextHeight >= 44 && mobilePatchMemory.progress === "50",
    JSON.stringify(mobilePatchMemory),
  );
  await screenshot("mobile-04-memory-patch");
  await click("#closeMemories");
  await waitFor(`!document.querySelector("#memoryDialog").open && !document.documentElement.classList.contains("has-dialog") && document.querySelector("#nextPatchButton")`);
  check("closing memory patch early still leaves the next patch available", await evaluate(`!document.querySelector("#nextPatchButton").disabled && document.querySelector("#memoryCounter").textContent === "01 / 17"`));
  await click("#nextPatchButton");
  await waitFor(`document.querySelector("#shineRange")`);
  await delay(220);
  await setRange("#shineRange", 100);
  await waitFor(`document.querySelector("#nextPatchButton")`);
  await click("#nextPatchButton");
  await waitFor(`document.querySelector('[data-tidy-close="0"]')`);
  await delay(220);
  const mobileTidy = await evaluate(`(() => ({
    overflowX: document.documentElement.scrollWidth - innerWidth,
    buttons: [...document.querySelectorAll("[data-tidy-close]")].map((button) => {
      const rect = button.getBoundingClientRect();
      return { width: rect.width, height: rect.height };
    })
  }))()`);
  check(
    "mobile tidy patch fits the viewport with 44px minimize controls",
    mobileTidy.overflowX === 0 && mobileTidy.buttons.length === 3 && mobileTidy.buttons.every((rect) => rect.width >= 44 && rect.height >= 44),
    JSON.stringify(mobileTidy),
  );
  await screenshot("mobile-05-tidy-open");
  await click('[data-tidy-close="0"]');
  await delay(70);
  await click('[data-tidy-close="1"]');
  await delay(70);
  await click('[data-tidy-close="2"]');
  await waitFor(`document.querySelector("#tidyDesk")?.classList.contains("is-clear")`);
  await delay(430);
  const mobileTidyClear = await evaluate(`(() => {
    const desk = document.querySelector("#tidyDesk").getBoundingClientRect();
    const happy = document.querySelector("#tidyHappyWindow").getBoundingClientRect();
    const taskbar = document.querySelector(".tidy-taskbar").getBoundingClientRect();
    return {
      happy: { width: happy.width, height: happy.height, top: happy.top, bottom: happy.bottom },
      desk: { width: desk.width, height: desk.height, top: desk.top },
      taskbarTop: taskbar.top,
      overflowX: document.documentElement.scrollWidth - innerWidth
    };
  })()`);
  check(
    "mobile happy window maximizes cleanly over the mini desktop",
    mobileTidyClear.overflowX === 0 &&
      mobileTidyClear.happy.width >= mobileTidyClear.desk.width - 8 &&
      mobileTidyClear.happy.height >= mobileTidyClear.desk.height - 48 &&
      Math.abs(mobileTidyClear.happy.top - mobileTidyClear.desk.top) <= 4 &&
      Math.abs(mobileTidyClear.happy.bottom - mobileTidyClear.taskbarTop) <= 4,
    JSON.stringify(mobileTidyClear),
  );
  await screenshot("mobile-05-tidy-clear");
  await waitFor(`document.querySelector("#nextPatchButton")`);
  await click("#nextPatchButton");
  await waitFor(`document.querySelector("#wishButton")`);
  await delay(220);
  check(
    "mobile wish launch starts by asking for a wish star",
    await evaluate(`document.querySelector("#wishButton").disabled && document.querySelectorAll('input[name="wishChoice"]').length === 3 && !document.querySelector("#wishScene").classList.contains("has-wish")`),
  );
  await screenshot("mobile-06-wish-lit");
  await evaluate(`(() => {
    const radio = document.querySelector('input[name="wishChoice"][value="万事顺遂"]');
    radio.focus();
    radio.click();
  })()`);
  await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await delay(180);
  check(
    "mobile wish selection arms the launch button and wish payload",
    await evaluate(`!document.querySelector("#wishButton").disabled && document.querySelector("#wishScene").classList.contains("has-wish") && document.querySelector("#wishRibbon").textContent === "愿望星已装填"`),
  );
  await screenshot("mobile-06-wish-armed");
  await click("#wishButton");
  await waitFor(`document.querySelector("#wishScene")?.classList.contains("is-wished")`);
  await delay(80);
  check(
    "mobile wish completion reveals a personalized receipt",
    await evaluate(`!document.querySelector("#wishReceipt").hidden && document.querySelector("#wishReceiptTitle").textContent === "万事顺遂" && document.querySelector("#wishHint").textContent.includes("万事顺遂")`),
  );
  await screenshot("mobile-06-wish-done");
  await waitFor(`document.querySelector("#nextPatchButton")`);
  await click("#nextPatchButton");
  await waitFor(`document.querySelector("#restartButton")`);
  await click("#restartButton");
  await waitFor(`document.querySelector("#app").dataset.phase === "finale" && document.querySelector("#finaleTitle")`, 3000);
  await delay(1850);
  await assertNoHorizontalOverflow("mobile finale");

  const mobileMetrics = await evaluate(`(() => {
    const elements = [
      ...["#drawCoupon", "#openLetter", "#replayExperience", "#soundToggle"].map((selector) => ({ selector, el: document.querySelector(selector) })),
      ...[...document.querySelectorAll(".installed-chip")].map((el, index) => ({ selector: ".installed-chip:" + index, el }))
    ];
    return elements.map(({ selector, el }) => {
      const rect = el.getBoundingClientRect();
      return { selector, width: rect.width, height: rect.height, right: rect.right, left: rect.left };
    });
  })()`);
  check(
    "mobile finale controls fit and meet 44px touch targets",
    mobileMetrics.every((item) => item.left >= 0 && item.right <= 390 && item.height >= 44),
    mobileMetrics.map((item) => `${item.selector}:${item.width.toFixed(0)}×${item.height.toFixed(0)}`).join(", "),
  );
  await screenshot("mobile-04-finale");

  await click("#drawCoupon");
  await delay(280);
  await evaluate(`document.querySelector("#couponMachine").scrollIntoView({ block: "center" })`);
  await delay(160);
  await screenshot("mobile-05-coupon");
  await click("#openLetter");
  await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await waitFor(`document.querySelector("#letterDialog").open && document.querySelector("#letterDialog").classList.contains("is-visible")`);
  await delay(80);
  const dialogRect = await rectOf("#letterDialog");
  check("mobile letter dialog stays in viewport", dialogRect && dialogRect.left >= 0 && dialogRect.right <= 390 && dialogRect.height <= 844);
  await screenshot("mobile-06-letter");
  await pressKey("Escape", "Escape", 27);
  await waitFor(`!document.querySelector("#letterDialog").open && !document.documentElement.classList.contains("has-dialog")`);

  await evaluate(`document.querySelector("#openMemories").focus(); document.querySelector("#openMemories").click();`);
  await waitFor(`document.querySelector("#memoryDialog").open`);
  await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await waitFor(`document.querySelector("#memoryDialog").classList.contains("is-visible")`);
  await delay(300);
  const mobileMemory = await evaluate(`(() => {
    const dialog = document.querySelector("#memoryDialog").getBoundingClientRect();
    const image = document.querySelector("#memoryImage");
    const navs = [...document.querySelectorAll(".memory-nav")].map((el) => {
      const rect = el.getBoundingClientRect();
      return { width: rect.width, height: rect.height };
    });
    return {
      dialog: { left: dialog.left, right: dialog.right, top: dialog.top, bottom: dialog.bottom },
      navs,
      thumbs: document.querySelectorAll(".memory-thumb").length,
      filmstripScrolls: document.querySelector("#memoryFilmstrip").scrollWidth > document.querySelector("#memoryFilmstrip").clientWidth + 20,
      loaded: image.complete && image.naturalWidth > 0,
      counter: document.querySelector("#memoryCounter").textContent
    };
  })()`);
  check(
    "mobile memory gallery fits viewport with accessible controls",
    mobileMemory.dialog.left >= 0 && mobileMemory.dialog.right <= 390 && mobileMemory.dialog.top >= 0 && mobileMemory.dialog.bottom <= 844 && mobileMemory.thumbs === 17 && mobileMemory.filmstripScrolls && mobileMemory.loaded && mobileMemory.navs.every((rect) => rect.width >= 44 && rect.height >= 44),
    JSON.stringify(mobileMemory),
  );
  await screenshot("mobile-07-memory");
  await pressKey("Escape", "Escape", 27);
  await waitFor(`!document.querySelector("#memoryDialog").open && !document.documentElement.classList.contains("has-dialog")`);
}

async function runNarrowWishCheck() {
  await configureViewport({ width: 320, height: 568, mobile: true });
  await navigateFresh();
  const storageKey = await evaluate(`document.querySelector("#app").dataset.storageKey`);
  await evaluate(`localStorage.setItem(${JSON.stringify(storageKey)}, JSON.stringify({ version: 4, phase: "patchComplete", currentPatch: 4, completedCount: 5 }))`);
  await cdp.send("Page.reload", { ignoreCache: true });
  await waitFor(`document.querySelector("#resumeUpdate")`);
  await click("#resumeUpdate");
  await waitFor(`document.querySelector("#wishButton")`);
  await delay(220);
  const narrow = await evaluate(`(() => {
    const scene = document.querySelector("#wishScene").getBoundingClientRect();
    const options = [...document.querySelectorAll(".wish-option-face")].map((el) => {
      const rect = el.getBoundingClientRect();
      return { left: rect.left, right: rect.right, height: rect.height };
    });
    const button = document.querySelector("#wishButton").getBoundingClientRect();
    return {
      viewport: innerWidth,
      overflowX: document.documentElement.scrollWidth - innerWidth,
      scene: { left: scene.left, right: scene.right, width: scene.width },
      options,
      button: { left: button.left, right: button.right, height: button.height }
    };
  })()`);
  check(
    "320px wish launch layout has no overflow and keeps touch targets usable",
    narrow.overflowX === 0 &&
      narrow.options.length === 3 &&
      narrow.options.every((rect) => rect.left >= narrow.scene.left && rect.right <= narrow.scene.right && rect.height >= 44) &&
      narrow.button.left >= 0 &&
      narrow.button.right <= narrow.viewport &&
      narrow.button.height >= 44,
    JSON.stringify(narrow),
  );
  await screenshot("mobile-320-wish-lit");
  await evaluate(`document.querySelector('input[name="wishChoice"][value="好运常伴"]').click()`);
  await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await delay(180);
  await screenshot("mobile-320-wish-armed");
}

async function runCompactDesktopCheck() {
  await configureViewport({ width: 1440, height: 900, mobile: false });
  await navigateFresh();
  const storageKey = await evaluate(`document.querySelector("#app").dataset.storageKey`);
  await evaluate(`localStorage.setItem(${JSON.stringify(storageKey)}, JSON.stringify({ version: 4, phase: "finale", completedCount: 6, drawnCoupons: ["hug"], couponDeck: ["dessert", "boss"] }))`);
  await cdp.send("Page.reload", { ignoreCache: true });
  await waitFor(`document.querySelector("#app").dataset.phase === "finale" && document.querySelector("#finaleTitle")`);
  await delay(260);
  const rect = await rectOf(".finale-window");
  check(
    "compact 1440×900 birthday desktop fits the viewport",
    rect && rect.top >= 58 && rect.bottom <= 900,
    rect ? `top=${rect.top.toFixed(1)}, bottom=${rect.bottom.toFixed(1)}` : "missing",
  );
  check(
    "saved coupon collection is restored from structured progress",
    await evaluate(`document.querySelector(".coupon-ticket")?.dataset.couponId === "hug" && document.querySelector("#couponCount").textContent.includes("已领取 1 张")`),
  );
  await screenshot("desktop-11-compact-900");
}

async function runReducedMotionCheck() {
  await configureViewport({ width: 1280, height: 900, mobile: false, reducedMotion: "reduce" });
  await navigateFresh();
  const reduced = await evaluate(`({
    matches: matchMedia("(prefers-reduced-motion: reduce)").matches,
    confettiDisplay: getComputedStyle(document.querySelector("#confettiLayer")).display,
    stageTransition: getComputedStyle(document.querySelector(".stage-copy")).transitionProperty,
    memoryTransition: getComputedStyle(document.querySelector("#memoryDialog")).transitionProperty
  })`);
  check("reduced-motion media query is active", reduced.matches);
  check("reduced motion removes confetti movement", reduced.confettiDisplay === "none", reduced.confettiDisplay);
  check("reduced motion keeps gentle opacity feedback only", reduced.stageTransition === "opacity", reduced.stageTransition);
  check("reduced motion keeps memory dialog feedback opacity-only", reduced.memoryTransition === "opacity", reduced.memoryTransition);

  const skipHidden = await evaluate(`(() => { const rect = document.querySelector(".skip-link").getBoundingClientRect(); const transform = getComputedStyle(document.querySelector(".skip-link")).transform; return { bottom: rect.bottom, transform }; })()`);
  check("reduced motion keeps off-screen skip link hidden", skipHidden.bottom <= 0 && skipHidden.transform !== "none", `bottom=${skipHidden.bottom.toFixed(1)}, transform=${skipHidden.transform}`);
  await evaluate(`document.querySelector(".skip-link").focus()`);
  await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await delay(120);
  const skipVisible = await evaluate(`(() => { const el = document.querySelector(".skip-link"); const rect = el.getBoundingClientRect(); return { focused: document.activeElement === el, activeClass: document.activeElement?.className || "", top: rect.top, bottom: rect.bottom, transform: getComputedStyle(el).transform }; })()`);
  check("skip link appears on keyboard focus in reduced motion", skipVisible.focused && skipVisible.top >= 0 && skipVisible.bottom > 0, `focused=${skipVisible.focused}, active=${skipVisible.activeClass}, top=${skipVisible.top.toFixed(1)}, bottom=${skipVisible.bottom.toFixed(1)}, transform=${skipVisible.transform}`);

  await mouseMove(260, 320);
  await delay(260);
  const tracked = await evaluate(`document.querySelector(".mascot-eyes")?.style.transform || ""`);
  check("reduced motion disables pointer-following eyes", tracked === "", tracked);
}

try {
  await runDesktopJourney();
  await runMobileJourney();
  await runNarrowWishCheck();
  await runCompactDesktopCheck();
  await runReducedMotionCheck();
  check("no console or runtime errors", runtimeErrors.length === 0, runtimeErrors.join(" | "));
} catch (error) {
  check("test runner completed without throwing", false, error.stack || String(error));
} finally {
  const passed = results.filter((item) => item.pass).length;
  const failed = results.length - passed;
  console.log(`SUMMARY ${passed} passed, ${failed} failed`);
  await writeFile(
    path.join(OUT, "report.json"),
    JSON.stringify({ origin: ORIGIN, passed, failed, results, runtimeErrors }, null, 2),
  );
  cdp.socket.close();
  chrome.kill("SIGTERM");
  process.exitCode = failed === 0 ? 0 : 1;
}
