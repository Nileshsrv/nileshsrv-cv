import { unlocks, beyondTheLab } from '../content/achievements';
import { skills } from '../content/skills';
import { monologue, sceneById } from '../content/story';
import { Video } from './Video';
import { Chyron, SceneTitle } from './bits';

export function AfterHours() {
  const scene = sceneById('afterhours');
  const rowA = unlocks.slice(0, 8).map((u) => u.title);
  const rowB = unlocks.slice(8).map((u) => u.title);
  return (
    <section id="afterhours" className="scene afterhours" aria-labelledby="after-h">
      <div className="afterhours__bg">
        <Video name="screens" />
        <div className="tint tint--matrix" />
      </div>
      <Chyron scene={scene} />
      <div className="marquee" aria-hidden="true">
        <div className="marquee__row marquee__row--a">
          {[...rowA, ...rowA].map((t, i) => (
            <span key={i}>{t} <i>✦</i></span>
          ))}
        </div>
        <div className="marquee__row marquee__row--b">
          {[...rowB, ...rowB].map((t, i) => (
            <span key={i}>{t} <i>✦</i></span>
          ))}
        </div>
      </div>
      <div className="wrap afterhours__inner">
        <SceneTitle scene={scene} id="after-h" />
        <p className="afterhours__head">{monologue.afterhours.head}</p>
        <ol className="log mono">
          {unlocks.map((u, i) => (
            <li key={u.title} className="log__row">
              <span className="log__i">{String(i + 1).padStart(3, '0')}</span>
              <span className="log__ok">[ OK ]</span>
              <span className="log__t">{u.title}</span>
              {u.note && <span className="log__n">{u.note}</span>}
            </li>
          ))}
        </ol>
        <div className="afterhours__cols">
          <section aria-labelledby="beyond-h" className="dump">
            <h3 id="beyond-h" className="mono">$ cat beyond_the_lab.txt</h3>
            <ul>
              {beyondTheLab.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="stack-h" className="dump">
            <h3 id="stack-h" className="mono">$ ls ~/stack</h3>
            <dl>
              {skills.map((g) => (
                <div key={g.id}>
                  <dt className="mono">{g.label}/</dt>
                  <dd>{g.tools.join('  ·  ')}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </section>
  );
}
