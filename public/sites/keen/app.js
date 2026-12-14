// Keen: menu, bowl counter, card carousel dots, sign-up. No framework.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Mobile menu
  const btn = $("[data-menu]");
  const menu = $("#menu");
  const setMenu = (open) => {
    btn.setAttribute("aria-expanded", String(open));
    menu.hidden = !open;
    document.body.classList.toggle("menu-open", open);
  };
  btn.addEventListener("click", () => setMenu(menu.hidden));
  $$("[data-close-menu]").forEach((el) => el.addEventListener("click", () => setMenu(false)));

  // Bowl: "Add to bowl" counts up in the nav and says so in a toast.
  let bowl = 0;
  const toast = $(".toast");
  let hide;
  const say = (text) => {
    toast.textContent = text;
    toast.hidden = false;
    toast.style.animation = "none";
    void toast.offsetWidth;
    toast.style.animation = "";
    clearTimeout(hide);
    hide = setTimeout(() => (toast.hidden = true), 2200);
  };
  $$("[data-add]").forEach((b) =>
    b.addEventListener("click", () => {
      bowl += 1;
      $$("[data-bowl-count]").forEach((n) => (n.textContent = bowl));
      say(`${b.dataset.add} is in the bowl`);
    }),
  );
  $$("[data-open-bowl]").forEach((b) =>
    b.addEventListener("click", () =>
      say(bowl ? `${bowl} in the bowl. Good dog.` : "The bowl is empty. Pick a flavour."),
    ),
  );

  // Carousel (phones): the card in view gets its dog popped up, and its dot lit.
  const cards = $$(".card");
  const dots = $$(".dots i");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.intersectionRatio < 0.75) return;
        const i = cards.indexOf(e.target);
        cards.forEach((c, k) => c.classList.toggle("is-active", k === i));
        dots.forEach((d, k) => d.classList.toggle("on", k === i));
      });
    },
    { root: $("[data-cards]"), threshold: [0.75] },
  );
  cards.forEach((c) => io.observe(c));

  // Join the queue
  const form = $("[data-join]");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    form.classList.add("done");
    $(".join-done", form).hidden = false;
  });
})();
