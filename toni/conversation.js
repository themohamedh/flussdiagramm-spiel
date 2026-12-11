window.createToniConversation = function (panel) {
  const log = panel.querySelector("#toniLog");
  const answer = panel.querySelector(".tarif-toni__answer");
  const source = panel.querySelector(".tarif-toni__source");
  const cache = new Map();
  function append(text, user = false) {
    const item = document.createElement("div");
    item.className = user ? "toni-question" : "toni-reply";
    item.textContent = text;
    log.before(item);
    const stream = log.parentElement;
    while (stream.childElementCount > 25) stream.firstElementChild.remove();
  }
  function ask(question) {
    if (answer.textContent) {
      append(answer.textContent);
      if (source.hasAttribute("href")) {
        const link = source.cloneNode(true);
        link.className = "toni-citation";
        log.previousElementSibling.append(link);
      }
    }
    append(question, true);
    source.removeAttribute("href");
    source.textContent = "";
  }
  function clear() {
    cache.clear();
    log.parentElement.replaceChildren(log);
    source.removeAttribute("href");
    source.textContent = answer.textContent = "";
  }
  function scroll() { log.parentElement.scrollTop = log.parentElement.scrollHeight; }
  return { ask, clear, scroll, cache };
};
