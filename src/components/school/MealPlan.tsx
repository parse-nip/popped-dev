"use client";

import { useState } from "react";

type Meal = {
  time: string;
  name: string;
  note?: string;
  foods: string[];
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
};

type Day = {
  id: string;
  label: string;
  note: string;
  meals: Meal[];
  total: { kcal: number; protein: number; carbs: number; fat: number };
};

const MACROS = [
  { key: "carbs", label: "Carbs", kcalPerGram: 4 },
  { key: "protein", label: "Protein", kcalPerGram: 4 },
  { key: "fat", label: "Fat", kcalPerGram: 9 },
] as const;

/** Interactive view of the Sports Nutrition meal plans. Content comes from experience.json. */
export function MealPlan({
  days,
  targets,
  foodSources,
}: {
  days: Day[];
  targets: { label: string; value: string }[];
  foodSources: { macro: string; foods: string[] }[];
}) {
  const [dayId, setDayId] = useState(days[0]?.id);
  const day = days.find((d) => d.id === dayId) ?? days[0];
  const maxKcal = Math.max(...days.flatMap((d) => d.meals.map((m) => m.kcal)));
  const fmt = (n: number) => n.toLocaleString("en-US");

  return (
    <div
      className="meal-plan"
      data-design-id="schoolwork.mealplan"
      data-source-file="src/components/school/MealPlan.tsx"
    >
      <div className="meal-plan-bar">
        <div className="muscle-explorer-regions" role="tablist" aria-label="Meal plan">
          {days.map((d) => (
            <button
              key={d.id}
              type="button"
              role="tab"
              aria-selected={d.id === day.id}
              className="muscle-explorer-region"
              onClick={() => setDayId(d.id)}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="meal-plan-summary">
        <div className="meal-plan-total">
          <span className="meal-plan-total-value">{fmt(day.total.kcal)}</span>
          <span className="meal-plan-total-label">kcal · {day.note}</span>
        </div>
        <dl className="meal-plan-macros">
          {MACROS.map((m) => (
            <div key={m.key}>
              <dt>
                <span className={`meal-plan-swatch meal-plan-swatch--${m.key}`} aria-hidden="true" />
                {m.label}
              </dt>
              <dd>{day.total[m.key]} g</dd>
            </div>
          ))}
        </dl>
      </div>

      <ol className="meal-plan-meals" key={day.id}>
        {day.meals.map((meal, i) => {
          const parts = MACROS.map((m) => ({ ...m, grams: meal[m.key], kcal: meal[m.key] * m.kcalPerGram }));
          const macroKcal = parts.reduce((s, p) => s + p.kcal, 0) || 1;
          return (
            <li key={`${meal.time}-${i}`} className="meal-plan-meal">
              <span className="meal-plan-time">{meal.time}</span>
              <div className="meal-plan-meal-body">
                <div className="meal-plan-meal-head">
                  <h4>
                    {meal.name}
                    {meal.note ? <span className="meal-plan-note"> · {meal.note}</span> : null}
                  </h4>
                  <span className="meal-plan-kcal">{fmt(meal.kcal)} kcal</span>
                </div>
                <p className="meal-plan-foods">{meal.foods.join(" · ")}</p>
                <div
                  className="meal-plan-stack"
                  style={{ width: `${Math.max(8, (meal.kcal / maxKcal) * 100)}%` }}
                  role="img"
                  aria-label={`${meal.carbs} g carbs, ${meal.protein} g protein, ${meal.fat} g fat`}
                >
                  {parts
                    .filter((p) => p.grams > 0)
                    .map((p) => (
                      <span
                        key={p.key}
                        className={`meal-plan-seg meal-plan-swatch--${p.key}`}
                        style={{ flexGrow: p.kcal / macroKcal }}
                        title={`${p.label}: ${p.grams} g (${Math.round((p.kcal / macroKcal) * 100)}% of calories)`}
                      />
                    ))}
                </div>
                <p className="meal-plan-grams">
                  C {meal.carbs} g · P {meal.protein} g · F {meal.fat} g
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="meal-plan-extras">
        <div>
          <h4 className="meal-plan-subhead">Daily targets</h4>
          <dl className="meal-plan-targets">
            {targets.map((t) => (
              <div key={t.label}>
                <dt>{t.label}</dt>
                <dd>{t.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h4 className="meal-plan-subhead">Food sources</h4>
          <dl className="meal-plan-targets">
            {foodSources.map((s) => (
              <div key={s.macro}>
                <dt>{s.macro}</dt>
                <dd>{s.foods.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
