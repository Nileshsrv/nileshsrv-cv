import { monologue, sceneById } from '../content/story';
import { Video } from './Video';
import { Chyron, SceneTitle } from './bits';

export function Commute() {
  const scene = sceneById('commute');
  return (
    <section id="commute" className="scene commute" aria-labelledby="commute-h">
      <div className="commute__pin">
        <div className="commute__bg">
          <Video name="carriage" />
          <div className="tint tint--red" />
          <div className="commute__dawn" aria-hidden="true" />
        </div>
        <Chyron scene={scene} />
        <div className="commute__grid">
          <div className="commute__text">
            <SceneTitle scene={scene} id="commute-h" />
            <p className="commute__head">{monologue.commute.head}</p>
            <ol className="commute__lines">
              {monologue.commute.lines.map((l, i) => (
                <li key={l} className="commute__line">
                  <span className="mono commute__i">0{i + 1}</span>
                  <span>{l}</span>
                </li>
              ))}
            </ol>
          </div>
          <figure className="frame frame--tall commute__frame">
            <Video name="platform" />
            <figcaption className="board-sign mono" aria-hidden="true">
              <span className="board-sign__row">
                <b>L1</b> <span>VIT · SOLKRIT · LAB</span> <em>06:12</em>
              </span>
              <span className="board-sign__row board-sign__sun">
                <span>SUNRISE</span> <em>06:14</em>
              </span>
              <span className="board-sign__row board-sign__blink">TRAIN ARRIVING</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
