// Mock thumbnails for the demo screen (plain colour blocks, no real videos).
const grid = document.getElementById("grid");
for (let n = 0; n < 18; n++) {
  const card = document.createElement("div");
  card.className = "card";
  const hue = (n * 47) % 360;
  card.innerHTML = `<i style="background:linear-gradient(140deg,hsl(${hue} 35% 38%),hsl(${hue + 40} 30% 20%))"></i><b></b><s></s>`;
  grid.append(card);
}

const screen = document.getElementById("screen");
// Videos per row: the lowest stop leaves YouTube's own layout (4 here), like the extension.
const perRow = document.getElementById("perRow");
const setPerRow = (value) => {
  const columns = value < 3 ? 4 : value;
  perRow.value = value;
  perRow.style.setProperty("--fill", `${((value - 2) / 4) * 100}%`);
  document.getElementById("perRowText").textContent = value < 3 ? "YouTube default" : value;
  screen.style.setProperty("--cols", columns);
  [...grid.children].forEach((card, index) => (card.hidden = index >= columns * 2));
};
perRow.addEventListener("input", () => {
  setPerRow(Number(perRow.value));
  sync();
});

const switches = [...document.querySelectorAll("[data-class]")];
const clean = document.getElementById("clean");

// The hero button flips the calming switches together; Search only stays separate.
const calming = switches.filter((input) => input.dataset.class !== "search-only");
const sync = () => {
  const done = calming.every((input) => input.checked) && perRow.value === "6";
  clean.setAttribute("aria-pressed", done);
  clean.textContent = done ? "Bring the clutter back" : "Clean up the screen below";
};
const apply = (input) => screen.classList.toggle(input.dataset.class, input.checked);

for (const input of switches) {
  input.addEventListener("change", () => {
    apply(input);
    sync();
  });
}
clean.addEventListener("click", () => {
  const on = clean.getAttribute("aria-pressed") !== "true";
  calming.forEach((input, index) => {
    // A short stagger so each change can be seen.
    const delay = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : index * 220;
    setTimeout(() => {
      input.checked = on;
      apply(input);
      sync();
    }, delay);
  });
  setPerRow(on ? 6 : 2);
  sync();
  document.querySelector(".demo").scrollIntoView({ block: "nearest" });
});

const speed = document.getElementById("speed");
const showSpeed = () => {
  const rate = Number(speed.value);
  const seconds = Math.round((42 * 60) / rate);
  document.getElementById("rate").textContent = `${rate}×`;
  document.getElementById("left").textContent =
    `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")} left`;
};
const setSpeed = (rate) => {
  speed.value = rate;
  showSpeed();
};
speed.addEventListener("input", showSpeed);

// The same keys as the extension: D, S, R, and hold D for 3×.
let timer = null;
let before = null;
let last = 2;
const release = (tapped) => {
  if (timer) {
    clearTimeout(timer);
    timer = null;
    if (tapped) setSpeed(Number(speed.value) + 0.25);
  } else if (before !== null) {
    setSpeed(before);
    before = null;
  }
};
addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  const rate = Number(speed.value);
  if (key === "s") setSpeed(rate - 0.25);
  if (event.repeat) return;
  if (key === "r") {
    if (rate !== 1) last = rate;
    setSpeed(rate === 1 ? last : 1);
  }
  if (key === "d") {
    timer = setTimeout(() => {
      timer = null;
      before = Number(speed.value);
      setSpeed(Math.max(3, before + 1));
    }, 300);
  }
});
addEventListener("keyup", (event) => event.key.toLowerCase() === "d" && release(true));
addEventListener("blur", () => release(false));

const pins = document.querySelectorAll(".track button");
for (const pin of pins) {
  pin.setAttribute("aria-pressed", "false");
  pin.addEventListener("click", () => {
    pins.forEach((other) => other.setAttribute("aria-pressed", other === pin));
    document.getElementById("note").textContent = pin.dataset.note;
  });
}

setPerRow(2);
