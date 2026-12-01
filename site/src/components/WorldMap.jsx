import { useEffect, useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath, geoInterpolate } from 'd3-geo';
import { feature } from 'topojson-client';

const W = 960;
const H = 500;

// Natural Earth land outlines (public domain), via the world-atlas package.
let landPromise = null;
function loadLand() {
  if (!landPromise) {
    landPromise = import('world-atlas/land-50m.json').then((m) => {
      const topo = m.default || m;
      return feature(topo, topo.objects.land);
    });
  }
  return landPromise;
}

const projection = geoNaturalEarth1().scale(175).translate([W / 2, H / 2 + 20]);
const path = geoPath(projection);

function arc(a, b) {
  // A gently curved great-circle line between two places.
  const interp = geoInterpolate([a.lon, a.lat], [b.lon, b.lat]);
  const pts = [];
  for (let i = 0; i <= 24; i++) pts.push(projection(interp(i / 24)));
  return 'M' + pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join('L');
}

export default function WorldMap({ steps, active }) {
  const [land, setLand] = useState(null);
  useEffect(() => {
    let alive = true;
    loadLand().then((l) => alive && setLand(l));
    return () => {
      alive = false;
    };
  }, []);

  const landPath = useMemo(() => (land ? path(land) : ''), [land]);

  const placed = steps.map((s, i) => {
    if (!s.info) return null;
    const [x, y] = projection([s.info.lon, s.info.lat]);
    return { i, x, y, step: s };
  });

  // Camera: frame the current place and the place the word came from.
  const cur = placed[active] || [...placed.slice(0, active + 1)].reverse().find(Boolean) || null;
  let prev = null;
  for (let j = active - 1; j >= 0; j--) {
    if (placed[j]) {
      prev = placed[j];
      break;
    }
  }
  let k = 1;
  let cx = W / 2;
  let cy = H / 2;
  if (cur) {
    const xs = [cur.x, prev ? prev.x : cur.x];
    const ys = [cur.y, prev ? prev.y : cur.y];
    const dx = Math.max(...xs) - Math.min(...xs);
    const dy = Math.max(...ys) - Math.min(...ys);
    k = Math.max(1.3, Math.min(4.5, 0.55 * W / (dx || 1), 0.55 * H / (dy || 1)));
    cx = (Math.max(...xs) + Math.min(...xs)) / 2;
    cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  }
  const transform = `translate(${W / 2}px, ${H / 2}px) scale(${k}) translate(${-cx}px, ${-cy}px)`;

  // Connect consecutive placed steps up to the active one.
  const segments = [];
  let last = null;
  placed.forEach((p) => {
    if (!p) return;
    if (last && (last.x !== p.x || last.y !== p.y)) {
      segments.push({ from: last, to: p, d: arc(last.step.info, p.step.info), reached: p.i <= active });
    }
    last = p;
  });

  const activeStep = steps[active];
  const unplaced = activeStep && !activeStep.info;

  return (
    <figure className="map" aria-label="Map of where this word traveled">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <rect width={W} height={H} className="map-sea" />
        <g className="map-camera" style={{ transform }}>
          <path d={landPath} className="map-land" />
          {segments.map((s, i) => (
            <path
              key={i}
              d={s.d}
              className={`map-route ${s.reached ? 'is-reached' : ''}`}
              style={{ strokeWidth: 2.2 / k }}
            />
          ))}
          {placed.map((p) =>
            p ? (
              <g key={p.i} className={`map-pin ${p.i === active ? 'is-active' : ''} ${p.i < active ? 'is-past' : ''}`}>
                {p.step.reconstructed && (
                  <circle cx={p.x} cy={p.y} r={22 / k} className="map-halo" style={{ strokeWidth: 1.5 / k }} />
                )}
                <circle cx={p.x} cy={p.y} r={(p.i === active ? 7 : 4.5) / k} style={{ strokeWidth: 2 / k }} />
                {p.i === active && (
                  <text x={p.x} y={p.y - 14 / k} style={{ fontSize: 15 / k, strokeWidth: 4 / k }}>
                    {p.step.langName}
                  </text>
                )}
              </g>
            ) : null,
          )}
        </g>
      </svg>
      <figcaption>
        {activeStep?.info ? (
          <>
            <strong>{activeStep.langName}</strong>
            <span> · {activeStep.info.region}</span>
            {activeStep.info.era && <span> · {activeStep.info.era}</span>}
          </>
        ) : unplaced ? (
          <>
            <strong>{activeStep.langName}</strong>
            <span> · We don’t have a location for this language yet.</span>
          </>
        ) : null}
        <span className="map-note">
          Dots show rough regions where each language was spoken. Dashed rings mark reconstructed languages, whose homelands are scholarly estimates.
        </span>
      </figcaption>
    </figure>
  );
}
