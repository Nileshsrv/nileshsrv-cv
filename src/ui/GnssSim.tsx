import { useId, useMemo, useState } from 'react';

// Illustrative model of the Solkrit idea, not bench data.
// A 2-hour trip in 5-minute segments. GNSS duty cycle depends on what the device is doing.
type Seg = 'parked' | 'moving' | 'fence';
const TRIP: Seg[] = [
  'parked', 'parked', 'parked', 'moving', 'moving', 'fence', 'moving', 'parked',
  'parked', 'parked', 'parked', 'moving', 'fence', 'fence', 'moving', 'parked',
  'parked', 'parked', 'moving', 'moving', 'fence', 'moving', 'parked', 'parked',
];
const DUTY: Record<Seg, number> = { parked: 0.1, moving: 0.5, fence: 1 };
const BASE_MA = 6; // MCU + radio idle
const GNSS_MA = 22; // receiver acquiring/tracking
const CELL_MAH = 2000;

type Mode = 'continuous' | 'geofenced';

function model(mode: Mode) {
  const duty = TRIP.map((s) => (mode === 'continuous' ? 1 : DUTY[s]));
  const avg = BASE_MA + (GNSS_MA * duty.reduce((a, b) => a + b, 0)) / duty.length;
  return { duty, avg, hours: CELL_MAH / avg };
}

export function GnssSim() {
  const [mode, setMode] = useState<Mode>('continuous');
  const name = useId();
  const cont = useMemo(() => model('continuous'), []);
  const geo = useMemo(() => model('geofenced'), []);
  const cur = mode === 'continuous' ? cont : geo;
  const drop = Math.round((1 - geo.avg / cont.avg) * 100);

  return (
    <section className="gnss" aria-labelledby={`${name}-h`}>
      <div className="gnss__head">
        <h3 id={`${name}-h`}>GNSS power-save simulator</h3>
        <p className="silk">Illustrative model · not bench data</p>
      </div>
      <fieldset className="seg">
        <legend className="sr-only">Polling strategy</legend>
        {(['continuous', 'geofenced'] as Mode[]).map((m) => (
          <label key={m} className={`seg__opt${mode === m ? ' is-on' : ''}`}>
            <input type="radio" name={name} value={m} checked={mode === m} onChange={() => setMode(m)} />
            {m === 'continuous' ? 'Continuous GNSS' : 'Dynamic geofenced polling'}
          </label>
        ))}
      </fieldset>

      <div className="gnss__bars" role="img" aria-label={`GNSS on-time per 5-minute segment over a 2-hour trip, ${mode === 'continuous' ? 'always on' : 'duty-cycled by motion and geofence proximity'}.`}>
        {cur.duty.map((d, i) => (
          <span key={i} className={`gnss__bar gnss__bar--${TRIP[i]}`} style={{ height: `${Math.max(6, d * 100)}%` }} />
        ))}
      </div>
      <div className="gnss__legend silk" aria-hidden="true">
        <span><i className="k k--parked" />parked</span>
        <span><i className="k k--moving" />moving</span>
        <span><i className="k k--fence" />near geofence</span>
      </div>

      <dl className="gnss__read" aria-live="polite">
        <div>
          <dt className="silk">Avg draw</dt>
          <dd>{cur.avg.toFixed(1)} mA</dd>
        </div>
        <div>
          <dt className="silk">Est. runtime · {CELL_MAH} mAh</dt>
          <dd>{Math.round(cur.hours)} h</dd>
        </div>
        <div>
          <dt className="silk">vs continuous</dt>
          <dd className={mode === 'geofenced' ? 'is-pass' : ''}>{mode === 'geofenced' ? `−${drop}% draw` : 'baseline'}</dd>
        </div>
      </dl>
      <p className="gnss__note">
        The shipped firmware polls GNSS only when motion or geofence proximity needs a fix. On Solkrit hardware that cut battery draw by
        <strong> more than 40%</strong>. The numbers above come from this toy model, not from that hardware.
      </p>
    </section>
  );
}
