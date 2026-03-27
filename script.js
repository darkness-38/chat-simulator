/**
 * ============================================================
 *  Teto Chat — Idiom Quest  |  Game Script
 *  Fully redesigned for a premium dark anime UI.
 * ============================================================
 */

// ─── SCENARIOS ───────────────────────────────────────────────
const SCENARIOS = [
  {
    teto: "I still can't decide which university to apply to… The deadline is tomorrow and I'm freaking out!",
    options: [
      { text: "You really need to make up your mind — pick one and commit!", correct: true, idiom: "make up your mind" },
      { text: "Try to hit the sack early and worry about it in the morning.", correct: false },
      { text: "Maybe you should just come rain or shine pick the first one.", correct: false }
    ],
    happyReply: "You're right! I'll choose Aoyama Arts tonight. No more second-guessing!"
  },
  {
    teto: "I just got scouted to be on the magazine cover! I can't stop jumping around~",
    options: [
      { text: "You must be walking on air right now, congrats!!", correct: false },
      { text: "You must be on top of the world right now, that's HUGE!", correct: true, idiom: "on top of the world" },
      { text: "You must be in advance about it — savor the feeling!", correct: false }
    ],
    happyReply: "Ahh yes!! On TOP of the world is exactly how I feel ✨"
  },
  {
    teto: "Every other team is solving the hackathon problem the same boring way. We need to stand out somehow.",
    options: [
      { text: "We need to lend an ear to what the judges want.", correct: false },
      { text: "We have to think outside the box — do something nobody expects.", correct: true, idiom: "think outside the box" },
      { text: "We need to be a straight arrow and just follow the rules.", correct: false }
    ],
    happyReply: "Yeah! What if we make it output a manga-style interface? Nobody would expect that!"
  },
  {
    teto: "The ramen here is honestly the best I've ever tried in my life. The broth alone…",
    options: [
      { text: "You can say that again! That soup had me speechless.", correct: true, idiom: "You can say that again!" },
      { text: "My heart sank just thinking about how good it was!", correct: false },
      { text: "At all costs, we must return here every week.", correct: false }
    ],
    happyReply: "Right?! I was going to say — let's get two bowls next time."
  },
  {
    teto: "I want to learn guitar but I don't know anything about it. Even holding it feels weird.",
    options: [
      { text: "Just open your heart to the music and it'll come naturally!", correct: false },
      { text: "You need to start with the nuts and bolts — tuning, chords, rhythm.", correct: true, idiom: "the nuts and bolts" },
      { text: "Every cloud has a silver lining — you'll be a star in no time.", correct: false }
    ],
    happyReply: "Okay! I'll find a beginner guide for tuning and basic chord shapes first. Good advice~"
  },
  {
    teto: "I saw the exam scores posted, and for a second I thought I had failed. My whole body went cold.",
    options: [
      { text: "Oh no — your heart must have sunk right to the floor!", correct: true, idiom: "my heart sank" },
      { text: "Oh no — you must have been pulling my leg when you said you studied!", correct: false },
      { text: "Oh no — I bet you were on pins and needles all morning already.", correct: false }
    ],
    happyReply: "Completely! But then I scrolled and found my name near the top. I almost cried."
  },
  {
    teto: "My little sister is carrying about eight bags of groceries up the stairs by herself. She's struggling…",
    options: [
      { text: "You should lend an ear to her — she probably needs motivation.", correct: false },
      { text: "Quick, lend a hand before she drops everything!", correct: true, idiom: "lend a hand" },
      { text: "At the drop of a hat, go help her immediately!", correct: false }
    ],
    happyReply: "You're right! I'm going right now. She looks like she's about to tumble down~"
  },
  {
    teto: "You and I literally finish each other's sentences. My friends say they can't tell our personalities apart!",
    options: [
      { text: "Haha, we're like two peas in a pod — basically twins.", correct: true, idiom: "like two peas in a pod" },
      { text: "Haha, we have a heart of gold — that's why we vibe.", correct: false },
      { text: "Haha, we're a shoulder to cry on for each other, that's all.", correct: false }
    ],
    happyReply: "That's exactly it!! We should just wear matching outfits at this point~"
  },
  {
    teto: "The art festival results come out in 10 minutes. I keep refreshing the page. I can't calm down!!",
    options: [
      { text: "I can tell — you're on pins and needles! Deep breaths, okay?", correct: true, idiom: "on pins and needles" },
      { text: "I can tell — you're walking on air already! You'll win for sure.", correct: false },
      { text: "I can tell — your heart sank reading the finalist list, right?", correct: false }
    ],
    happyReply: "Deepest breaths possible… Okay refreshing again… IT'S UP! I'LL MESSAGE YOU—"
  },
  {
    teto: "I accidentally deleted my entire project folder. THREE weeks of work. Gone. I want to cry…",
    options: [
      { text: "Every cloud has a silver lining — at least you know it all now!", correct: false },
      { text: "Honesty is the best policy — tell your professor what happened.", correct: false },
      { text: "I know it hurts, but it's no use crying over spilt milk — let's recover what we can.", correct: true, idiom: "it's no use crying over spilt milk" }
    ],
    happyReply: "You're right… Let me check if cloud backup saved anything. I can rebuild smarter."
  }
];

// ─── STATE ───────────────────────────────────────────────────
let state = {
  scenarioIndex: 0,
  lives: 3,
  score: 0,
  isBotTyping: false,
  shuffledScenarios: [],
  usedOptions: new Set()   // Track which options are eliminated (wrong attempts)
};

// ─── DOM REFS ────────────────────────────────────────────────
const chatBody     = document.getElementById('chat-body');
const optionsWrap  = document.getElementById('options-wrap');
const optionsGrid  = document.getElementById('options-grid');
const pickLabel    = document.getElementById('pick-label');
const endPanel     = document.getElementById('end-panel');
const hudHearts    = document.getElementById('hud-hearts');
const scoreVal     = document.getElementById('score-value');
const endIcon      = document.getElementById('end-icon');
const endTitle     = document.getElementById('end-title');
const endSub       = document.getElementById('end-sub');
const endScoreVal  = document.getElementById('end-score-val');
const restartBtn   = document.getElementById('restart-btn');
const statusTime   = document.getElementById('status-time');

// ─── HELPERS ─────────────────────────────────────────────────

/** Shallow-clone and shuffle an array (Fisher-Yates). */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Update the status bar clock with the real current time. */
function syncClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  statusTime.textContent = `${h}:${m}`;
}

/** Render the HUD hearts based on current lives. */
function renderHearts() {
  hudHearts.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', i < state.lives ? '#ff6b9d' : 'none');
    svg.setAttribute('stroke', i < state.lives ? '#ff6b9d' : '#444');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.classList.add('heart-icon');
    if (i >= state.lives) svg.classList.add('lost');
    svg.innerHTML = `<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>`;
    hudHearts.appendChild(svg);
  }
}

/** Animate the score counter to a new value. */
function updateScore(newScore) {
  state.score = newScore;
  scoreVal.textContent = newScore;
  scoreVal.classList.remove('bump');
  // reflow trick so animation restarts
  void scoreVal.offsetWidth;
  scoreVal.classList.add('bump');
  setTimeout(() => scoreVal.classList.remove('bump'), 400);
}

/** Scroll chat to the very bottom smoothly. */
function scrollBottom() {
  chatBody.scrollTo({ top: chatBody.scrollHeight, behavior: 'smooth' });
}

/** Show Teto's typing indicator and call `cb` after a delay. */
function withTyping(cb, delay = null) {
  state.isBotTyping = true;

  // Row wrapper
  const row = document.createElement('div');
  row.className = 'bubble-row teto-row';
  row.id = 'typing-row';

  // Mini avatar
  const ava = document.createElement('div');
  ava.className = 'bubble-avatar';
  ava.innerHTML = `<img src="https://api.dicebear.com/9.x/notionists/svg?seed=TetoChan&backgroundColor=ffd6e7&radius=50" alt="">`;

  // Typing bubble
  const typing = document.createElement('div');
  typing.className = 'typing-bubble';
  typing.innerHTML = `
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
  `;

  row.appendChild(ava);
  row.appendChild(typing);
  chatBody.appendChild(row);
  scrollBottom();

  const ms = delay ?? (900 + Math.random() * 1200);
  setTimeout(() => {
    const tr = document.getElementById('typing-row');
    if (tr) tr.remove();
    state.isBotTyping = false;
    cb();
  }, ms);
}

/** Add a Teto message bubble to the chat. */
function addTetoMessage(text) {
  const row = document.createElement('div');
  row.className = 'bubble-row teto-row';

  const ava = document.createElement('div');
  ava.className = 'bubble-avatar';
  ava.innerHTML = `<img src="https://api.dicebear.com/9.x/notionists/svg?seed=TetoChan&backgroundColor=ffd6e7&radius=50" alt="Teto">`;

  const bubble = document.createElement('div');
  bubble.className = 'bubble teto-bubble';
  bubble.textContent = text;

  row.appendChild(ava);
  row.appendChild(bubble);
  chatBody.appendChild(row);
  scrollBottom();
}

/** Add a player message bubble, optionally highlighting the idiom. */
function addPlayerMessage(text, idiom = null) {
  const row = document.createElement('div');
  row.className = 'bubble-row player-row';

  const bubble = document.createElement('div');
  bubble.className = 'bubble player-bubble';

  if (idiom) {
    // Bold the idiom in the text for learning reinforcement
    const escaped = idiom.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const highlighted = text.replace(new RegExp(`(${escaped})`, 'gi'), '<strong>$1</strong>');
    bubble.innerHTML = highlighted;
  } else {
    bubble.textContent = text;
  }

  row.appendChild(bubble);
  chatBody.appendChild(row);
  scrollBottom();
}

// ─── CORE GAMEPLAY ───────────────────────────────────────────

function startScenario() {
  if (state.scenarioIndex >= state.shuffledScenarios.length) {
    triggerEndGame(true);
    return;
  }

  const scenario = state.shuffledScenarios[state.scenarioIndex];
  state.usedOptions = new Set();

  // Randomise option order
  const opts = shuffle(scenario.options);

  // Clear old options
  optionsGrid.innerHTML = '';
  pickLabel.textContent = 'Pick the right idiom ↗';

  withTyping(() => {
    addTetoMessage(scenario.teto);

    // Build option buttons
    opts.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'opt-btn';
      btn.setAttribute('aria-label', `Option ${i + 1}: ${opt.text}`);
      btn.innerHTML = `
        <span class="opt-index">${i + 1}</span>
        <span class="opt-text">${opt.text}</span>
      `;
      btn.addEventListener('click', () => handleOption(btn, opt, opts));
      optionsGrid.appendChild(btn);
    });
  });
}

function handleOption(clickedBtn, selectedOpt, allOpts) {
  if (state.isBotTyping) return;  // Block rapid clicks

  // If button is already eliminated, ignore
  if (clickedBtn.classList.contains('opt-elim') || clickedBtn.classList.contains('opt-wrong')) return;

  const scenario = state.shuffledScenarios[state.scenarioIndex];

  // Disable everything while bot "types"
  const allBtns = optionsGrid.querySelectorAll('.opt-btn');
  allBtns.forEach(b => b.disabled = true);

  // Player message
  addPlayerMessage(selectedOpt.text, selectedOpt.correct ? selectedOpt.idiom : null);

  if (selectedOpt.correct) {
    // ── CORRECT ──────────────────────────────────────────────
    clickedBtn.classList.add('opt-correct');
    updateScore(state.score + 10);

    setTimeout(() => { optionsGrid.innerHTML = ''; }, 300);

    withTyping(() => {
      addTetoMessage(scenario.happyReply);
      state.scenarioIndex++;
      setTimeout(startScenario, 1600);
    }, 1000 + Math.random() * 600);

  } else {
    // ── WRONG ────────────────────────────────────────────────
    clickedBtn.classList.add('opt-wrong');
    state.lives--;
    renderHearts();

    const confused = [
      "Wait… that doesn't sound right. Did you mean something else?",
      "Hmm, I don't think that quite fits the situation…",
      "Are you sure? Something feels off about that…",
      "Ehh? That's a bit confusing to me~",
    ];
    const reply = confused[Math.floor(Math.random() * confused.length)];

    withTyping(() => {
      addTetoMessage(reply);

      if (state.lives <= 0) {
        setTimeout(() => triggerEndGame(false), 900);
      } else {
        // Permanently mark this button as eliminated, re-enable the rest
        setTimeout(() => {
          clickedBtn.classList.add('opt-elim');
          clickedBtn.classList.remove('opt-wrong');
          pickLabel.textContent = 'Try again — pick another';
          allBtns.forEach(b => {
            if (!b.classList.contains('opt-elim')) {
              b.disabled = false;
            }
          });
        }, 450);
      }
    }, 700 + Math.random() * 500);
  }
}

function triggerEndGame(isWin) {
  optionsWrap.classList.add('hidden');
  endPanel.classList.remove('hidden');
  endScoreVal.textContent = state.score;

  if (isWin) {
    endIcon.textContent = '🎉';
    endTitle.textContent = 'You Nailed It!';
    endTitle.style.color = 'var(--correct)';
    endSub.textContent = 'Teto is seriously impressed by your idiom mastery~';
  } else {
    endIcon.textContent = '💔';
    endTitle.textContent = 'Game Over';
    endTitle.style.color = 'var(--wrong)';
    endSub.textContent = "Teto's a bit sad, but she wants you to try again!";
  }

  // Victory chat message
  withTyping(() => {
    const msg = isWin
      ? 'You did amazing!! Every idiom was perfect! I feel like we really connected~ 🌸'
      : "I'm sorry our chat got cut short… Let's try again, okay?";
    addTetoMessage(msg);
  }, 600);
}

// ─── INIT ────────────────────────────────────────────────────

function initGame() {
  // Reset state
  state.scenarioIndex = 0;
  state.lives = 3;
  state.score = 0;
  state.isBotTyping = false;
  state.shuffledScenarios = shuffle(SCENARIOS);

  // Clear UI
  chatBody.innerHTML = '';
  optionsGrid.innerHTML = '';
  scoreVal.textContent = '0';
  renderHearts();

  // Show options panel, hide end panel
  optionsWrap.classList.remove('hidden');
  endPanel.classList.add('hidden');
  pickLabel.textContent = 'Pick the right idiom ↗';

  // Date separator
  const sep = document.createElement('div');
  sep.className = 'date-sep';
  sep.textContent = 'Today';
  chatBody.appendChild(sep);

  // Opening message from Teto
  withTyping(() => {
    addTetoMessage("Hey! I'm Teto~ Let's practice English idioms together. I'll share what's going on, and you pick the phrase that fits best! Ready? 🌸");
    setTimeout(startScenario, 1200);
  }, 800);
}

// ─── EVENT LISTENERS ─────────────────────────────────────────
restartBtn.addEventListener('click', initGame);

// Update clock every minute
syncClock();
setInterval(syncClock, 60000);

// Kick off the game
window.addEventListener('DOMContentLoaded', initGame);
