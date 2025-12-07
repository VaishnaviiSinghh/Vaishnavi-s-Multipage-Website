// --------------------
// Questions data
// --------------------
const QUESTIONS = [
  {
    q: "What does HTML stand for?",
    opts: ["Hyper Text Markup Language", "High Tech Modern Language", "Hyper Transfer Markup Language", "Home Tool Markup Language"],
    a: 0,
    topic: "HTML"
  },
  {
    q: "Which CSS property changes text color?",
    opts: ["text-color", "font-color", "color", "text-style"],
    a: 2,
    topic: "CSS"
  },
  {
    q: "Which keyword declares a variable in JavaScript?",
    opts: ["var", "let", "const", "All of the above"],
    a: 3,
    topic: "JavaScript"
  },
  {
    q: "Which HTML tag creates a paragraph?",
    opts: ["<para>", "<p>", "<paragraph>", "<text>"],
    a: 1,
    topic: "HTML"
  },
  {
    q: "How do you write a comment in CSS?",
    opts: ["// comment", "/* comment */", "<!-- comment -->", "# comment"],
    a: 1,
    topic: "CSS"
  }
];

// --------------------
// Utility helpers
// --------------------
function isLogged() {
  return localStorage.getItem('logged') === 'true';
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Attach logout button if present
function initNav() {
  const logoutBtn = document.getElementById('logoutBtn');
  if (!logoutBtn) return;

  // Show logout if logged in
  if (isLogged()) logoutBtn.style.display = 'inline-block';
  else logoutBtn.style.display = 'none';

  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('logged');
    // clear session quiz data for safety
    sessionStorage.removeItem('userAnswers');
    sessionStorage.removeItem('quizScore');
    // After logout, go to login page
    window.location.href = 'index.html';
  });
}

// --------------------
// Page-specific initializers
// --------------------
window.addEventListener('DOMContentLoaded', () => {
  initNav();

  // determine which page by existence of unique element
  if (document.getElementById('loginForm')) initLoginPage();
  if (document.getElementById('startQuizBtn')) initAboutPage();
  if (document.getElementById('qtext')) initQuizPage();
  if (document.getElementById('finalScore')) initResultPage();
});

// --------------------
// Login page
// --------------------
function initLoginPage() {
  // If already logged in, show logout and redirect to about optionally
  if (isLogged()) {
    // make logout visible (nav init already did)
  }

  const loginForm = document.getElementById('loginForm');
  const msg = document.getElementById('loginMsg');

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const sid = document.getElementById('studentId').value.trim();
    const pwd = document.getElementById('password').value.trim();

    if (sid && pwd) {
      localStorage.setItem('logged', 'true');
      if (document.getElementById('logoutBtn')) document.getElementById('logoutBtn').style.display = 'inline-block';
      msg.textContent = '✅ Login successful! Redirecting...';
      msg.style.display = 'block';
      setTimeout(() => {
        window.location.href = 'about.html';
      }, 700);
    } else {
      msg.textContent = '❌ Enter ID & password';
      msg.style.display = 'block';
    }
  });
}

// --------------------
// About page
// --------------------
function initAboutPage() {
  // Display total points
  const totalPointsEl = document.getElementById('totalPoints');
  if (totalPointsEl) totalPointsEl.textContent = String(QUESTIONS.length * 10);

  // start quiz button
  const startBtn = document.getElementById('startQuizBtn');
  startBtn.addEventListener('click', () => {
    // clear any previous session quiz data
    sessionStorage.removeItem('userAnswers');
    sessionStorage.removeItem('quizScore');
    // If not logged in, go to login page first
    if (!isLogged()) {
      window.location.href = 'index.html';
      return;
    }
    window.location.href = 'quiz.html';
  });
}

// --------------------
// Quiz page
// --------------------
function initQuizPage() {
  // protect page: redirect to login if not logged
  if (!isLogged()) {
    window.location.href = 'index.html';
    return;
  }

  // quiz state
  let currentIndex = 0;
  let totalScore = 0;
  let userAnswers = []; // array of {selected: index|null, correct: boolean}

  const qcountEl = document.getElementById('qcount');
  const qtextEl = document.getElementById('qtext');
  const optsEl = document.getElementById('opts');
  const nextBtn = document.getElementById('nextBtn');
  const submitBtn = document.getElementById('submitBtn');

  // wire buttons
  nextBtn.addEventListener('click', () => {
    currentIndex++;
    loadQuestion();
    window.scrollTo(0, 0);
  });

  submitBtn.addEventListener('click', () => {
    // save to sessionStorage then go to result page
    sessionStorage.setItem('userAnswers', JSON.stringify(userAnswers));
    sessionStorage.setItem('quizScore', String(totalScore));
    window.location.href = 'result.html';
  });

  function loadQuestion() {
    if (currentIndex >= QUESTIONS.length) {
      // no more — go to result
      sessionStorage.setItem('userAnswers', JSON.stringify(userAnswers));
      sessionStorage.setItem('quizScore', String(totalScore));
      window.location.href = 'result.html';
      return;
    }

    const q = QUESTIONS[currentIndex];
    qcountEl.textContent = `Question ${currentIndex + 1} of ${QUESTIONS.length}`;
    qtextEl.textContent = q.q;

    // build options
    optsEl.innerHTML = '';
    q.opts.forEach((optText, i) => {
      const option = document.createElement('div');
      option.className = 'option';
      option.tabIndex = 0;
      option.textContent = optText; // safe textContent
      option.addEventListener('click', () => selectOption(i));
      option.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') selectOption(i);
      });
      optsEl.appendChild(option);
    });

    nextBtn.style.display = 'none';
    submitBtn.style.display = 'none';
  }

  function selectOption(i) {
    const opts = document.querySelectorAll('#opts .option');
    if (userAnswers[currentIndex]) return; // prevent re-answering
    opts.forEach(o => o.classList.add('disabled'));

    const correctIndex = QUESTIONS[currentIndex].a;
    if (i === correctIndex) {
      opts[i].classList.add('correct');
      totalScore += 10;
      userAnswers[currentIndex] = { selected: i, correct: true };
    } else {
      opts[i].classList.add('wrong');
      if (opts[correctIndex]) opts[correctIndex].classList.add('correct');
      userAnswers[currentIndex] = { selected: i, correct: false };
    }

    if (currentIndex < QUESTIONS.length - 1) {
      nextBtn.style.display = 'inline-block';
    } else {
      submitBtn.style.display = 'inline-block';
    }
  }

  // initial load
  loadQuestion();
}

// --------------------
// Result page
// --------------------
function initResultPage() {
  // protect page
  if (!isLogged()) {
    window.location.href = 'index.html';
    return;
  }

  // read answers from session
  const raw = sessionStorage.getItem('userAnswers');
  let userAnswers = raw ? JSON.parse(raw) : [];

  // ensure array length
  for (let i = 0; i < QUESTIONS.length; i++) {
    if (!userAnswers[i]) userAnswers[i] = { selected: null, correct: false };
  }

  const correctCount = userAnswers.reduce((acc, a) => acc + (a.correct ? 1 : 0), 0);
  const totalPoints = QUESTIONS.length * 10;

  const finalScoreEl = document.getElementById('finalScore');
  if (finalScoreEl) finalScoreEl.textContent = `Score: ${correctCount * 10}/${totalPoints}`;

  const correctEl = document.getElementById('correctCount');
  const wrongEl = document.getElementById('wrongCount');
  const percentEl = document.getElementById('percent');

  if (correctEl) correctEl.textContent = String(correctCount);
  if (wrongEl) wrongEl.textContent = String(QUESTIONS.length - correctCount);
  if (percentEl) percentEl.textContent = `${Math.round((correctCount / QUESTIONS.length) * 100)}%`;

  // review area
  const review = document.getElementById('review');
  review.innerHTML = '';

  userAnswers.forEach((a, idx) => {
    const box = document.createElement('div');
    box.className = 'info';
    box.style.background = a.correct ? 'rgba(46,204,113,.2)' : 'rgba(231,76,60,.2)';
    box.style.borderLeftColor = a.correct ? 'var(--correct)' : 'var(--wrong)';

    // question line
    const qline = document.createElement('div');
    qline.innerHTML = `<strong>Q${idx + 1} (${escapeHTML(QUESTIONS[idx].topic)}):</strong> ${escapeHTML(QUESTIONS[idx].q)}`;

    // your answer
    const you = document.createElement('div');
    const userAnsText = a.selected === null ? 'No answer' : escapeHTML(QUESTIONS[idx].opts[a.selected]);
    you.innerHTML = `<strong>You:</strong> ${userAnsText}`;

    // verdict / correct answer
    const verdict = document.createElement('div');
    if (a.correct) {
      verdict.textContent = '✅ Correct';
    } else {
      verdict.innerHTML = '❌ Correct: ' + escapeHTML(QUESTIONS[idx].opts[QUESTIONS[idx].a]);
    }

    box.appendChild(qline);
    box.appendChild(you);
    box.appendChild(verdict);
    review.appendChild(box);
  });

  // try again button behavior
  const tryAgainBtn = document.getElementById('tryAgainBtn');
  if (tryAgainBtn) {
    tryAgainBtn.addEventListener('click', () => {
      // clear previous session answers and go to quiz
      sessionStorage.removeItem('userAnswers');
      sessionStorage.removeItem('quizScore');
      window.location.href = 'quiz.html';
    });
  }
}
