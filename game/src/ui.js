// ui.js — the DOM layer: scoreboard HUD, stamina bar, event feed, banners,
// and the full-screen overlays (title, pause, half-time, full-time, penalty).
// The canvas draws the match; the DOM draws text, so it stays sharp.
import { COACH, HOW_TO, STAT_LABELS } from './data.js';
import { portraitURL } from './characters.js';
import { formatClock, halfLabel, scoreText } from './state.js';

export function createUI(state, actions) {
  const el = {
    hud: document.getElementById('hud'),
    score: document.getElementById('score'),
    clock: document.getElementById('clock'),
    half: document.getElementById('half'),
    stamina: document.getElementById('stamina-fill'),
    staminaWrap: document.getElementById('stamina'),
    feed: document.getElementById('feed'),
    banner: document.getElementById('banner'),
    overlay: document.getElementById('overlay'),
    muteBtn: document.getElementById('mute-btn'),
  };
  const last = { score: '', clock: '', half: '', feed: '', overlay: '', stamina: -1 };

  // One stat bar per label: 5 segments, filled up to the player's value.
  function statBars(stats) {
    return STAT_LABELS.map((label) => {
      const key = label === 'MUD RESISTANCE' ? 'mud' : label.toLowerCase();
      const val = stats ? stats[key] : 0;
      const segs = [1, 2, 3, 4, 5].map((i) => `<i class="seg ${i <= val ? 'on' : ''}"></i>`).join('');
      return `<div class="stat-row"><span>${label}</span><span class="segs">${segs}</span></div>`;
    }).join('');
  }

  function rosterCard(p, isCoach) {
    const sub = isCoach ? 'COACH' : `${p.role}${p.captain ? ' (C)' : ''}${p.star ? ' ★' : ''}`;
    return `<div class="roster-card">
      <img class="portrait" src="${portraitURL(p.look, p.num)}" alt="${p.name}">
      <div class="roster-name">${p.name}</div>
      <div class="roster-nick">${p.nick ? `'${p.nick}'` : ''}&nbsp;</div>
      <div class="roster-role">${sub}</div>
      ${statBars(p.stats)}
    </div>`;
  }

  function titleHTML() {
    const mud = state.players.filter((p) => p.team === 0);
    const eagles = state.players.filter((p) => p.team === 1);
    return `
      <div class="panel title-panel">
        <div class="kicker">THE KAMPUNG CUP FINAL</div>
        <h1>KAMPUNG CUP</h1>
        <div class="subtitle">Underdogs of the Muddy Pitch</div>
        <p class="story">Dusk. Floodlights. A rain-soaked village pitch. Muddy Boots FC —
        farmers, fishermen and one schoolteacher — face the unbeaten Golden
        Eagles in the final. The Eagles' star striker Rian is the younger
        brother of Muddy Boots' captain Udin. Tonight, brothers collide
        with the Cup on the line.</p>
        <div class="roster-title">MUDDY BOOTS FC — MEET THE TEAM</div>
        <div class="roster">
          ${mud.map((p) => rosterCard(p, false)).join('')}
          ${rosterCard(COACH, true)}
        </div>
        <div class="opponents">GOLDEN EAGLES FC — ${eagles.map((p) => `${p.name} ${p.num} (${p.role})${p.star ? ' ★' : ''}`).join(' · ')}</div>
        <div class="stat-note">Stats matter: SPEED sets running pace, POWER sets shot pace, GRIT wins tackles and saves stamina, MUD RESISTANCE shrugs off the mud.</div>
        <div class="difficulty">
          <span>Difficulty:</span>
          ${['amateur', 'semiPro', 'pro'].map((d) => `
            <button data-action="difficulty" data-value="${d}"
              class="diff-btn ${state.difficulty === d ? 'selected' : ''}">${d === 'semiPro' ? 'Semi-Pro' : d[0].toUpperCase() + d.slice(1)}</button>`).join('')}
        </div>
        <button class="big-btn" data-action="start">START MATCH</button>
        <button class="link-btn" data-action="howto">How to Play</button>
        <div class="howto" id="howto-panel" style="display:none">
          ${HOW_TO.map((h) => `<div>${h}</div>`).join('')}
        </div>
        <div class="credit">An original arcade football game. Keyboard + mouse. No offsides. No fouls. Just football.</div>
      </div>`;
  }

  function pauseHTML() {
    return `
      <div class="panel small-panel">
        <h2>PAUSED</h2>
        <p class="score-line">${scoreText(state)} &nbsp;·&nbsp; ${formatClock(state)}</p>
        <button class="big-btn" data-action="resume">Resume</button>
        <button class="mid-btn" data-action="restart">Restart Match</button>
        <button class="mid-btn" data-action="quit">Quit to Title</button>
        <button class="mid-btn" data-action="mute">${state.muted ? 'Unmute (M)' : 'Mute (M)'}</button>
        <button class="link-btn" data-action="howto">How to Play</button>
        <div class="howto" id="howto-panel" style="display:none">
          ${HOW_TO.map((h) => `<div>${h}</div>`).join('')}
        </div>
      </div>`;
  }

  function halftimeHTML() {
    return `
      <div class="panel small-panel">
        <h2>HALF-TIME</h2>
        <p class="score-line big">${scoreText(state)}</p>
        <p>Shots: ${state.stats.shots[0]} — ${state.stats.shots[1]}</p>
        <p>The second half starts automatically…</p>
        <button class="big-btn" data-action="second-half">Start 2nd Half</button>
      </div>`;
  }

  function endingHTML() {
    const [s0, s1] = state.score;
    const pen = state.penalty && state.penalty.finalScore
      ? ` <span class="pen-score">(Pen ${state.penalty.finalScore[0]} — ${state.penalty.finalScore[1]})</span>` : '';
    const total = state.stats.possession[0] + state.stats.possession[1];
    const poss = total > 0 ? Math.round((state.stats.possession[0] / total) * 100) : 50;
    const headline = state.result === 'win'
      ? 'MUDDY BOOTS WIN THE CUP!'
      : state.result === 'lose'
        ? 'GOLDEN EAGLES RETAIN THE CUP'
        : 'THE CUP IS SHARED… FOR NOW';
    const scorers = state.stats.scorers.length
      ? state.stats.scorers.map((s) => `${s.name} ${s.minute}'`).join(' · ')
      : 'No goals scored';
    return `
      <div class="panel small-panel">
        <div class="kicker">FULL TIME</div>
        <h2 class="${state.result === 'win' ? 'win' : ''}">${headline}</h2>
        ${state.result === 'win' ? '<div class="trophy">★ CHAMPIONS ★</div>' : ''}
        <p class="score-line big">${scoreText(state)}${pen}</p>
        <div class="stats">
          <div>Shots: ${state.stats.shots[0]} — ${state.stats.shots[1]}</div>
          <div>Possession: ${poss}% — ${100 - poss}%</div>
          <div>Scorers: ${scorers}</div>
        </div>
        <button class="big-btn" data-action="play-again">Play Again</button>
        <button class="mid-btn" data-action="change-difficulty">Change Difficulty</button>
        <button class="link-btn" data-action="quit">Back to Title</button>
      </div>`;
  }

  function penaltyHTML() {
    const pen = state.penalty;
    if (!pen) return '';
    const s0 = pen.kicks.filter((k) => k.team === 0 && k.scored).length;
    const s1 = pen.kicks.filter((k) => k.team === 1 && k.scored).length;
    const dots = (team) => pen.kicks
      .filter((k) => k.team === team)
      .map((k) => `<span class="kick-dot ${k.scored ? 'scored' : 'missed'}">${k.scored ? '●' : '○'}</span>`)
      .join('');
    const turnText = pen.phase === 'aim'
      ? pen.turn === 0
        ? 'Your kick — aim with the mouse or arrow keys, SPACE to shoot!'
        : 'Golden Eagles are shooting…'
      : pen.result === 'goal' ? 'GOAL!' : pen.result === 'saved' ? 'SAVED!' : 'WIDE!';
    return `
      <div class="penalty-hud">
        <div class="pen-title">PENALTY SHOOTOUT</div>
        <div class="pen-score">MUD ${s0} — ${s1} GLD</div>
        <div class="pen-dots">${dots(0)} &nbsp; ${dots(1)}</div>
        <div class="pen-turn">${turnText}</div>
      </div>`;
  }

  function renderOverlay() {
    const screen = state.screen;
    let html = '';
    if (screen === 'title') html = titleHTML();
    else if (screen === 'paused') html = pauseHTML();
    else if (screen === 'halftime') html = halftimeHTML();
    else if (screen === 'ending') html = endingHTML();
    else if (screen === 'penalty') html = penaltyHTML();
    if (html !== last.overlay) {
      el.overlay.innerHTML = html;
      el.overlay.style.display = html ? 'flex' : 'none';
      last.overlay = html;
    }
  }

  function renderHUD() {
    const inMatch = ['play', 'goal', 'restart', 'countdown', 'extratime', 'halftime', 'penalty'].includes(state.screen);
    el.hud.style.display = inMatch ? 'flex' : 'none';
    if (!inMatch) return;
    const s = scoreText(state);
    if (s !== last.score) { el.score.textContent = s; last.score = s; }
    const c = formatClock(state);
    if (c !== last.clock) { el.clock.textContent = c; last.clock = c; }
    const h = halfLabel(state);
    if (h !== last.half) { el.half.textContent = h; last.half = h; }
    const st = Math.round(state.stamina);
    if (st !== last.stamina) {
      el.stamina.style.width = `${st}%`;
      last.stamina = st;
    }
    el.staminaWrap.style.display = (state.screen === 'play' || state.screen === 'extratime') ? 'block' : 'none';
    const feed = state.feed.slice(-3).join('\n');
    if (feed !== last.feed) {
      el.feed.textContent = feed;
      last.feed = feed;
    }
  }

  function renderBanner() {
    const b = state.banner;
    if (!b) {
      if (el.banner.style.display !== 'none') el.banner.style.display = 'none';
      return;
    }
    el.banner.style.display = 'block';
    const html = `<div class="banner-title">${b.title}</div>${b.sub ? `<div class="banner-sub">${b.sub}</div>` : ''}`;
    if (el.banner.dataset.key !== b.key) {
      el.banner.innerHTML = html;
      el.banner.dataset.key = b.key;
    }
  }

  el.overlay.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'howto') {
      const panel = document.getElementById('howto-panel');
      if (panel) panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
      return;
    }
    if (actions[action]) actions[action](btn.dataset.value);
  });
  el.muteBtn.addEventListener('click', () => actions.mute && actions.mute());

  return {
    render() {
      renderHUD();
      renderBanner();
      renderOverlay();
      el.muteBtn.textContent = state.muted ? 'Sound: OFF' : 'Sound: ON';
    },
    showBanner(title, sub, dur) {
      state.banner = { title, sub: sub || '', key: `${title}|${Date.now()}`, t: 0, dur };
    },
    clearBanner() {
      state.banner = null;
    },
  };
}
