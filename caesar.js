"use strict";

const letters = "abcdefghijklmnopqrstuvwxyz";
const wrap = (value, size) => ((value % size) + size) % size;

function alphabetFor(value) {
  const chars = Array.from(value.toLowerCase());
  if (chars.length < 2 || chars.length > 40 || /\s/.test(value)) {
    throw Error("Use 2–40 characters without spaces.");
  }
  if (new Set(chars).size !== chars.length) {
    throw Error("Each character must appear only once, ignoring case.");
  }
  if (chars.some(c => c.toUpperCase().toLowerCase() !== c)) {
    throw Error("Use characters with a matching single uppercase and lowercase form.");
  }
  return chars;
}

function transform(text, alphabet, offset, casing = "Preserve", strip = false) {
  const positions = new Map(alphabet.map((char, index) => [char, index]));
  let result = "";
  for (const char of text) {
    const lower = char.toLowerCase();
    const index = positions.get(lower);
    if (index === undefined) {
      if (!strip || /\s/.test(char)) result += char;
      continue;
    }
    const next = alphabet[wrap(index + offset, alphabet.length)];
    result += lower === char ? next : next.toUpperCase();
  }
  if (casing === "Uppercase") return result.toUpperCase();
  if (casing === "Lowercase") return result.toLowerCase();
  return result;
}

function drawWheel(svg, chars, offset) {
  const step = 360 / chars.length;
  svg.innerHTML = `
    <circle r="155" stroke="#7090bb" fill="#162d50"/>
    <circle r="119" stroke="#7090bb" fill="#244675"/>
    <circle r="84" stroke="#7090bb" fill="#122443"/>
    <circle r="76" stroke="#7090bb" stroke-dasharray="1 5" fill="none"/>
    <rect x="-12" y="-153" width="24" height="66" rx="10" fill="#ffda61"/>`;
  chars.forEach((char, i) => {
    const pair = [char, chars[wrap(i + offset, chars.length)]];
    pair.forEach((symbol, ring) => {
      const label = document.createElementNS(svg.namespaceURI, "text");
      label.setAttribute("transform", `rotate(${i * step}) translate(0 ${ring ? -101 : -136}) rotate(${-i * step})`);
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("dy", ".35em");
      label.setAttribute("fill", i === 0 ? "#122443" : ring ? "#ffda61" : "white");
      if (chars.length > 32) label.style.fontSize = "12px";
      label.textContent = symbol.toUpperCase();
      svg.append(label);
    });
  });
}

function setup() {
  const el = id => document.getElementById(id);
  const source = el("source"), result = el("result"), shift = el("shift");
  const preset = el("preset"), custom = el("alphabet"), range = el("range");
  const example = source.defaultValue;
  let decoding = false;
  let lastWheel;

  function render() {
    shift.classList.toggle("long", shift.value.length > 3);
    el("notice").textContent = "";
    el("error").textContent = "";
    el("from").textContent = decoding ? "Ciphertext" : "Plaintext";
    el("to").textContent = decoding ? "Plaintext" : "Ciphertext";
    el("encode").setAttribute("aria-pressed", !decoding);
    el("decode").setAttribute("aria-pressed", decoding);
    const length = Array.from(source.value).length;
    el("count").textContent = length === 1 ? "1 character" : length + " characters";
    custom.hidden = preset.value !== "custom";
    try {
      const chars = alphabetFor(custom.hidden
        ? letters + (preset.value === "mixed" ? "0123456789" : "")
        : custom.value);
      range.max = chars.length - 1;
      if (!Number.isSafeInteger(shift.valueAsNumber)) throw Error("Enter a whole number for the shift.");
      const key = wrap(shift.valueAsNumber, chars.length);
      range.value = key;
      const offset = decoding ? -key : key;
      const signature = JSON.stringify([chars, offset]);
      if (lastWheel !== signature) {
        drawWheel(el("wheel"), chars, offset);
        lastWheel = signature;
      }
      el("mapping").textContent = (chars[0] + " → " + chars[wrap(offset, chars.length)]).toUpperCase();
      result.value = transform(source.value, chars, offset, el("casing").value, el("strip").checked);
    } catch (error) {
      el("error").textContent = error.message;
      result.value = "";
      el("mapping").textContent = "";
      el("wheel").replaceChildren();
      lastWheel = null;
    }
    for (const id of ["copy", "download", "swap"]) el(id).disabled = !result.value;
  }

  function adjust(delta) {
    shift.value = wrap(Number(range.value) + delta, Number(range.max) + 1);
    render();
  }

  function mode(reverse) {
    decoding = reverse;
    render();
  }

  for (const field of [source, shift, preset, custom, el("casing"), el("strip")]) {
    field.oninput = render;
  }
  range.oninput = () => adjust(0);
  shift.onchange = () => { if (Number.isSafeInteger(shift.valueAsNumber)) adjust(0); };
  shift.onfocus = () => shift.select();
  el("plus").onclick = () => adjust(1);
  el("minus").onclick = () => adjust(-1);
  el("encode").onclick = () => mode(false);
  el("decode").onclick = () => mode(true);
  el("swap").onclick = () => {
    source.value = result.value;
    mode(!decoding);
  };
  el("clear").onclick = () => {
    source.value = "";
    render();
    source.focus();
  };
  el("reset").onclick = () => {
    preset.value = "letters";
    custom.value = letters;
    shift.value = 3;
    el("casing").selectedIndex = 0;
    el("strip").checked = false;
    mode(false);
  };
  el("sample").onclick = () => {
    source.value = example;
    el("reset").click();
  };
  el("help").onclick = () => document.querySelector("dialog").showModal();
  el("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(result.value);
      el("notice").textContent = "Copied to clipboard.";
    } catch {
      result.select();
      el("notice").textContent = "Text selected. Press Ctrl+C or ⌘C to copy.";
    }
  };
  el("download").onclick = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([result.value], {type: "text/plain;charset=utf-8"}));
    link.download = decoding ? "plaintext.txt" : "ciphertext.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
  custom.value = letters;
  render();
}

if (typeof document !== "undefined") setup();
if (typeof module !== "undefined") module.exports = { alphabetFor, transform, letters };

function setupTheme() {
  const button = document.getElementById("theme");
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  let preference;
  try {
    preference = localStorage.getItem("caesar-theme");
  } catch {
    // Local file previews can have storage disabled.
  }

  function applyTheme() {
    const dark = preference ? preference === "dark" : system.matches;
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    button.title = dark ? "Switch to light mode" : "Switch to dark mode";
    button.setAttribute("aria-label", button.title);
  }

  button.onclick = () => {
    preference = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme();
    try {
      localStorage.setItem("caesar-theme", preference);
    } catch {
      // The selected theme still works for this tab.
    }
  };
  applyTheme();
  system.addEventListener("change", applyTheme);
}

if (typeof document !== "undefined") setupTheme();
