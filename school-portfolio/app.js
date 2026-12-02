/* Renders the portfolio from window.PORTFOLIO (data.js). No build step. */
(function () {
  "use strict";

  const data = window.PORTFOLIO;
  const app = document.getElementById("app");
  document.getElementById("year").textContent = `© ${new Date().getFullYear()}`;

  /** Tiny element helper: h("div", { class: "x" }, child, "text") */
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === false || v == null) continue;
      if (k === "class") el.className = v;
      else if (k === "style") Object.assign(el.style, v);
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat()) {
      if (c == null || c === false) continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  }

  const fmt = (n) => n.toLocaleString("en-US");

  function section(id, label, ...content) {
    return h(
      "section",
      { id, class: "section" },
      h("h2", { class: "section-label" }, label),
      h("div", { class: "section-body" }, ...content),
    );
  }

  /* ---------- Hero ---------- */
  function hero() {
    return h(
      "header",
      { class: "hero" },
      h("p", { class: "badge" }, "Exercise Science Portfolio"),
      h("h1", { class: "hero-title" }, data.profile.name),
      h("p", { class: "hero-copy" }, data.profile.tagline),
      h(
        "div",
        { class: "hero-actions" },
        h("a", { class: "button-primary", href: "#school-work" }, "See my class work"),
        h("a", { class: "button-secondary", href: "#experience" }, "Resume"),
      ),
    );
  }

  /* ---------- Muscle explorer ---------- */
  function muscleExplorer(muscles) {
    const regions = [...new Set(muscles.map((m) => m.region))];
    let index = 0;
    let quiz = false;
    let revealed = false;

    const root = h("div", { class: "panel deck", tabindex: "-1", "aria-label": "Muscle explorer" });
    root.addEventListener("keydown", (e) => {
      if (e.target.closest("input")) return;
      if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
    });

    function go(i) {
      const hadFocus = root.contains(document.activeElement);
      index = (i + muscles.length) % muscles.length;
      revealed = false;
      render();
      new Image().src = muscles[(index + 1) % muscles.length].photo;
      // Re-rendering replaces the focused button; keep keyboard focus in the explorer.
      if (hadFocus) root.focus({ preventScroll: true });
    }

    const factCard = (label, tone, body) =>
      h("div", { class: `fact fact--${tone}` }, h("dt", null, label), h("dd", null, body));

    const list = (items) => h("ul", { class: "fact-list" }, items.map((t) => h("li", null, t)));

    function render() {
      const m = muscles[index];
      const hidden = quiz && !revealed;
      const regionMuscles = muscles.map((x, i) => ({ x, i })).filter(({ x }) => x.region === m.region);

      root.replaceChildren(
        h(
          "div",
          { class: "panel-bar" },
          h(
            "div",
            { class: "segmented", role: "tablist", "aria-label": "Body region" },
            regions.map((r) =>
              h(
                "button",
                {
                  type: "button",
                  role: "tab",
                  "aria-selected": String(r === m.region),
                  onclick: () => go(muscles.findIndex((x) => x.region === r)),
                },
                r,
                h("span", { class: "count" }, muscles.filter((x) => x.region === r).length),
              ),
            ),
          ),
          h(
            "label",
            { class: "toggle" },
            h("input", {
              type: "checkbox",
              checked: quiz,
              onchange: (e) => {
                quiz = e.target.checked;
                revealed = false;
                render();
              },
            }),
            h("span", { class: "switch", "aria-hidden": "true" }),
            "Quiz me",
          ),
        ),

        h(
          "div",
          { class: "progress", role: "img", "aria-label": `Muscle ${index + 1} of ${muscles.length}` },
          regions.map((r) =>
            h(
              "div",
              { class: "progress-group" },
              muscles
                .map((x, i) => ({ x, i }))
                .filter(({ x }) => x.region === r)
                .map(({ i }) => h("span", { class: i < index ? "is-past" : i === index ? "is-current" : "" })),
            ),
          ),
        ),

        h(
          "div",
          { class: "deck-stage" },
          h(
            "figure",
            { class: "deck-photo" },
            h("img", { src: m.photo, alt: `${m.name} labeled on a classroom anatomy model` }),
            m.pin
              ? h("span", { class: "pin", "aria-hidden": "true", style: { left: `${m.pin.x}%`, top: `${m.pin.y}%` } })
              : null,
            h("figcaption", null, "Our photo of the classroom model"),
          ),
          h(
            "div",
            { class: "deck-info", "aria-live": "polite" },
            h(
              "p",
              { class: "deck-kicker" },
              h("span", { class: "region-pill" }, m.region),
              h("span", { class: "meta" }, `${String(index + 1).padStart(2, "0")} / ${muscles.length}`),
            ),
            h("h3", { class: "deck-name" }, m.name),
            h(
              "dl",
              { class: "facts" },
              factCard(
                "Action",
                "action",
                hidden
                  ? h(
                      "button",
                      { type: "button", class: "reveal", onclick: () => { revealed = true; render(); } },
                      "What does it do? Tap to reveal",
                    )
                  : list(m.action),
              ),
              factCard("Origin", "origin", list(m.origin)),
              factCard("Insertion", "insertion", list(m.insertion)),
            ),
            h(
              "div",
              { class: "deck-nav" },
              h("button", { type: "button", class: "nav-btn", "aria-label": "Previous muscle", onclick: () => go(index - 1) }, "←"),
              h("button", { type: "button", class: "nav-btn", "aria-label": "Next muscle", onclick: () => go(index + 1) }, "→"),
              h("span", { class: "hint" }, "Use ← → keys to flip through"),
            ),
          ),
        ),

        h(
          "div",
          { class: "filmstrip", "aria-label": `${m.region} muscles` },
          regionMuscles.map(({ x, i }) =>
            h(
              "button",
              {
                type: "button",
                class: "thumb",
                "aria-current": String(i === index),
                "aria-label": x.name,
                onclick: () => go(i),
              },
              h("img", { src: x.thumb || x.photo, alt: "", loading: "lazy" }),
              h("span", null, x.name),
            ),
          ),
        ),
      );
      root.querySelector(".thumb[aria-current='true']")?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }

    render();
    return root;
  }

  /* ---------- Meal plan ---------- */
  const MACROS = [
    { key: "carbs", label: "Carbs", kcalPerGram: 4 },
    { key: "protein", label: "Protein", kcalPerGram: 4 },
    { key: "fat", label: "Fat", kcalPerGram: 9 },
  ];

  function documentView(doc) {
    return h(
      "div",
      { class: "docview" },
      h(
        "div",
        { class: "docview-bar" },
        h("span", { class: "docview-file" }, h("span", { class: "docview-icon", "aria-hidden": "true" }, "PDF"), doc.label),
        h(
          "div",
          { class: "docview-actions" },
          h("a", { class: "button-secondary button-sm", href: doc.pdf, target: "_blank", rel: "noopener" }, "Open"),
          h("a", { class: "button-primary button-sm", href: doc.pdf, download: "" }, "Download PDF"),
        ),
      ),
      h(
        "div",
        { class: "docview-pages" },
        doc.pages.map((src, i) =>
          h(
            "figure",
            { class: "docview-page" },
            h("img", { src, alt: `Page ${i + 1} of ${doc.pages.length}`, loading: i === 0 ? "eager" : "lazy" }),
            h("figcaption", null, `${i + 1} / ${doc.pages.length}`),
          ),
        ),
      ),
    );
  }

  function mealPlan(work) {
    let dayId = work.days[0].id;
    let view = "interactive";
    const maxKcal = Math.max(...work.days.flatMap((d) => d.meals.map((m) => m.kcal)));
    const root = h("div", { class: "panel mealplan" });

    function viewSwitch() {
      if (!work.document) return null;
      return h(
        "div",
        { class: "segmented segmented--quiet", role: "tablist", "aria-label": "View" },
        [
          ["interactive", "Interactive"],
          ["document", "Document"],
        ].map(([id, label]) =>
          h(
            "button",
            { type: "button", role: "tab", "aria-selected": String(view === id), onclick: () => { view = id; render(); } },
            label,
          ),
        ),
      );
    }

    function render() {
      if (view === "document") {
        root.replaceChildren(h("div", { class: "panel-bar panel-bar--end" }, viewSwitch()), documentView(work.document));
        return;
      }
      const day = work.days.find((d) => d.id === dayId);
      root.replaceChildren(
        h(
          "div",
          { class: "panel-bar" },
          h(
            "div",
            { class: "segmented", role: "tablist", "aria-label": "Meal plan" },
            work.days.map((d) =>
              h(
                "button",
                {
                  type: "button",
                  role: "tab",
                  "aria-selected": String(d.id === dayId),
                  onclick: () => {
                    dayId = d.id;
                    render();
                  },
                },
                d.label,
              ),
            ),
          ),
          viewSwitch(),
        ),
        h(
          "div",
          { class: "mp-summary" },
          h(
            "div",
            { class: "mp-total" },
            h("span", { class: "mp-total-value" }, fmt(day.total.kcal)),
            h("span", { class: "mp-total-label" }, `kcal · ${day.note}`),
          ),
          h(
            "dl",
            { class: "mp-macros" },
            MACROS.map((m) =>
              h(
                "div",
                null,
                h("dt", null, h("span", { class: `swatch swatch--${m.key}`, "aria-hidden": "true" }), m.label),
                h("dd", null, `${day.total[m.key]} g`),
              ),
            ),
          ),
        ),
        h(
          "ol",
          { class: "mp-meals" },
          day.meals.map((meal) => {
            const parts = MACROS.map((m) => ({ ...m, grams: meal[m.key], kcal: meal[m.key] * m.kcalPerGram }));
            const total = parts.reduce((s, p) => s + p.kcal, 0) || 1;
            return h(
              "li",
              { class: "mp-meal" },
              h("span", { class: "mp-time" }, meal.time),
              h(
                "div",
                { class: "mp-body" },
                h(
                  "div",
                  { class: "mp-head" },
                  h("h4", null, meal.name, meal.note ? h("span", { class: "mp-note" }, ` · ${meal.note}`) : null),
                  h("span", { class: "mp-kcal" }, `${fmt(meal.kcal)} kcal`),
                ),
                h("p", { class: "mp-foods" }, meal.foods.join(" · ")),
                h(
                  "div",
                  {
                    class: "mp-stack",
                    role: "img",
                    "aria-label": `${meal.carbs} g carbs, ${meal.protein} g protein, ${meal.fat} g fat`,
                    style: { width: `${Math.max(8, (meal.kcal / maxKcal) * 100)}%` },
                  },
                  parts
                    .filter((p) => p.grams > 0)
                    .map((p) =>
                      h("span", {
                        class: `mp-seg swatch--${p.key}`,
                        style: { flexGrow: String(p.kcal / total) },
                        title: `${p.label}: ${p.grams} g (${Math.round((p.kcal / total) * 100)}% of calories)`,
                      }),
                    ),
                ),
                h("p", { class: "mp-grams" }, `C ${meal.carbs} g · P ${meal.protein} g · F ${meal.fat} g`),
              ),
            );
          }),
        ),
        h(
          "div",
          { class: "mp-extras" },
          h(
            "div",
            null,
            h("h4", { class: "subhead" }, "Daily targets"),
            h(
              "dl",
              { class: "kv" },
              work.targets.map((t) => h("div", null, h("dt", null, t.label), h("dd", null, t.value))),
            ),
          ),
          h(
            "div",
            null,
            h("h4", { class: "subhead" }, "Food sources"),
            h(
              "dl",
              { class: "kv" },
              work.foodSources.map((s) => h("div", null, h("dt", null, s.macro), h("dd", null, s.foods.join(", ")))),
            ),
          ),
        ),
      );
    }

    render();
    return root;
  }

  /* ---------- Page ---------- */
  function row(title, meta) {
    return h("div", { class: "row" }, h("h3", null, title), meta ? h("span", { class: "meta" }, meta) : null);
  }

  const schoolWork = section(
    "school-work",
    "School work",
    h(
      "div",
      { class: "works" },
      data.schoolWork.map((w) =>
        h(
          "article",
          { class: "work" },
          row(w.title, w.course),
          h("p", { class: "meta" }, w.kind),
          h("p", null, w.summary),
          w.muscles ? muscleExplorer(w.muscles) : null,
          w.days ? mealPlan(w) : null,
        ),
      ),
    ),
  );

  const developing = section(
    "developing",
    "Areas I'm developing",
    h(
      "ul",
      { class: "grid" },
      data.developing.map((d) =>
        h(
          "li",
          { class: "card track" },
          h(
            "div",
            { class: "row" },
            h("h3", null, d.area),
            h("span", { class: "meta" }, `${d.done.length} done · 1 next`),
          ),
          h(
            "div",
            { class: "track-bar", role: "img", "aria-label": `${d.done.length} of ${d.done.length + 1} steps done` },
            d.done.map(() => h("span", { class: "is-done" })),
            h("span"),
          ),
          h(
            "ul",
            { class: "checklist" },
            d.done.map((s) => h("li", { class: "is-done" }, s)),
            h("li", { class: "is-next" }, d.next),
          ),
        ),
      ),
    ),
  );

  const skills = section(
    "skills",
    "Skills",
    h(
      "ul",
      { class: "skills" },
      data.skills.map((s) => {
        const i = s.indexOf(":");
        return h("li", null, h("span", { class: "skill-group" }, i > 0 ? s.slice(0, i) : ""), h("span", null, i > 0 ? s.slice(i + 1).trim() : s));
      }),
    ),
  );

  const strengths = section(
    "strengths",
    "Strengths",
    h("ul", { class: "grid" }, data.strengths.map((s) => h("li", { class: "card" }, h("h3", null, s.title), h("p", null, s.detail)))),
  );

  const growth = section(
    "growth",
    "Weaknesses & plan",
    h(
      "ul",
      { class: "stack" },
      data.growth.map((g) =>
        h("li", null, h("h3", null, g.weakness), h("p", null, h("span", { class: "pill pill--green" }, "Plan"), " ", g.plan)),
      ),
    ),
  );

  const resume = [
    section(
      "experience",
      "Experience",
      h(
        "ul",
        { class: "stack" },
        data.experience.map((e) => h("li", null, row(e.title, e.period.label), h("p", null, e.description))),
      ),
    ),
    section(
      "education",
      "Education",
      h("ul", { class: "stack" }, data.education.map((e) => h("li", null, h("h3", null, e.title), e.details.map((d) => h("p", null, d))))),
    ),
    section(
      "certifications",
      "Certifications",
      h("ul", { class: "stack" }, data.certifications.map((c) => h("li", null, h("h3", null, c.title), h("p", null, c.issuer)))),
    ),
  ];

  const extracurriculars = section(
    "extracurriculars",
    "Extracurriculars",
    h("ul", { class: "stack" }, data.extracurriculars.map((e) => h("li", null, h("h3", null, e.title), h("p", null, e.detail)))),
  );

  const goals = section(
    "goals",
    "Goals",
    h("ul", { class: "stack" }, data.goals.map((g) => h("li", null, row(g.goal, g.horizon)))),
  );

  const projects = section(
    "projects",
    "Projects",
    h(
      "ul",
      { class: "grid" },
      data.projects.map((p) =>
        h("li", { class: "card" }, h("h3", null, p.href ? h("a", { href: p.href, target: "_blank", rel: "noopener" }, p.name) : p.name), h("p", null, p.description)),
      ),
    ),
  );

  const contact = section(
    "contact",
    "Contact",
    h(
      "ul",
      { class: "contact" },
      data.contact.map((c) => h("li", null, h("span", { class: "meta" }, c.label), h("a", { href: c.href, target: "_blank", rel: "noopener" }, c.value))),
    ),
  );

  app.append(
    hero(),
    section("about", "About", h("p", { class: "lead" }, data.about)),
    schoolWork,
    developing,
    skills,
    strengths,
    growth,
    ...resume,
    extracurriculars,
    goals,
    projects,
    contact,
  );
})();
