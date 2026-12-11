(() => {
  const key = "tarif-toni-learning";
  const depths = ["Automatisch", "Einfach", "Ausführlich", "Beispiel", "Schrittweise", "Hintergrund", "Übungsfrage"];
  const frequencies = ["Normal", "Selten", "Aus"];
  const count = n => Number.isSafeInteger(n) && n > 0 ? Math.min(n, 9999) : 0;
  const empty = () => ({ version: 2, depth: depths[0], frequency: frequencies[0], topics: {}, completed: 0 });
  let data = empty();
  let writable = true;

  function save() {
    if (!writable) return;
    try { localStorage.setItem(key, JSON.stringify(data)); }
    catch { writable = false; }
  }

  try {
    const raw = JSON.parse(localStorage.getItem(key) || "null");
    if (raw && [1, 2].includes(raw.version)) {
      if (depths.includes(raw.depth)) data.depth = raw.depth;
      if (frequencies.includes(raw.frequency)) data.frequency = raw.frequency;
      data.completed = count(raw.completed);
      for (const id of Object.keys(window.TARIFF_FLOW_LEARNING)) {
        const old = raw.topics?.[id];
        if (!old) continue;
        data.topics[id] = {
          right: count(old.right), wrong: count(old.wrong), hints: count(old.hints),
          understood: old.understood === true, gap: count(raw.version === 1 ? old.wrong : old.gap)
        };
      }
      save();
    } else if (raw) writable = false;
  } catch { writable = false; }

  function record(id, event) {
    if (event === "complete") data.completed = count(data.completed + 1);
    else {
      if (!Object.hasOwn(window.TARIFF_FLOW_LEARNING, id)) return;
      const t = data.topics[id] ??= { right: 0, wrong: 0, hints: 0, gap: 0, understood: false };
      if (event === "understood") t.understood = true;
      if (event === "wrong") { t.understood = false; t.gap = count(t.gap + 1); }
      if (event === "right") t.gap = Math.max(0, t.gap - 1);
      if (["right", "wrong", "hints"].includes(event)) t[event] = count(t[event] + 1);
    }
    save();
  }

  window.ToniMemory = {
    depths, frequencies, record, save,
    get data() { return data; },
    get writable() { return writable; },
    reset() {
      data = empty();
      try { localStorage.removeItem(key); writable = true; }
      catch { writable = false; }
    }
  };
})();
