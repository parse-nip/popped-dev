"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

export type Muscle = {
  id: string;
  name: string;
  region: string;
  action: string[];
  origin: string[];
  insertion: string[];
  photo: string;
  pin?: { x: number; y: number };
};

/** Interactive version of the Skeletal Muscles presentation. Content comes from experience.json. */
export function MuscleExplorer({ muscles }: { muscles: Muscle[] }) {
  const regions = useMemo(() => [...new Set(muscles.map((m) => m.region))], [muscles]);
  const [index, setIndex] = useState(0);
  const [quiz, setQuiz] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const muscle = muscles[index];
  const inRegion = muscles
    .map((m, i) => ({ m, i }))
    .filter(({ m }) => m.region === muscle.region);

  const go = useCallback(
    (next: number) => {
      setIndex(((next % muscles.length) + muscles.length) % muscles.length);
      setRevealed(false);
    },
    [muscles.length],
  );

  useEffect(() => {
    muscles.forEach((m, i) => {
      if (Math.abs(i - index) === 1) new Image().src = m.photo;
    });
  }, [index, muscles]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight") go(index + 1);
    if (e.key === "ArrowLeft") go(index - 1);
  }

  const hidden = quiz && !revealed;

  return (
    <div
      className="muscle-explorer"
      data-design-id="schoolwork.explorer"
      data-source-file="src/components/school/MuscleExplorer.tsx"
      onKeyDown={onKeyDown}
    >
      <div className="muscle-explorer-bar">
        <div className="muscle-explorer-regions" role="tablist" aria-label="Body region">
          {regions.map((region) => {
            const first = muscles.findIndex((m) => m.region === region);
            const count = muscles.filter((m) => m.region === region).length;
            const active = region === muscle.region;
            return (
              <button
                key={region}
                type="button"
                role="tab"
                aria-selected={active}
                className="muscle-explorer-region"
                onClick={() => go(first)}
              >
                {region}
                <span className="muscle-explorer-count">{count}</span>
              </button>
            );
          })}
        </div>
        <label className="muscle-explorer-quiz">
          <input
            type="checkbox"
            checked={quiz}
            onChange={(e) => {
              setQuiz(e.target.checked);
              setRevealed(false);
            }}
          />
          Quiz me
        </label>
      </div>

      <div className="muscle-explorer-list" aria-label={`${muscle.region} muscles`}>
        {inRegion.map(({ m, i }) => (
          <button
            key={m.id}
            type="button"
            className="muscle-explorer-chip"
            aria-pressed={i === index}
            onClick={() => go(i)}
          >
            {m.name}
          </button>
        ))}
      </div>

      <div className="muscle-explorer-body">
        <figure className="muscle-explorer-photo">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized photos */}
          <img
            key={muscle.id}
            src={muscle.photo}
            alt={`${muscle.name} labeled on a classroom anatomy model`}
          />
          {muscle.pin ? (
            <span
              className="muscle-explorer-pin"
              style={{ left: `${muscle.pin.x}%`, top: `${muscle.pin.y}%` }}
              aria-hidden="true"
            />
          ) : null}
        </figure>

        <div className="muscle-explorer-info" aria-live="polite">
          <p className="muscle-explorer-kicker">
            {muscle.region} · {index + 1} of {muscles.length}
          </p>
          <h3 className="muscle-explorer-name">{muscle.name}</h3>

          <dl className="muscle-explorer-facts">
            <div>
              <dt>Action</dt>
              <dd>
                {hidden ? (
                  <button
                    type="button"
                    className="muscle-explorer-reveal"
                    onClick={() => setRevealed(true)}
                  >
                    What does it do? Reveal
                  </button>
                ) : (
                  <ul>
                    {muscle.action.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                )}
              </dd>
            </div>
            <div>
              <dt>Origin</dt>
              <dd>
                <ul>
                  {muscle.origin.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt>Insertion</dt>
              <dd>
                <ul>
                  {muscle.insertion.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>

          <div className="muscle-explorer-nav">
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous muscle">
              ←
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next muscle">
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
