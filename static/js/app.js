/* global React, ReactDOM, htm, LEO */
// Layout follows the Nerfies project-page template (Bulma). Content is in data.js.
(function () {
  const { useState, useEffect, useRef } = React;
  const html = htm.bind(React.createElement);
  const D = window.LEO;

  const refNumber = (key) => D.references.findIndex((r) => r.key === key) + 1;
  // Video tabs: the table's tasks plus any video-only task (its name and goal are given in videoTasks).
  const videoTasks = D.videoTasks.map((v) => Object.assign({}, D.tasks.find((t) => t.id === v.id), v));
  const taskById = (id) => videoTasks.find((t) => t.id === id);

  /* ---------- small pieces ---------- */

  function Cite({ k }) {
    const n = refNumber(k);
    const ref = D.references[n - 1];
    // Carries its own leading space, so write it directly after the word it follows.
    return html`${'\u00a0'}<a className="cite" href=${'#ref-' + k} title=${ref.authors + '. ' + ref.title + '. ' + ref.venue}>[${n}]</a>`;
  }

  function Tabs({ items, value, onChange, label }) {
    return html`
      <div className="tabs is-centered is-boxed" role="tablist" aria-label=${label}>
        <ul>
          ${items.map(
            (it) => html`
              <li key=${it.id} className=${it.id === value ? 'is-active' : ''}>
                <a role="tab" href="#" aria-selected=${it.id === value} onClick=${(e) => { e.preventDefault(); onChange(it.id); }}>${it.name}</a>
              </li>
            `
          )}
        </ul>
      </div>
    `;
  }

  // One side-by-side clip. The label bar burned into the video is cropped off
  // and replaced by the labels rendered here.
  function Clip({ clip, autoplay }) {
    const ref = useRef(null);
    useEffect(() => {
      const v = ref.current;
      if (!v || !('IntersectionObserver' in window)) return undefined;
      const io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) v.play().catch(() => {});
          else v.pause();
        },
        { threshold: 0.5 }
      );
      io.observe(v);
      return () => io.disconnect();
    }, [clip.file]);
    return html`
      <figure className="clip">
        <div className="clip-labels">
          ${clip.panels.map(
            ([policy, ok]) => html`
              <div key=${policy} className="clip-label">
                <span className="clip-policy">${D.policies[policy]}</span>
                <span className=${'outcome ' + (ok ? 'ok' : 'bad')}>${ok ? 'Success' : 'Failure'}</span>
              </div>
            `
          )}
        </div>
        <div className="clip-frame">
          <video
            key=${clip.file}
            ref=${ref}
            controls
            loop
            muted
            playsInline
            autoPlay=${autoplay}
            preload=${autoplay ? 'auto' : 'none'}
            poster=${'./videos/' + clip.file + '.jpg'}
            src=${'./videos/' + clip.file + '.mp4'}
          ></video>
        </div>
      </figure>
    `;
  }

  /* ---------- sections ---------- */

  function Header() {
    return html`
      <section className="hero">
        <div className="hero-body">
          <div className="container is-max-desktop has-text-centered">
            <h1 className="title is-1 publication-title">${D.title}</h1>
            <div className="is-size-5 publication-authors">
              ${D.authors.map(
                (a, i) => html`<span key=${a} className="author-block">${a}${i < D.authors.length - 1 ? ',' : ''}${' '}</span>`
              )}
            </div>
            <div className="is-size-5 publication-authors">
              <span className="author-block">${D.affiliation}</span>
            </div>
            <div className="is-size-6 publication-authors author-note">${D.authorNote}</div>
            <div className="publication-links">
              <span className="link-block">
                <a href="#results" className="button is-normal is-rounded is-dark">
                  <span className="icon"><i className="fas fa-table"></i></span><span>Results</span>
                </a>
              </span>
              <span className="link-block">
                <a href="#videos" className="button is-normal is-rounded is-dark">
                  <span className="icon"><i className="fas fa-video"></i></span><span>Videos</span>
                </a>
              </span>
              <span className="link-block">
                <a href="https://github.com/RoboTwin-Platform/RMBench" className="external-link button is-normal is-rounded is-dark">
                  <span className="icon"><i className="fab fa-github"></i></span><span>RMBench</span>
                </a>
              </span>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function Teaser() {
    return html`
      <section className="hero teaser">
        <div className="container is-max-desktop">
          <div className="hero-body">
            <${Clip} clip=${D.heroClip} autoplay=${true} />
            <h2 className="subtitle has-text-centered teaser-caption">
              Rearrange Blocks from the same initial scene. ACT without memory fails, and ACT with a memory of
              the episode completes the task. Played at 2× speed.
            </h2>
          </div>
        </div>
      </section>
    `;
  }

  function Abstract() {
    return html`
      <section className="section">
        <div className="container is-max-desktop">
          <div className="columns is-centered has-text-centered">
            <div className="column is-four-fifths">
              <h2 className="title is-3">Abstract</h2>
              <div className="content has-text-justified">
                <p>
                  Action Chunking with Transformers (ACT)<${Cite} k="act" /> is a strong and lightweight baseline
                  for imitation-based robotic manipulation, but the policy conditions only on the current
                  observation and has no mechanism for retaining information from earlier in an episode. This
                  limits its performance on tasks where the correct action depends on events that are no longer
                  visible, such as which object was moved, which steps have been completed, or what a previous
                  state looked like. Current policies often use vision-language models to provide an overview of
                  the history through selected frames and text descriptions, which is compute heavy at inference
                  time and loses information by compressing spatio-temporal features into natural language.
                </p>
                <p>
                  We add two kinds of memory to ACT: a frame memory read through cross-attention, following
                  Gated Memory Policy<${Cite} k="gmp" />, and a memory head that predicts where the robot's next
                  contact will be and gives that point to ACT as a goal. We evaluate them on three tasks from
                  RMBench<${Cite} k="rmbench" />, a benchmark of memory-dependent bimanual manipulation. Averaged
                  over three training seeds, a memory that stores only past joint positions and time raises ACT
                  from 0% to 72% on Rearrange Blocks and from 11% to 100% on Put Back Block, ahead of the same
                  memory with images (51% and 68%). Gating the memory lowers the success rate. On Observe and
                  Pick Up, where ACT without memory averages 2-3%, the memory head reaches 10-16% in one seed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function Method() {
    return html`
      <section className="section" id="method">
        <div className="container is-max-desktop">
          <div className="columns is-centered">
            <div className="column is-four-fifths">
              <h2 className="title is-3 has-text-centered">Method</h2>
              <div className="content has-text-justified">
                <p>
                  ACT<${Cite} k="act" /> predicts a chunk of future actions from the current camera images and
                  joint positions. We keep the policy and its training recipe unchanged and add a memory of the
                  episode in two ways, each trained and evaluated separately.
                </p>
                <h3 className="title is-5">Frame memory</h3>
                <p>
                  Following Gated Memory Policy<${Cite} k="gmp" />, the first frame and every fourth past frame
                  of the episode are stored as one token each, so that at step <i>t</i> the memory is
                  <i> M<sub>t</sub></i> = {<i>m</i><sub>0</sub>, <i>m</i><sub>4</sub>, <i>m</i><sub>8</sub>, ...}.
                  A token <i>m<sub>k</sub></i> encodes the camera images, the joint positions and the time step
                  of frame <i>k</i>. A cross-attention sublayer added to the ACT decoder reads the memory and
                  updates the action queries <i>q</i> as
                </p>
                <p className="eq">
                  <i>q'</i> = <i>q</i> + <i>g<sub>t</sub></i> CrossAttn(<i>q</i>, <i>M<sub>t</sub></i>),
                </p>
                <p>
                  where the gate <i>g<sub>t</sub></i> is 0 or 1 and is computed from the current observation.
                  With the gate closed the model reduces to the original ACT.
                </p>
                <p>
                  We evaluate four versions of this memory. In ${D.policies.memory} the gate is fixed open, so
                  the memory is read at every step. In ${D.policies.gated} the gate is calibrated as in Gated
                  Memory Policy and then frozen, and it decides at each step whether the memory is read.
                  ${' '}${D.policies.firstFrame} stores only the first frame. In ${D.policies.armHistory} the image
                  features are removed from every token, so the memory holds only past joint positions and
                  time steps.
                </p>
                <h3 className="title is-5">Memory head</h3>
                <p>
                  The second variant separates remembering from acting. A small memory head (about 1M parameters)
                  reads frozen DINOv2<${Cite} k="dinov2" /> features of the head camera, keeps a memory of the episode, and predicts
                  where the robot's next contact will be: a gripper closing or opening, as a cell of the camera
                  image. ACT receives this point, lifted to 3D, and the head's confidence as one extra input
                  token. In ${D.policies.headB}, ACT is trained first on the true next-contact image point and then on
                  the head's predictions; in ${D.policies.headA} it sees only the predictions.
                </p>
                <p>
                  At step <i>t</i> the head keeps, as its memory <i>M<sub>t</sub></i>, the <i>K</i> = 8 image
                  patches with the highest learned importance seen so far, together with the places of past
                  contacts. From the current DINOv2 features φ(<i>o<sub>t</sub></i>) and the memory, it predicts a
                  distribution over the 15 × 20 cells of the head-camera image and a "finished" class:
                </p>
                <p className="eq">
                  <i>p<sub>t</sub></i> = Head(φ(<i>o<sub>t</sub></i>), <i>M<sub>t</sub></i>),
                  ${'\u2003'}<i>ĉ<sub>t</sub></i> = argmax<sub><i>c</i></sub> <i>p<sub>t</sub></i>(<i>c</i>).
                </p>
                <p>
                  ACT receives the chosen cell's image coordinates, the same point lifted to 3D, and the
                  confidence <i>p<sub>t</sub></i>(<i>ĉ<sub>t</sub></i>) as one extra input token.
                </p>
                <figure className="memviz">
                  <video controls loop muted playsInline autoPlay preload="metadata"
                    poster="./videos/memory_head_observe.jpg" src="./videos/memory_head_observe.mp4"></video>
                  <figcaption>
                    The memory head on a held-out Observe and Pick Up demonstration, seen from the head camera
                    (half speed). Yellow boxes are the image patches the head keeps in memory, numbered by
                    importance (1 = most important); a dashed box is a remembered patch the camera can no longer
                    see. The red box is the cell where the head expects the next contact, with its confidence.
                    After the wall hides the shelf, the most important memory is still the car shown on it, and
                    the prediction stays on the matching car on the table until the grasp, when the head reports
                    FINISHED. On held-out demonstrations it picks the right object in 90% of decisions.
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  // A reported number, or a list of our per-seed results (shown as the mean, with the seeds below).
  const mean = (v) => (Array.isArray(v) ? v.reduce((a, b) => a + b, 0) / v.length : v);

  function Cell({ value, best }) {
    if (value === null || value === undefined) {
      return html`<td className="num na" title="Not evaluated">n/a</td>`;
    }
    const m = Math.round(mean(value));
    const shown = best ? html`<b>${m}</b>` : m;
    if (!Array.isArray(value)) return html`<td className="num">${shown}</td>`;
    return html`
      <td className="num">
        ${shown}
        <span className="seeds">${value.length > 1 ? value.join(' / ') : '1 seed'}</span>
      </td>
    `;
  }

  function Results() {
    const cols = D.tasks.map((t) => t.id);
    const all = D.results.reduce((acc, g) => acc.concat(g.rows), []);
    const best = {};
    cols.forEach((c) => {
      best[c] = Math.max.apply(null, all.map((r) => (r[c] == null ? -1 : Math.round(mean(r[c])))));
    });
    return html`
      <section className="section" id="results">
        <div className="container is-max-desktop">
          <div className="columns is-centered">
            <div className="column is-four-fifths">
              <h2 className="title is-3 has-text-centered">Results</h2>
              <div className="content has-text-justified">
                <p>
                  We use three RMBench tasks. In Rearrange Blocks the policy must remember which steps it has
                  already completed, in Put Back Block the mat a block started on, and in Observe and Pick Up
                  an object that was shown and then hidden. All of our policies are trained from scratch with
                  the RMBench ACT recipe<${Cite} k="rmbench" /> (6,000 epochs, batch size 8) on 40 demonstrations
                  per task, with 10 more held out (RMBench trains on all 50), and evaluated over 100 rollouts
                  with temporal aggregation.
                </p>
              </div>
              <div className="table-container">
                <table className="table is-fullwidth results">
                  <caption>
                    Table 1. Success rate (%) over 100 rollouts. For our policies the large number is the mean
                    over training seeds and the small numbers are seeds 0 / 1 / 2. The best result in each
                    column is in bold.
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Policy</th>
                      ${D.tasks.map((t) => html`<th key=${t.id} scope="col" className="num">${t.name}</th>`)}
                    </tr>
                  </thead>
                  ${D.results.map(
                    (g) => html`
                      <tbody key=${g.group}>
                        <tr className="group">
                          <th colSpan="4" scope="colgroup">${g.group}${g.cite && html`<${Cite} k=${g.cite} />`}</th>
                        </tr>
                        ${g.rows.map(
                          (r) => html`
                            <tr key=${r.policy || r.label}>
                              <th scope="row">${r.label || D.policies[r.policy]}${r.cite ? html`<${Cite} k=${r.cite} />` : ''}</th>
                              ${cols.map((c) => html`<${Cell} key=${c} value=${r[c]} best=${r[c] != null && Math.round(mean(r[c])) === best[c]} />`)}
                            </tr>
                          `
                        )}
                      </tbody>
                    `
                  )}
                </table>
              </div>
              <div className="content has-text-justified">
                <p>
                  ${D.policies.rmbenchAct} is the ACT implementation released with RMBench<${Cite} k="rmbench" /> through
                  XPolicyLab<${Cite} k="xpolicylab" />, trained by us. ${D.policies.ourAct} is
                  our own code with the memory removed, and is the baseline for the frame memories.
                  The other rows are the numbers reported in<${Cite} k="rmbench" /> and<${Cite} k="imprint" />.
                </p>
                <p>
                  The arm-history memory, which stores no images, is the strongest variant on the two block
                  tasks: 72% on Rearrange Blocks and 100% on Put Back Block, where it succeeds for every seed.
                  The frame memory with images scores 51% and 68%, so on these tasks the gain comes from the
                  history of the arm rather than from past images. On Put Back Block, the frame memory returns
                  the block to the right mat whenever it picks it up, but in seed 0 it never picks it up when
                  the block starts on the back mat. With a learned gate, success falls to 10% and 17%; on Rearrange Blocks
                  the gate opened on only 7% of steps (seed 0).
                </p>
                <p>
                  Results vary across training seeds, for ACT without memory as well as with it. The official
                  ACT code scores 38%, 0% and 0% on Rearrange Blocks, and the frame memory 100%, 45% and 8%
                  (48% and 58% for two more seeds).
                </p>
                <p>
                  Observe and Pick Up is the hardest of the three tasks; the best result reported
                  in<${Cite} k="rmbench" /> and<${Cite} k="imprint" /> is 9%. The memory head reaches 10-16% in one seed.
                  Given the true grasp point instead of a prediction, ACT reaches 18%, so reaching and
                  grasping the varied objects limit this task more than memory does. Figure 1 shows where the
                  rollouts end. The memory head's goal is on the shown object in 69% of rollouts, but in 54 of
                  100 the robot never reaches any object. We also tried two ways to make ACT follow the head's goal more closely: fine-tuning on
                  the steps just before each contact, and retraining with the goal given relative to each
                  gripper, mild image augmentation and more weight on reaching motions. Neither beat the
                  memory-head policy above (7% and 12% on Observe and Pick Up, against 16%).
                </p>
              </div>
              <figure className="paper-figure">
                <img src="./static/images/fig_observe_outcomes.png"
                  alt="Stacked bars of the outcomes of 100 Observe and Pick Up rollouts for the two memory-head policies." />
                <figcaption>
                  Figure 1. Outcomes of 100 Observe and Pick Up rollouts per policy (training seed 0).
                </figcaption>
              </figure>
              <div className="table-container">
                <table className="table is-fullwidth results">
                  <caption>
                    Table 2. The memory head scored on its own (held-out demonstrations, no robot) and inside the
                    closed loop (ACT + memory head, 100 rollouts, training seed 0).
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Task</th>
                      <th scope="col" className="num">Head alone, held out</th>
                      <th scope="col" className="num">Head alone, out of fold</th>
                      <th scope="col" className="num">ACT + memory head</th>
                      <th scope="col">Most common failure (of 100)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr><th scope="row">Rearrange Blocks</th><td className="num">100</td><td className="num">96.5</td><td className="num">6</td><td>button press never registers (87)</td></tr>
                    <tr><th scope="row">Put Back Block</th><td className="num">100</td><td className="num">100</td><td className="num">68</td><td>block returned to the wrong mat (32)</td></tr>
                    <tr><th scope="row">Observe and Pick Up</th><td className="num">90</td><td className="num">75</td><td className="num">16</td><td>never reaches an object (54)</td></tr>
                  </tbody>
                </table>
              </div>
              <div className="content has-text-justified">
                <p>
                  The head columns are decision hits in %: the share of moments just before a grasp or release at
                  which the head's chosen image cell is within one cell of where the contact happens. Held out
                  means the 10 demonstrations not used for training; out of fold means each training demonstration
                  scored by a copy of the head that did not train on it. On its own the head names the right place
                  at nearly every decision; in closed loop most failures happen after that, when ACT does not reach
                  the object or the button press does not register.
                </p>
                <p>
                  We also ran one seed on Blocks Ranking Try, a long-horizon task with up to 3,500 steps. ACT
                  without memory scores 0%, the frame memory 44%, and the arm-history memory 99%. RMBench
                  reports 0% for ACT and 18% for Mem-0<${Cite} k="rmbench" />.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function Videos() {
    const [taskId, setTaskId] = useState(videoTasks[0].id);
    const [index, setIndex] = useState(0);
    const task = taskById(taskId);
    const clips = D.clips[taskId];
    const clip = clips[index];
    const pick = (id) => {
      setTaskId(id);
      setIndex(0);
    };
    return html`
      <section className="section" id="videos">
        <div className="container is-max-desktop">
          <h2 className="title is-3 has-text-centered">Rollout Videos</h2>
          <div className="columns is-centered">
            <div className="column is-four-fifths content has-text-justified">
              <p>
                Each video shows three policies on the same evaluation seed, so all three start from the same
                scene. Videos are from the head camera, except the ego-view clips; policies are from training
                seed 0.
              </p>
            </div>
          </div>
          <${Tabs} items=${videoTasks} value=${taskId} onChange=${pick} label="Task" />
          <p className="goal has-text-centered">${task.goal}</p>
          <div className="buttons is-centered" role="group" aria-label="Evaluation scene">
            ${clips.map(
              (c, i) => html`
                <button
                  key=${c.file}
                  aria-pressed=${i === index}
                  className=${'button is-small ' + (i === index ? 'is-dark' : '')}
                  onClick=${() => setIndex(i)}
                >
                  ${c.label}
                </button>
              `
            )}
          </div>
          <${Clip} clip=${clip} autoplay=${false} />
        </div>
      </section>
    `;
  }

  function Conclusion() {
    return html`
      <section className="section" id="conclusion">
        <div className="container is-max-desktop">
          <div className="columns is-centered">
            <div className="column is-four-fifths">
              <h2 className="title is-3 has-text-centered">Conclusion and Limitations</h2>
              <div className="content has-text-justified">
                <p>
                  Giving ACT a memory of the episode lets it solve tasks it cannot solve from the
                  current observation alone. On the two block tasks, a memory of past joint positions
                  and time steps is enough: it raises ACT from 0% to 72% on Rearrange Blocks and from
                  11% to 100% on Put Back Block, and adding images or a learned gate does not help. On
                  Observe and Pick Up the memory head remembers the shown object, but ACT often fails
                  to reach or grasp the object it is pointed to, so success stays at 10-16%.
                </p>
                <p>
                  Results vary widely across training seeds, and the memory-head policies were trained
                  with one seed. All policies are trained on 40 demonstrations per task and tested only
                  in simulation. The memory head predicts the next contact point, so it helps when the
                  missing information is a place, and it relies on ACT to carry out the motion.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function References() {
    const bib = `@misc{leo2026,
  author = {Firozi, Ammaar and Browning, Jake D. and Chen, Bo-Hung and Chou, Yu-Lun and Jacobs, Aaron and Bui, Linh-Co},
  title  = {LEO: Latent Episodic Overview for Action Chunking Transformers},
  year   = {2026},
  note   = {Course project, CMU 16-831 Introduction to Robot Learning}
}`;
    return html`
      <section className="section" id="BibTeX">
        <div className="container is-max-desktop content">
          <h2 className="title is-3">BibTeX</h2>
          <pre><code>${bib}</code></pre>
          <h2 className="title is-3" id="references">References</h2>
          <ol className="refs">
            ${D.references.map(
              (r) => html`
                <li key=${r.key} id=${'ref-' + r.key}>
                  ${r.authors.replace(/\.$/, '')}. <a href=${r.url}>${r.title}</a>. ${r.venue}.
                </li>
              `
            )}
          </ol>
          <h2 className="title is-3">Acknowledgements</h2>
          <p>
            RMBench<${Cite} k="rmbench" />, built on RoboTwin 2.0<${Cite} k="robotwin2" />, provides the simulator, tasks, expert demonstrations and evaluation code.
            This project was done for 16-831 Introduction to Robot Learning at Carnegie Mellon University, Fall 2026.
          </p>
        </div>
      </section>
    `;
  }

  function Footer() {
    return html`
      <footer className="footer">
        <div className="container">
          <div className="content has-text-centered">
            <p>
              CMU 16-831 Introduction to Robot Learning, Fall 2026. Last updated 1 December 2026.
              <br />
              Page template borrowed from <a href="https://nerfies.github.io/">Nerfies</a>.
            </p>
          </div>
        </div>
      </footer>
    `;
  }

  function App() {
    return html`
      <${React.Fragment}>
        <${Header} />
        <${Teaser} />
        <${Abstract} />
        <${Method} />
        <${Results} />
        <${Videos} />
        <${Conclusion} />
        <${References} />
        <${Footer} />
      <//>
    `;
  }

  ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} />`);
})();
