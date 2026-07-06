/* =====================================================================
   EDIT ME: your polaroid memories. `icon` is just an emoji placeholder —
   replace the photo-swatch background in script (see buildPolaroids)
   with a real <img> if you want actual photos.
===================================================================== */
const memories = [
  { icon: "🌹", cap: "haka", text: "nhar lwl li tla9ina f ometv kanet ahsan haja , kifch b9ina kandwiw ana wyak o rtahina" },
  { icon: "☕", cap: "that morning",  text: "nhaar lwl mn mora insta kifch dghya welina kantfahmo fl hadra" },
  { icon: "✈️", cap: "hadak dahk",     text: "Twelina n9dro ndahko f ay haja bla limit o hadik hiya ahsan haja" },
  { icon: "🌙", cap: "les appels", text: "lhadra m3ak wa3ra khassatin fach kansma3 sawtk." },
  { icon: "🎀", cap: "sawtk", text: "chi haja 9riba l lkhayal tbarkelah , makrahtch nb9a n3awd hta nhfad sawtk" },
  { icon: "💌", cap: "nhar tla9ina",     text: "hada lmantouj ghayr motawafir" },
];

/* =====================================================================
   EDIT ME: quiz questions. `correct` is the index (0-based) of the
   right answer in `options`.
===================================================================== */
const quizQuestions = [
  {
    question: "fin tla9ina awal mara ",
    options: ["A coffee shop", "Through friends", "fzan9a", "ometv"],
    correct: 3
  },
  {
    question: "ahsaaan haja kanbghi",
    options: ["lmaakla", "lkhroooj ", "Aya", "pc"],
    correct: 2
  },
  {
    question: "What's our song?",
    options: ["algani ba3d youmayn", "khaalik ma3aya", "ensay", "datni sekra"],
    correct: 0
  },
  {
    question: "lhaja li bagha aya",
    options: ["m3iza bayda", "tn3as", "m3iza ka7la", "tfarej"],
    correct: 2
  },
  {
    question: "hamza bach mrid msken ",
    options: ["bzhaymr", "bhob ayaa", "bskhana ", "bl cancer (lah ister)"],
    correct: 1
  },
];

/* EDIT ME: icon set for the memory match game — needs 8 for a 4x4 grid */
const cardEmojis = ['🌹','💌','🌙','🎀','☕','✈️','🌸','🕊️'];


/* ============================ WAX SEAL ============================ */
document.getElementById('seal-btn').addEventListener('click', (e) => {
  e.currentTarget.classList.add('broken');
  setTimeout(() => {
    document.getElementById('letter').scrollIntoView({ behavior:'smooth' });
  }, 350);
});


/* ============================ POLAROID MEMORIES ============================ */
const polaroidGrid = document.getElementById('polaroid-grid');

function buildPolaroids(){
  memories.forEach((m) => {
    const card = document.createElement('div');
    card.className = 'polaroid';
    card.innerHTML = `
      <div class="polaroid-inner">
        <div class="polaroid-face front">
          <div class="photo-swatch" style="background:linear-gradient(135deg, rgba(211,171,110,0.35), rgba(201,123,134,0.35));">${m.icon}</div>
          <div class="cap">${m.cap}</div>
        </div>
        <div class="polaroid-face back">
          <p>${m.text}</p>
        </div>
      </div>
    `;
    card.addEventListener('click', () => card.classList.toggle('flipped'));
    polaroidGrid.appendChild(card);
  });
}
buildPolaroids();

/* keep the memory-detail modal available in case you want to reuse it
   elsewhere (e.g. linking a photo to a bigger story) */
function openMemory(tag, text){
  document.getElementById('modal-tag').textContent = tag;
  document.getElementById('modal-text').textContent = text;
  document.getElementById('modal-backdrop').classList.add('open');
}
document.getElementById('modal-close').addEventListener('click', () => {
  document.getElementById('modal-backdrop').classList.remove('open');
});
document.getElementById('modal-backdrop').addEventListener('click', (e) => {
  if (e.target.id === 'modal-backdrop') e.target.classList.remove('open');
});


/* ============================ GAME TABS ============================ */
document.querySelectorAll('.game-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.game-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.game-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('game-' + tab.dataset.game).classList.add('active');
  });
});


/* ============================ MEMORY MATCH GAME ============================ */
let matchState = { first:null, second:null, lock:false, moves:0, matched:0, timer:null, seconds:0 };

function buildMatchGrid(){
  const grid = document.getElementById('match-grid');
  grid.innerHTML = '';
  document.getElementById('match-win').hidden = true;
  matchState = { first:null, second:null, lock:false, moves:0, matched:0, timer:matchState.timer, seconds:0 };
  document.getElementById('match-moves').textContent = '0';
  document.getElementById('match-time').textContent = '0:00';

  clearInterval(matchState.timer);
  matchState.timer = setInterval(() => {
    matchState.seconds++;
    const m = Math.floor(matchState.seconds/60);
    const s = String(matchState.seconds%60).padStart(2,'0');
    document.getElementById('match-time').textContent = `${m}:${s}`;
  }, 1000);

  const deck = [...cardEmojis, ...cardEmojis]
    .map(v => ({ v, sort: Math.random() }))
    .sort((a,b) => a.sort - b.sort)
    .map(o => o.v);

  deck.forEach((emoji, idx) => {
    const card = document.createElement('div');
    card.className = 'match-card';
    card.dataset.emoji = emoji;
    card.dataset.idx = idx;
    card.innerHTML = `
      <div class="face back">✦</div>
      <div class="face front">${emoji}</div>
    `;
    card.addEventListener('click', () => flipCard(card));
    grid.appendChild(card);
  });
}

function flipCard(card){
  if (matchState.lock) return;
  if (card.classList.contains('flipped') || card.classList.contains('matched')) return;

  card.classList.add('flipped');

  if (!matchState.first){
    matchState.first = card;
    return;
  }

  matchState.second = card;
  matchState.lock = true;
  matchState.moves++;
  document.getElementById('match-moves').textContent = matchState.moves;

  const isMatch = matchState.first.dataset.emoji === matchState.second.dataset.emoji;

  if (isMatch){
    matchState.first.classList.add('matched');
    matchState.second.classList.add('matched');
    matchState.matched++;
    resetTurn();
    if (matchState.matched === cardEmojis.length){
      clearInterval(matchState.timer);
      setTimeout(() => { document.getElementById('match-win').hidden = false; }, 400);
    }
  } else {
    setTimeout(() => {
      matchState.first.classList.remove('flipped');
      matchState.second.classList.remove('flipped');
      resetTurn();
    }, 800);
  }
}

function resetTurn(){
  matchState.first = null;
  matchState.second = null;
  matchState.lock = false;
}

document.getElementById('match-restart').addEventListener('click', buildMatchGrid);
document.getElementById('match-play-again').addEventListener('click', buildMatchGrid);
buildMatchGrid();


/* ============================ US QUIZ GAME ============================ */
let quizIndex = 0;
let quizScore = 0;
document.getElementById('quiz-total').textContent = quizQuestions.length;

function renderQuizQuestion(){
  const q = quizQuestions[quizIndex];
  document.getElementById('quiz-current').textContent = quizIndex + 1;
  document.getElementById('quiz-question').textContent = q.question;

  const optionsWrap = document.getElementById('quiz-options');
  optionsWrap.innerHTML = '';
  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option';
    btn.textContent = opt;
    btn.addEventListener('click', () => answerQuiz(i, btn));
    optionsWrap.appendChild(btn);
  });

  document.getElementById('quiz-body').hidden = false;
  document.getElementById('quiz-result').hidden = true;
}

function answerQuiz(i, btn){
  const q = quizQuestions[quizIndex];
  const allBtns = document.querySelectorAll('#quiz-options .quiz-option');
  allBtns.forEach(b => b.disabled = true);

  if (i === q.correct){
    btn.classList.add('correct');
    quizScore++;
  } else {
    btn.classList.add('wrong');
    allBtns[q.correct].classList.add('correct');
  }

  setTimeout(() => {
    quizIndex++;
    if (quizIndex < quizQuestions.length){
      renderQuizQuestion();
    } else {
      finishQuiz();
    }
  }, 900);
}

function finishQuiz(){
  document.getElementById('quiz-body').hidden = true;
  document.getElementById('quiz-result').hidden = false;
  document.getElementById('quiz-score-text').textContent = `${quizScore} / ${quizQuestions.length}`;

  /* EDIT ME: tweak these notes for different score bands */
  let note = "Either way, I'd choose all of this again, Aya.";
  if (quizScore === quizQuestions.length) note = "Perfect score. Show-off. I love you.";
  else if (quizScore >= quizQuestions.length - 1) note = "Almost perfect — close enough that I'm impressed.";
  document.getElementById('quiz-score-note').textContent = note;
}

document.getElementById('quiz-restart').addEventListener('click', () => {
  quizIndex = 0;
  quizScore = 0;
  renderQuizQuestion();
});

renderQuizQuestion();


/* ============================ SURPRISE BUTTON ============================ */
document.getElementById('love-btn').addEventListener('click', () => {
  // 1. Trigger the petal shower explosion
  for (let i=0; i<30; i++){ // Increased count for extra effect!
    setTimeout(() => {
      const p = document.createElement('div');
      p.className = 'floating-petal';
      p.style.left = (10 + Math.random()*80) + 'vw';
      p.style.setProperty('--drift', (Math.random()*100 - 50) + 'px');
      p.style.background = Math.random() > 0.5 ? 'var(--rose)' : 'var(--gold)';
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 3800);
    }, i * 40);
  }

  // 2. Create the big colorful text pop-up
  // Check if it already exists to avoid spam duplicate clicks
  if (!document.querySelector('.big-surprise-text')) {
    const textPop = document.createElement('h1');
    textPop.className = 'script big-surprise-text';
    textPop.textContent = 'muaaaah 3lik a AYA';
    document.body.appendChild(textPop);

    // Fade out and remove the text element after 4 seconds
    setTimeout(() => {
      textPop.style.opacity = '0';
      textPop.style.transform = 'translate(-50%, -50%) scale(0.8)';
      setTimeout(() => textPop.remove(), 600);
    }, 4000);
  }
});


/* ============================ AMBIENT FALLING PETALS ============================ */
const canvas = document.getElementById('petals-canvas');
const ctx = canvas.getContext('2d');
let petals = [];

function resizeCanvas(){
  canvas.width = window.innerWidth;
  canvas.height = document.body.scrollHeight;
  const count = Math.floor((canvas.width * canvas.height) / 60000);
  petals = Array.from({length: Math.max(count, 18)}, () => ({
    x: Math.random()*canvas.width,
    y: Math.random()*canvas.height,
    r: Math.random()*3 + 2,
    speed: 0.25 + Math.random()*0.5,
    drift: Math.random()*0.6 - 0.3,
    phase: Math.random()*Math.PI*2,
    hue: Math.random() > 0.5 ? '211,171,110' : '201,123,134'
  }));
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);
window.addEventListener('load', resizeCanvas);

function drawPetals(){
  ctx.clearRect(0,0,canvas.width, canvas.height);
  petals.forEach(p => {
    p.y += p.speed;
    p.x += Math.sin(p.y*0.01 + p.phase) * p.drift;
    if (p.y > canvas.height){ p.y = -10; p.x = Math.random()*canvas.width; }

    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.r, p.r*1.4, Math.PI/4, 0, Math.PI*2);
    ctx.fillStyle = `rgba(${p.hue},0.55)`;
    ctx.fill();
  });
  requestAnimationFrame(drawPetals);
}
drawPetals();
