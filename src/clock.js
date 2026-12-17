"use strict";

const template = document.querySelector("#card");
const cards = ["#hours", "#minutes"].flatMap(selector => {
  const pair = document.querySelector(selector);
  return Array.from({ length: 2 }, () => {
    const slot = template.content.firstElementChild.cloneNode(true);
    pair.append(slot);
    return {
      top: slot.querySelector(".settled.top"),
      bottom: slot.querySelector(".settled.bottom"),
      outgoing: slot.querySelector(".outgoing"),
      incoming: slot.querySelector(".incoming"),
      animations: [],
      value: null
    };
  });
});
const dateLabel = document.querySelector("#date");
const weekday = document.querySelector("#weekday");
const dayKind = document.querySelector("#day-kind");
const periodLabel = document.querySelector("#period");
const accessibleTime = document.querySelector("#accessible-time");
const controls = document.querySelector(".controls");
const previewButton = document.querySelector("#preview");
const previewTransitionButton = document.querySelector("#preview-transition");
const dimButton = document.querySelector("#dim");
const fullscreenButton = document.querySelector("#fullscreen");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const periods = [
  { start: 0, label: "影时间", caption: "Dark Hour", theme: "dark-hour" },
  { start: 360, label: "早晨", caption: "Early Morning" },
  { start: 500, label: "白天", caption: "Daytime" },
  { start: 755, label: "午休", caption: "Lunchtime" },
  { start: 805, label: "白天", caption: "Daytime" },
  { start: 960, label: "放学后", caption: "After School" },
  { start: 1140, label: "夜晚", caption: "Evening" }
];

function paint(face, digit) {
  face.firstElementChild.textContent = digit;
}

function drawDigit(card, digit, animate) {
  if (card.value === digit && (animate || !card.animations.length)) return;
  const previous = card.value;
  card.value = digit;
  card.animations.forEach(animation => animation.cancel());
  card.animations = [];
  card.outgoing.hidden = true;
  card.incoming.hidden = true;
  paint(card.top, digit);
  paint(card.bottom, digit);
  if (!animate || previous === null || reducedMotion.matches) return;

  paint(card.bottom, previous);
  paint(card.outgoing, previous);
  paint(card.incoming, digit);
  card.outgoing.hidden = false;
  const first = card.outgoing.animate(
    [{ transform: "rotateX(0deg)" }, { transform: "rotateX(-90deg)" }],
    { duration: 220, easing: "cubic-bezier(.55,.02,.8,.45)" }
  );
  card.animations = [first];
  first.onfinish = () => {
    if (card.animations[0] !== first) return;
    card.outgoing.hidden = true;
    card.incoming.hidden = false;
    const second = card.incoming.animate(
      [{ transform: "rotateX(90deg)" }, { transform: "rotateX(0deg)" }],
      { duration: 260, easing: "cubic-bezier(.2,.68,.3,1)" }
    );
    card.animations = [second];
    second.onfinish = () => {
      if (card.animations[0] !== second) return;
      paint(card.bottom, digit);
      card.incoming.hidden = true;
      card.animations = [];
    };
  };
}

const pad = value => String(value).padStart(2, "0");
const dateText = now => pad(now.getMonth() + 1) + " / " + pad(now.getDate());

function periodAt(now) {
  const minute = now.getHours() * 60 + now.getMinutes();
  return periods.findLast(period => minute >= period.start);
}

const transitionOverlay = document.querySelector(".transition-overlay");
const calendarTransition = transitionOverlay.querySelector(".calendar-transition");
const calendarBand = calendarTransition.querySelector(".calendar-band");
const calendarTrack = calendarTransition.querySelector(".calendar-track");
const calendarMonthName = calendarTransition.querySelector(".calendar-month-name");
const calendarMonthNumber = calendarTransition.querySelector(".calendar-month-number");
const calendarYear = calendarTransition.querySelector(".calendar-year");
const periodTransition = transitionOverlay.querySelector(".period-transition");
const periodRibbon = periodTransition.querySelector(".period-ribbon");
const periodStreak = periodTransition.querySelector(".period-streak");
const periodOutgoing = periodTransition.querySelector(".period-outgoing");
const periodIncoming = periodTransition.querySelector(".period-incoming");
const englishMonth = new Intl.DateTimeFormat("en-US", { month: "long" });
const shortWeekdays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

function localDay(date, offset) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
}

function showCalendarMonth(date) {
  calendarYear.textContent = date.getFullYear();
  calendarMonthNumber.textContent = date.getMonth() + 1;
  calendarMonthName.textContent = englishMonth.format(date);
}

function populateCalendar(from, to) {
  const slots = document.createDocumentFragment();
  for (let step = -4; step <= 6; step++) {
    const date = step <= 0 ? localDay(from, step) : localDay(to, step - 1);
    const day = document.createElement("span");
    day.className = "calendar-day";
    day.style.setProperty("--step", step);
    day.dataset.weekday = date.getDay();
    const dateNumber = document.createElement("span");
    dateNumber.className = "calendar-day-number";
    dateNumber.textContent = date.getDate();
    const weekdayLabel = document.createElement("span");
    weekdayLabel.className = "calendar-weekday";
    weekdayLabel.textContent = shortWeekdays[date.getDay()];
    day.append(dateNumber, weekdayLabel);

    const moon = document.createElement("canvas");
    moon.className = "calendar-moon";
    moon.width = moon.height = 128;
    moon.dataset.step = step;
    moon.style.setProperty("--step", step);
    moon.classList.toggle("is-current", step === 0);
    paintMoon(moon, dailyMoon(date));
    slots.append(day, moon);
  }
  calendarTrack.replaceChildren(slots);
  showCalendarMonth(from);
}

async function playCalendarScene(from, to) {
  populateCalendar(from, to);
  calendarTransition.hidden = false;
  const opening = calendarTransition.animate([
    { opacity: 0 },
    { opacity: 1, offset: .12 },
    { opacity: 1, offset: .89 },
    { opacity: 0 }
  ], { duration: 4060, fill: "both" });
  calendarBand.animate([
    { transform: "translate(-35%, 19%) scale(1.55)" },
    { transform: "translate(0, 0) scale(1)" }
  ], { duration: 570, easing: "cubic-bezier(.18,.7,.25,1)", fill: "both" });
  const slide = calendarTrack.animate([
    { transform: "translate(0, 0)", opacity: 0, offset: 0 },
    { transform: "translate(0, 0)", opacity: 1, offset: .22 },
    { transform: "translate(0, 0)", opacity: 1, offset: .79, easing: "cubic-bezier(.46,0,.2,1)" },
    { transform: "translate(-8.8%, 11.35%)", opacity: 1, offset: 1 }
  ], { duration: 1880, fill: "both" });
  await slide.finished;
  calendarTrack.querySelector('[data-step="0"]').classList.remove("is-current");
  calendarTrack.querySelector('[data-step="1"]').classList.add("is-current");
  showCalendarMonth(to);
  await opening.finished;
  calendarTransition.hidden = true;
}

function setPeriodCaption(label, period) {
  label.firstElementChild.textContent = period.label;
  label.lastElementChild.textContent = period.caption;
}

async function playPeriodScene(from, to) {
  setPeriodCaption(periodOutgoing, from);
  setPeriodCaption(periodIncoming, to);
  periodTransition.hidden = false;
  const duration = 3420;
  const timing = { duration, fill: "both" };
  const opening = periodTransition.animate([
    { opacity: 0 },
    { opacity: 1, offset: .09 },
    { opacity: 1, offset: .91 },
    { opacity: 0 }
  ], timing);
  periodRibbon.animate([
    { transform: "translateX(-72%) rotate(0deg) scaleY(1)", offset: 0 },
    { transform: "translateX(0) rotate(0deg) scaleY(1)", offset: .11 },
    { transform: "translateX(0) rotate(0deg) scaleY(1)", offset: .24, easing: "cubic-bezier(.44,0,.57,1)" },
    { transform: "translateX(-35%) rotate(68deg) scaleY(1.23)", offset: .34 },
    { transform: "translateX(-20%) rotate(143deg) scaleY(1.66)", offset: .40 },
    { transform: "translate(0, -17%) rotate(167deg) scaleY(1.93)", offset: .46 },
    { transform: "translate(0, -17%) rotate(167deg) scaleY(1.93)", offset: .9 },
    { transform: "translateX(78%) rotate(167deg) scaleY(1.93)", offset: 1 }
  ], timing);
  periodOutgoing.animate([
    { opacity: 0, transform: "translate(14%, -50%)" },
    { opacity: 1, transform: "translate(-50%, -50%)", offset: .12 },
    { opacity: 1, transform: "translate(-50%, -50%)", offset: .18 },
    { opacity: 0, transform: "translate(-270%, -50%)", offset: .25 },
    { opacity: 0, transform: "translate(-270%, -50%)" }
  ], timing);
  periodIncoming.animate([
    { opacity: 0 },
    { opacity: 0, offset: .42 },
    { opacity: 1, offset: .49 },
    { opacity: 1, offset: .89 },
    { opacity: 0 }
  ], timing);
  periodStreak.animate([
    { opacity: 0 },
    { opacity: 0, offset: .4 },
    { opacity: .82, offset: .47 },
    { opacity: .82, offset: .89 },
    { opacity: 0 }
  ], timing);
  await opening.finished;
  periodTransition.hidden = true;
}

let transitionRun = 0;

function resetTransitions() {
  transitionOverlay.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
  transitionOverlay.hidden = true;
  calendarTransition.hidden = true;
  periodTransition.hidden = true;
}

async function playTransitions(from, to, oldPeriod, newPeriod) {
  const run = ++transitionRun;
  resetTransitions();
  if (reducedMotion.matches) return;
  transitionOverlay.hidden = false;
  transitionOverlay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: "both" });
  try {
    if (from) await playCalendarScene(from, to);
    if (run !== transitionRun) return;
    if (oldPeriod !== newPeriod) await playPeriodScene(oldPeriod, newPeriod);
    await transitionOverlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "both" }).finished;
  } catch (error) {
    if (error.name !== "AbortError") throw error;
  } finally {
    if (run === transitionRun) resetTransitions();
  }
}

function displayDigits(now, animate) {
  const digits = pad(now.getHours()) + pad(now.getMinutes());
  cards.forEach((card, index) => drawDigit(card, digits[index], animate));
}

let lastDisplay;

function render(now = new Date(), animate = true) {
  const shortDate = dateText(now);
  const dateKey = now.getFullYear() + "-" + shortDate.replace(" / ", "-");
  const changedDay = lastDisplay?.dateKey !== dateKey;
  const dayOfWeek = now.getDay();
  const period = periodAt(now);
  const theme = period.theme ?? "indigo";
  const themeChanged = document.documentElement.dataset.theme !== theme;
  if (themeChanged) document.documentElement.dataset.theme = theme;
  const timeText = pad(now.getHours()) + ":" + pad(now.getMinutes());
  if (changedDay) {
    dateLabel.textContent = shortDate;
    dateLabel.dateTime = dateKey;
    weekday.textContent = "日一二三四五六"[dayOfWeek];
    weekday.setAttribute("aria-label", "星期" + weekday.textContent);
    dayKind.textContent = dayOfWeek === 0 || dayOfWeek === 6 ? "weekend" : "weekday";
  }
  if (changedDay || themeChanged) renderMoon(now, theme);
  if (lastDisplay?.period !== period) {
    periodLabel.textContent = period.label;
  }
  if (animate && lastDisplay && (changedDay || lastDisplay.period !== period)) {
    playTransitions(changedDay ? lastDisplay.now : null, now, lastDisplay.period, period);
  }
  accessibleTime.textContent = timeText;
  accessibleTime.dateTime = timeText;
  displayDigits(now, animate);
  lastDisplay = { now, dateKey, period, utcOffset: now.getTimezoneOffset() };
}

const minuteLength = 60_000;
const tickGrace = 2_500;
let timer;

function sync(expectedTick) {
  clearTimeout(timer);
  const now = new Date();
  const currentMinute = Math.floor(now.getTime() / minuteLength);
  const animate = expectedTick !== undefined && lastDisplay &&
    Math.abs(now.getTime() - expectedTick) <= tickGrace &&
    Math.floor(expectedTick / minuteLength) === currentMinute &&
    Math.floor(lastDisplay.now.getTime() / minuteLength) === currentMinute - 1 &&
    lastDisplay.utcOffset === now.getTimezoneOffset();

  if (!animate) {
    ++transitionRun;
    resetTransitions();
  }
  render(now, animate);
  const nextTick = (currentMinute + 1) * minuteLength + 12;
  timer = setTimeout(() => sync(nextTick), Math.max(0, nextTick - Date.now()));
}

function previewFlip() {
  const now = new Date();
  displayDigits(new Date(now.getTime() - 60000), false);
  render(now, true);
}

function previewCalendarTransition() {
  const now = new Date();
  playTransitions(now, localDay(now, 1), periods.at(-1), periods[0]);
}

function toggleDim() {
  const dimmed = dimButton.getAttribute("aria-pressed") !== "true";
  dimButton.setAttribute("aria-pressed", String(dimmed));
  dimButton.lastElementChild.textContent = dimmed ? "恢复亮度" : "调暗";
  document.documentElement.dataset.dim = String(dimmed);
}

function toggleFullscreen() {
  const native = window.webkit?.messageHandlers?.fullscreen;
  if (native) native.postMessage(null);
  else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else document.documentElement.requestFullscreen?.().catch(() => {});
}

let isFullscreen = false;
let controlsTimer;
let pointerPosition;

function revealControls() {
  clearTimeout(controlsTimer);
  controls.classList.remove("is-idle");
  if (isFullscreen) {
    controlsTimer = setTimeout(() => controls.classList.add("is-idle"), 3_000);
  }
}

function updateFullscreenLabel(fullscreen) {
  isFullscreen = fullscreen;
  fullscreenButton.lastElementChild.textContent = fullscreen ? "退出全屏" : "全屏";
  revealControls();
}

previewButton.addEventListener("click", previewFlip);
previewTransitionButton.addEventListener("click", previewCalendarTransition);
dimButton.addEventListener("click", toggleDim);
fullscreenButton.addEventListener("click", toggleFullscreen);
document.addEventListener("fullscreenchange", () => updateFullscreenLabel(Boolean(document.fullscreenElement)));
window.addEventListener("pointermove", event => {
  const { clientX, clientY } = event;
  if (pointerPosition?.x === clientX && pointerPosition?.y === clientY) return;
  pointerPosition = { x: clientX, y: clientY };
  if (isFullscreen) revealControls();
}, { passive: true });
controls.addEventListener("focusin", revealControls);
controls.addEventListener("focusout", revealControls);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) sync();
});
window.addEventListener("focus", () => sync());
window.addEventListener("keydown", event => {
  if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
  const key = event.key.toLowerCase();
  if (key === " " && event.target instanceof HTMLButtonElement) return;
  const action = { " ": previewFlip, t: previewCalendarTransition, d: toggleDim, f: toggleFullscreen }[key];
  if (typeof action !== "function") return;
  event.preventDefault();
  action();
});
sync();
