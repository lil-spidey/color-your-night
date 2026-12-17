"use strict";

const moonCanvas = document.querySelector("#moon");
const principalPhases = ["新月", "上弦月", "满月", "下弦月"];

function dailyMoon(now) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();
  const start = new Date(year, month, date);
  const end = new Date(year, month, date + 1);
  const noon = new Date(year, month, date, 12);
  const quarter = Astronomy.SearchMoonQuarter(new Date(start.getTime() - 1));
  const longitude = Astronomy.MoonPhase(noon);
  const illuminated = Astronomy.Illumination(Astronomy.Body.Moon, noon).phase_fraction;

  let name;
  if (quarter.time.date < end) name = principalPhases[quarter.quarter];
  else if (longitude < 90) name = "娥眉月";
  else if (longitude < 180) name = "盈凸月";
  else if (longitude < 270) name = "亏凸月";
  else name = "残月";
  return { name, longitude, illuminated };
}

const calendarMoonShadow = ["#204b8b", "#091d4b", "#a2ddff66"];
const clockMoonShadows = {
  indigo: ["#22375d", "#101b37", "#93b5e34d"],
  "dark-hour": ["#24483e", "#101f1d", "#98c4b24d"]
};

function renderMoon(now, theme) {
  const moon = dailyMoon(now);
  moonCanvas.setAttribute("aria-label", `今日月相，${moon.name}，照亮 ${Math.round(moon.illuminated * 100)}%`);
  paintMoon(moonCanvas, moon, clockMoonShadows[theme]);
}

function paintMoon(canvas, moon, [shadowStart, shadowEnd, outline] = calendarMoonShadow) {
  const ctx = canvas.getContext("2d");
  const center = canvas.width / 2;
  const radius = center - 2;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(center, center);

  const shadow = ctx.createLinearGradient(-radius, -radius, radius, radius);
  shadow.addColorStop(0, shadowStart);
  shadow.addColorStop(1, shadowEnd);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = shadow;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = outline;
  ctx.stroke();

  // The terminator is an ellipse. This orientation keeps waxing on the right.
  // Use the illuminated fraction to include the effect of the Moon's latitude.
  const terminatorScale = 1 - 2 * moon.illuminated;
  const toLight = ctx.createLinearGradient(-radius, -radius, radius, radius);
  toLight.addColorStop(0, "#fff5bc");
  toLight.addColorStop(1, "#f1c25b");
  if (moon.longitude >= 180) ctx.scale(-1, 1);
  ctx.beginPath();
  ctx.arc(0, 0, radius, -Math.PI / 2, Math.PI / 2);
  for (let step = 1; step <= 96; step++) {
    const angle = Math.PI * (step / 96 - .5);
    ctx.lineTo(terminatorScale * radius * Math.cos(angle), -radius * Math.sin(angle));
  }
  ctx.closePath();
  ctx.fillStyle = toLight;
  ctx.fill();
  ctx.restore();
}
