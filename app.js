/**
 * MathQuest - Main Application Controller & Logic
 */

// Global Application State
const AppState = {
  theme: localStorage.getItem("mathquest_theme") || "light",
  soundEnabled: localStorage.getItem("mathquest_sound") !== "false",
  student: {
    name: localStorage.getItem("mathquest_student_name") || "Student",
    avatar: localStorage.getItem("mathquest_student_avatar") || "🧙‍♂️"
  },
  setup: {
    chapterId: "all",
    difficulty: "mixed",
    count: 10,
    instantFeedback: true,
    timerEnabled: false
  },
  quiz: {
    questions: [],
    userAnswers: [],
    flagged: [],
    currentIndex: 0,
    timerSeconds: 0,
    timerId: null,
    isSubmitted: false,
    startTime: null
  },
  reviewFilter: "all"
};

// Simple Web Audio API Synthesizer for Interactive Sound Effects
class AudioFX {
  static init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  static playTone(freq, type = "sine", duration = 0.15) {
    if (!AppState.soundEnabled) return;
    try {
      this.init();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.log("Audio not allowed yet");
    }
  }

  static click() { this.playTone(400, "triangle", 0.08); }
  static correct() { 
    this.playTone(523.25, "sine", 0.1); 
    setTimeout(() => this.playTone(659.25, "sine", 0.15), 100); 
  }
  static incorrect() { 
    this.playTone(220, "sawtooth", 0.2); 
  }
  static celebrate() {
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, "triangle", 0.2), idx * 120);
    });
  }
}

// Canvas Confetti Effect for Outstanding Performance (>=75%)
class ConfettiEffect {
  static trigger() {
    const canvas = document.getElementById("confettiCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const colors = ["#4F46E5", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#06B6D4"];

    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
        vx: (Math.random() - 0.5) * 4,
        vy: Math.random() * 5 + 3,
        rotation: Math.random() * 360,
        vr: (Math.random() - 0.5) * 10
      });
    }

    let frame = 0;
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      });

      frame++;
      if (frame < 120) {
        requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    animate();
  }
}

// UI Section Navigation Helper
function switchSection(sectionId) {
  document.querySelectorAll(".page-section").forEach((sec) => {
    sec.classList.remove("active");
  });
  const target = document.getElementById(`section-${sectionId}`);
  if (target) target.classList.add("active");

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.section === sectionId);
  });

  if (sectionId === "progress") {
    renderProgressTracker();
  } else if (sectionId === "teacher") {
    renderTeacherDashboard();
  }
}

// Array Shuffle Utility
function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Setup & Home Page Controllers
function initHomePage() {
  // Render Student Info
  const nameInput = document.getElementById("studentNameInput");
  if (nameInput) {
    nameInput.value = AppState.student.name;
    nameInput.addEventListener("input", (e) => {
      AppState.student.name = e.target.value.trim() || "Student";
      localStorage.setItem("mathquest_student_name", AppState.student.name);
    });
  }

  // Render Avatars
  const avatars = ["🧙‍♂️", "🦉", "🚀", "🏆", "🧭", "💡", "🎨", "🌟"];
  const avatarGrid = document.getElementById("avatarGrid");
  if (avatarGrid) {
    avatarGrid.innerHTML = avatars.map(av => `
      <div class="avatar-item ${av === AppState.student.avatar ? 'active' : ''}" onclick="selectAvatar('${av}')">
        ${av}
      </div>
    `).join("");
  }

  // Render Chapters
  const chapterGrid = document.getElementById("chapterSelectGrid");
  if (chapterGrid) {
    chapterGrid.innerHTML = `
      <div class="chapter-card ${AppState.setup.chapterId === 'all' ? 'active' : ''}" onclick="selectChapter('all')">
        <div class="chapter-icon">🌟</div>
        <div class="chapter-info">
          <h4>Full Syllabus (All Chapters)</h4>
          <p>Complete Class VI Mathematics</p>
        </div>
      </div>
    ` + CHAPTERS.map(ch => `
      <div class="chapter-card ${AppState.setup.chapterId === ch.id ? 'active' : ''}" onclick="selectChapter(${ch.id})">
        <div class="chapter-icon">${ch.icon}</div>
        <div class="chapter-info">
          <h4>Ch ${ch.id}. ${ch.name}</h4>
          <p>${ch.description}</p>
        </div>
      </div>
    `).join("");
  }

  renderRecentActivityPreview();
}

function selectAvatar(avatar) {
  AppState.student.avatar = avatar;
  localStorage.setItem("mathquest_student_avatar", avatar);
  document.querySelectorAll(".avatar-item").forEach(el => el.classList.remove("active"));
  event.currentTarget.classList.add("active");
  AudioFX.click();
}

function selectChapter(chapId) {
  AppState.setup.chapterId = chapId;
  document.querySelectorAll(".chapter-card").forEach(el => el.classList.remove("active"));
  event.currentTarget.classList.add("active");
  AudioFX.click();
}

function selectDifficulty(diff) {
  AppState.setup.difficulty = diff;
  document.querySelectorAll("#diffChipGroup .chip-btn").forEach(el => el.classList.remove("active"));
  event.currentTarget.classList.add("active");
  AudioFX.click();
}

function selectCount(count) {
  AppState.setup.count = parseInt(count);
  document.querySelectorAll("#countChipGroup .chip-btn").forEach(el => el.classList.remove("active"));
  event.currentTarget.classList.add("active");
  AudioFX.click();
}

function toggleInstantFeedback(checked) {
  AppState.setup.instantFeedback = checked;
  AudioFX.click();
}

function toggleTimer(checked) {
  AppState.setup.timerEnabled = checked;
  AudioFX.click();
}

// Start Quiz Engine
function startQuiz(isFullSyllabus = false) {
  AudioFX.click();
  let available = QuestionBankManager.getAllQuestions();

  const chapterId = isFullSyllabus ? "all" : AppState.setup.chapterId;
  const difficulty = isFullSyllabus ? "mixed" : AppState.setup.difficulty;
  const count = isFullSyllabus ? 15 : AppState.setup.count;

  // Filter by Chapter
  if (chapterId !== "all") {
    available = available.filter(q => q.chapterId === parseInt(chapterId));
  }

  // Filter by Difficulty
  if (difficulty !== "mixed") {
    const diffMatch = available.filter(q => q.difficulty === difficulty);
    if (diffMatch.length >= 3) {
      available = diffMatch;
    }
  }

  if (available.length === 0) {
    alert("No questions found for the selected topic/difficulty. Starting full syllabus quiz instead.");
    available = QuestionBankManager.getAllQuestions();
  }

  // Shuffle Questions
  let selected = shuffleArray(available).slice(0, Math.min(count, available.length));

  // Process & Shuffle Options for each question
  const preparedQuestions = selected.map((q) => {
    const originalCorrectText = q.options[q.correctIndex];
    const shuffledOptions = shuffleArray(q.options);
    const newCorrectIndex = shuffledOptions.indexOf(originalCorrectText);
    return {
      ...q,
      options: shuffledOptions,
      correctIndex: newCorrectIndex
    };
  });

  // Reset Quiz State
  AppState.quiz = {
    questions: preparedQuestions,
    userAnswers: new Array(preparedQuestions.length).fill(null),
    flagged: new Array(preparedQuestions.length).fill(false),
    currentIndex: 0,
    timerSeconds: 0,
    timerId: null,
    isSubmitted: false,
    startTime: Date.now()
  };

  // Start Timer if enabled
  if (AppState.setup.timerEnabled) {
    startQuizTimer();
  } else {
    document.getElementById("timerBadge").style.display = "none";
  }

  switchSection("quiz");
  renderQuestion();
}

function startQuizTimer() {
  const timerBadge = document.getElementById("timerBadge");
  timerBadge.style.display = "inline-flex";

  if (AppState.quiz.timerId) clearInterval(AppState.quiz.timerId);

  AppState.quiz.timerId = setInterval(() => {
    AppState.quiz.timerSeconds++;
    const mins = Math.floor(AppState.quiz.timerSeconds / 60).toString().padStart(2, "0");
    const secs = (AppState.quiz.timerSeconds % 60).toString().padStart(2, "0");
    document.getElementById("timerText").innerText = `${mins}:${secs}`;
  }, 1000);
}

// Render Current Quiz Question
function renderQuestion() {
  const { questions, currentIndex, userAnswers, flagged } = AppState.quiz;
  const q = questions[currentIndex];
  if (!q) return;

  const chapInfo = CHAPTERS.find(c => c.id === q.chapterId) || { name: `Chapter ${q.chapterId}` };

  // Progress Bar
  const total = questions.length;
  const pct = Math.round(((currentIndex + 1) / total) * 100);
  document.getElementById("quizProgressBar").style.width = `${pct}%`;
  document.getElementById("questionCounterText").innerText = `Question ${currentIndex + 1} of ${total}`;

  // Chapter & Difficulty Tag
  const diffLabels = { easy: "🟢 Easy", medium: "🟡 Medium", hard: "🔴 Hard" };
  document.getElementById("quizMetaTags").innerHTML = `
    <span class="quiz-badge" style="background:var(--primary-light); color:var(--primary);">
      ${chapInfo.name}
    </span>
    <span class="quiz-badge" style="background:var(--bg-card-hover); color:var(--text-medium);">
      ${diffLabels[q.difficulty] || q.difficulty}
    </span>
  `;

  // Question Text & Visual Diagram
  document.getElementById("questionText").innerHTML = q.question;
  const visualContainer = document.getElementById("visualContainer");
  if (q.visualSvg) {
    visualContainer.style.display = "flex";
    visualContainer.innerHTML = q.visualSvg;
  } else {
    visualContainer.style.display = "none";
    visualContainer.innerHTML = "";
  }

  // Render Options
  const optionKeys = ["A", "B", "C", "D"];
  const selectedOpt = userAnswers[currentIndex];
  const optionsGrid = document.getElementById("optionsGrid");

  optionsGrid.innerHTML = q.options.map((opt, idx) => {
    let extraClass = "";
    if (selectedOpt !== null) {
      if (selectedOpt === idx) {
        extraClass = "selected";
        if (AppState.setup.instantFeedback) {
          extraClass = idx === q.correctIndex ? "correct" : "incorrect";
        }
      } else if (AppState.setup.instantFeedback && idx === q.correctIndex) {
        extraClass = "correct";
      }
    }
    return `
      <div class="option-card ${extraClass}" onclick="selectOption(${idx})">
        <div class="option-key">${optionKeys[idx]}</div>
        <div>${opt}</div>
      </div>
    `;
  }).join("");

  // Instant Feedback Explanation Box
  const expBox = document.getElementById("explanationBox");
  if (AppState.setup.instantFeedback && selectedOpt !== null) {
    expBox.style.display = "block";
    expBox.innerHTML = `
      <div class="explanation-title">
        ${selectedOpt === q.correctIndex ? '✅ Correct Answer!' : '❌ Incorrect'}
      </div>
      <div class="explanation-text">${q.explanation}</div>
    `;
  } else {
    expBox.style.display = "none";
  }

  // Buttons
  document.getElementById("prevBtn").disabled = currentIndex === 0;
  document.getElementById("nextBtn").style.display = currentIndex === total - 1 ? "none" : "inline-flex";
  document.getElementById("flagBtn").classList.toggle("btn-outline", !flagged[currentIndex]);

  renderPalette();
}

function selectOption(optionIdx) {
  if (AppState.quiz.isSubmitted) return;
  const { currentIndex, questions } = AppState.quiz;
  AppState.quiz.userAnswers[currentIndex] = optionIdx;

  if (optionIdx === questions[currentIndex].correctIndex) {
    AudioFX.correct();
  } else {
    AudioFX.incorrect();
  }

  renderQuestion();
}

function nextQuestion() {
  if (AppState.quiz.currentIndex < AppState.quiz.questions.length - 1) {
    AppState.quiz.currentIndex++;
    AudioFX.click();
    renderQuestion();
  }
}

function prevQuestion() {
  if (AppState.quiz.currentIndex > 0) {
    AppState.quiz.currentIndex--;
    AudioFX.click();
    renderQuestion();
  }
}

function toggleFlagCurrent() {
  const { currentIndex } = AppState.quiz;
  AppState.quiz.flagged[currentIndex] = !AppState.quiz.flagged[currentIndex];
  AudioFX.click();
  renderQuestion();
}

// Render Question Navigation Palette
function renderPalette() {
  const paletteGrid = document.getElementById("paletteGrid");
  if (!paletteGrid) return;
  const { questions, currentIndex, userAnswers, flagged } = AppState.quiz;

  paletteGrid.innerHTML = questions.map((_, idx) => {
    let classes = ["palette-btn"];
    if (idx === currentIndex) classes.push("current");
    if (userAnswers[idx] !== null) classes.push("answered");
    if (flagged[idx]) classes.push("flagged");

    return `
      <button class="${classes.join(" ")}" onclick="jumpToQuestion(${idx})">
        ${idx + 1}
      </button>
    `;
  }).join("");
}

function jumpToQuestion(index) {
  AppState.quiz.currentIndex = index;
  AudioFX.click();
  renderQuestion();
}

// Submission Logic with Modal Confirmation
function confirmSubmitModal() {
  AudioFX.click();
  const { userAnswers, questions } = AppState.quiz;
  const total = questions.length;
  const answered = userAnswers.filter(a => a !== null).length;
  const unanswered = total - answered;

  const modalOverlay = document.getElementById("modalOverlay");
  modalOverlay.classList.add("active");
  document.getElementById("modalTitle").innerText = "Submit Quiz Confirmation";
  document.getElementById("modalBody").innerHTML = `
    <p style="margin-bottom:12px;">Are you sure you want to finish and submit your quiz?</p>
    <div style="background:var(--bg-main); padding:14px; border-radius:var(--radius-md); border:1px solid var(--border-light);">
      <div>✅ <strong>Answered Questions:</strong> ${answered} / ${total}</div>
      <div>⚠️ <strong>Unanswered Questions:</strong> ${unanswered}</div>
    </div>
  `;
}

function closeModal() {
  document.getElementById("modalOverlay").classList.remove("active");
}

function submitQuizFinal() {
  closeModal();
  if (AppState.quiz.timerId) clearInterval(AppState.quiz.timerId);
  AppState.quiz.isSubmitted = true;

  // Calculate Scores & Metrics
  const { questions, userAnswers, timerSeconds, startTime } = AppState.quiz;
  let correctCount = 0;
  const topicStats = {};

  questions.forEach((q, idx) => {
    const isCorrect = userAnswers[idx] === q.correctIndex;
    if (isCorrect) correctCount++;

    if (!topicStats[q.chapterId]) {
      topicStats[q.chapterId] = { correct: 0, total: 0 };
    }
    topicStats[q.chapterId].total++;
    if (isCorrect) topicStats[q.chapterId].correct++;
  });

  const totalQuestions = questions.length;
  const pct = Math.round((correctCount / totalQuestions) * 100);
  const totalTimeTaken = timerSeconds || Math.round((Date.now() - startTime) / 1000);

  // Determine Performance Classification
  let performanceLevel = "Needs Practice";
  let badgeIcon = "💪";
  if (pct >= 90) {
    performanceLevel = "Excellent";
    badgeIcon = "🌟";
  } else if (pct >= 75) {
    performanceLevel = "Very Good";
    badgeIcon = "👍";
  } else if (pct >= 50) {
    performanceLevel = "Good";
    badgeIcon = "👌";
  }

  if (pct >= 75) {
    ConfettiEffect.trigger();
    AudioFX.celebrate();
  }

  // Create Attempt Record
  const attemptRecord = {
    id: "attempt_" + Date.now(),
    date: new Date().toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    studentName: AppState.student.name,
    avatar: AppState.student.avatar,
    totalQuestions,
    score: correctCount,
    percentage: pct,
    timeTaken: totalTimeTaken,
    performanceLevel,
    badgeIcon,
    topicStats,
    questions: questions.map((q, i) => ({
      question: q.question,
      chapterId: q.chapterId,
      options: q.options,
      userAnswer: userAnswers[i],
      correctAnswer: q.correctIndex,
      explanation: q.explanation,
      visualSvg: q.visualSvg || null
    }))
  };

  saveQuizHistory(attemptRecord);
  renderResultsScreen(attemptRecord);
  switchSection("results");
}

function saveQuizHistory(record) {
  try {
    const history = getQuizHistory();
    history.unshift(record);
    localStorage.setItem("mathquest_history", JSON.stringify(history));
  } catch (e) {
    console.error("Error saving quiz attempt", e);
  }
}

function getQuizHistory() {
  try {
    const data = localStorage.getItem("mathquest_history");
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

// Render Results Screen
function renderResultsScreen(record) {
  document.getElementById("resultBadgeIcon").innerText = record.badgeIcon;
  document.getElementById("resultTitle").innerText = `${record.performanceLevel}!`;
  document.getElementById("resultSubtitle").innerText = `Great effort, ${record.studentName}! Here is your score breakdown:`;

  document.getElementById("resScore").innerText = `${record.score} / ${record.totalQuestions}`;
  document.getElementById("resPct").innerText = `${record.percentage}%`;
  document.getElementById("resTime").innerText = `${Math.floor(record.timeTaken / 60)}m ${record.timeTaken % 60}s`;

  const incorrect = record.totalQuestions - record.score;
  document.getElementById("resBreakdown").innerText = `${record.score} Correct, ${incorrect} Incorrect`;

  // Chapter Wise Performance Breakdown
  const analysisContainer = document.getElementById("chapterAnalysisContainer");
  analysisContainer.innerHTML = Object.entries(record.topicStats).map(([chapId, stat]) => {
    const chap = CHAPTERS.find(c => c.id === parseInt(chapId)) || { name: `Chapter ${chapId}` };
    const chapPct = Math.round((stat.correct / stat.total) * 100);
    let color = "var(--accent-emerald)";
    if (chapPct < 50) color = "var(--accent-rose)";
    else if (chapPct < 75) color = "var(--accent-amber)";

    return `
      <div class="analysis-item">
        <div class="analysis-label">
          <span>Ch ${chapId}. ${chap.name}</span>
          <span>${stat.correct}/${stat.total} (${chapPct}%)</span>
        </div>
        <div class="analysis-bar-bg">
          <div class="analysis-bar-fill" style="width:${chapPct}%; background:${color};"></div>
        </div>
      </div>
    `;
  }).join("");
}

// Review Answers Screen
function renderReviewAnswers(filter = "all") {
  AppState.reviewFilter = filter;
  switchSection("review");

  const history = getQuizHistory();
  if (history.length === 0) return;
  const latest = history[0];

  let qList = latest.questions;
  if (filter === "correct") qList = qList.filter(q => q.userAnswer === q.correctAnswer);
  if (filter === "incorrect") qList = qList.filter(q => q.userAnswer !== null && q.userAnswer !== q.correctAnswer);
  if (filter === "unanswered") qList = qList.filter(q => q.userAnswer === null);

  const container = document.getElementById("reviewQuestionsList");
  container.innerHTML = qList.map((q, idx) => {
    const isCorrect = q.userAnswer === q.correctAnswer;
    const isUnanswered = q.userAnswer === null;
    const chap = CHAPTERS.find(c => c.id === q.chapterId) || { name: "" };

    return `
      <div class="card">
        <div class="question-meta">
          <span class="quiz-badge" style="background:var(--primary-light); color:var(--primary);">
            Ch ${q.chapterId}. ${chap.name}
          </span>
          <span class="quiz-badge" style="background:${isCorrect ? 'var(--accent-emerald-light)' : 'var(--accent-rose-light)'}; color:${isCorrect ? 'var(--accent-emerald)' : 'var(--accent-rose)'};">
            ${isUnanswered ? '⚠️ Unanswered' : isCorrect ? '✅ Correct' : '❌ Incorrect'}
          </span>
        </div>

        <h4 style="font-size:1.1rem; margin-bottom:14px;">Q${idx + 1}. ${q.question}</h4>

        ${q.visualSvg ? `<div class="visual-container">${q.visualSvg}</div>` : ''}

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:16px;">
          ${q.options.map((opt, oIdx) => {
            let style = "border:1px solid var(--border-light); background:var(--bg-main);";
            if (oIdx === q.correctAnswer) {
              style = "border:2px solid var(--accent-emerald); background:var(--accent-emerald-light); font-weight:bold;";
            } else if (oIdx === q.userAnswer) {
              style = "border:2px solid var(--accent-rose); background:var(--accent-rose-light);";
            }
            return `
              <div style="padding:10px 14px; border-radius:var(--radius-md); ${style}">
                ${["A","B","C","D"][oIdx]}. ${opt} ${oIdx === q.correctAnswer ? ' (Correct Answer)' : oIdx === q.userAnswer ? ' (Your Answer)' : ''}
              </div>
            `;
          }).join("")}
        </div>

        <div class="explanation-box">
          <div class="explanation-title">💡 Explanation</div>
          <div class="explanation-text">${q.explanation}</div>
        </div>
      </div>
    `;
  }).join("");
}

// Student Progress Tracker View
function renderProgressTracker() {
  const history = getQuizHistory();
  const historyList = document.getElementById("historyListContainer");

  if (history.length === 0) {
    historyList.innerHTML = `
      <div style="text-align:center; padding:40px; color:var(--text-muted);">
        <p style="font-size:1.2rem;">No quiz attempts logged yet!</p>
        <button class="btn btn-primary" onclick="switchSection('home')" style="margin-top:14px;">Take Your First Quiz</button>
      </div>
    `;
    return;
  }

  // Aggregate Stats
  const totalAttempts = history.length;
  const bestScore = Math.max(...history.map(h => h.percentage));
  const avgScore = Math.round(history.reduce((sum, h) => sum + h.percentage, 0) / totalAttempts);
  const totalQsSolved = history.reduce((sum, h) => sum + h.totalQuestions, 0);

  document.getElementById("progBestScore").innerText = `${bestScore}%`;
  document.getElementById("progAvgScore").innerText = `${avgScore}%`;
  document.getElementById("progTotalAttempts").innerText = totalAttempts;
  document.getElementById("progTotalSolved").innerText = totalQsSolved;

  // Render Attempt History Table
  historyList.innerHTML = `
    <div class="data-table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Student</th>
            <th>Score</th>
            <th>Accuracy</th>
            <th>Time</th>
            <th>Performance</th>
          </tr>
        </thead>
        <tbody>
          ${history.map(h => `
            <tr>
              <td>${h.date}</td>
              <td>${h.avatar || ''} ${h.studentName}</td>
              <td>${h.score} / ${h.totalQuestions}</td>
              <td><strong>${h.percentage}%</strong></td>
              <td>${Math.floor(h.timeTaken / 60)}m ${h.timeTaken % 60}s</td>
              <td>${h.badgeIcon} ${h.performanceLevel}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;

  renderProgressCharts(history);
}

function renderProgressCharts(history) {
  if (typeof Chart === "undefined") return;

  // 1. Score Trend Chart
  const trendCtx = document.getElementById("scoreTrendChart");
  if (trendCtx) {
    const labels = history.slice().reverse().map((h, i) => `Quiz #${i + 1}`);
    const data = history.slice().reverse().map(h => h.percentage);

    if (window.trendChartInstance) window.trendChartInstance.destroy();

    window.trendChartInstance = new Chart(trendCtx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Score Percentage (%)',
          data,
          borderColor: '#4F46E5',
          backgroundColor: 'rgba(79, 70, 229, 0.1)',
          fill: true,
          tension: 0.3,
          pointRadius: 6,
          pointHoverRadius: 8
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: { min: 0, max: 100 }
        }
      }
    });
  }
}

// Teacher Dashboard View
function renderTeacherDashboard() {
  const questions = QuestionBankManager.getAllQuestions();
  const selectChap = document.getElementById("teacherChapFilter")?.value || "all";
  const selectDiff = document.getElementById("teacherDiffFilter")?.value || "all";

  let filtered = questions;
  if (selectChap !== "all") filtered = filtered.filter(q => q.chapterId === parseInt(selectChap));
  if (selectDiff !== "all") filtered = filtered.filter(q => q.difficulty === selectDiff);

  const container = document.getElementById("teacherQuestionList");
  if (container) {
    container.innerHTML = filtered.map((q, i) => `
      <div class="card" style="margin-bottom:14px; padding:18px;">
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
          <span style="font-weight:bold; color:var(--primary);">
            Q${i + 1}. Ch ${q.chapterId} (${q.difficulty.toUpperCase()})
          </span>
          ${q.id.startsWith("custom_") ? '<span style="color:var(--accent-emerald); font-weight:bold;">[Custom Teacher Q]</span>' : ''}
        </div>
        <p style="font-weight:600; margin-bottom:10px;">${q.question}</p>
        <div style="font-size:0.9rem; color:var(--text-muted); margin-bottom:8px;">
          <strong>Options:</strong> ${q.options.map((o, idx) => `${idx === q.correctIndex ? '✔️ ' : ''}${o}`).join(" | ")}
        </div>
        <div style="font-size:0.85rem; background:var(--bg-main); padding:8px 12px; border-radius:var(--radius-sm);">
          💡 <strong>Explanation:</strong> ${q.explanation}
        </div>
      </div>
    `).join("");
  }
}

function handleAddCustomQuestion(event) {
  event.preventDefault();
  const chapterId = parseInt(document.getElementById("customChap").value);
  const difficulty = document.getElementById("customDiff").value;
  const question = document.getElementById("customQText").value.trim();
  const optA = document.getElementById("customOptA").value.trim();
  const optB = document.getElementById("customOptB").value.trim();
  const optC = document.getElementById("customOptC").value.trim();
  const optD = document.getElementById("customOptD").value.trim();
  const correctIndex = parseInt(document.getElementById("customCorrectIdx").value);
  const explanation = document.getElementById("customExpText").value.trim();

  if (!question || !optA || !optB || !optC || !optD || !explanation) {
    alert("Please fill in all question fields!");
    return;
  }

  QuestionBankManager.addCustomQuestion({
    chapterId,
    difficulty,
    question,
    options: [optA, optB, optC, optD],
    correctIndex,
    explanation
  });

  alert("✅ Custom Question Added Successfully!");
  event.target.reset();
  renderTeacherDashboard();
}

function resetProgressData() {
  if (confirm("Are you sure you want to reset all stored student progress data?")) {
    localStorage.removeItem("mathquest_history");
    alert("Progress data reset successfully.");
    renderProgressTracker();
  }
}

function renderRecentActivityPreview() {
  const history = getQuizHistory();
  const container = document.getElementById("recentActivityPreview");
  if (!container) return;

  if (history.length === 0) {
    container.innerHTML = `<p style="color:var(--text-muted); font-size:0.9rem;">No recent quiz attempts yet. Take a quiz to start tracking your performance!</p>`;
    return;
  }

  const recent = history.slice(0, 3);
  container.innerHTML = recent.map(h => `
    <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 0; border-bottom:1px solid var(--border-light);">
      <div>
        <div style="font-weight:700; font-size:0.92rem;">${h.badgeIcon} ${h.percentage}% Score</div>
        <div style="font-size:0.78rem; color:var(--text-muted);">${h.date}</div>
      </div>
      <div style="font-weight:800; color:var(--primary); font-size:0.95rem;">${h.score}/${h.totalQuestions}</div>
    </div>
  `).join("");
}

// Theme & Sound Toggles
function toggleTheme() {
  AppState.theme = AppState.theme === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", AppState.theme);
  localStorage.setItem("mathquest_theme", AppState.theme);
  AudioFX.click();
}

function toggleSound() {
  AppState.soundEnabled = !AppState.soundEnabled;
  localStorage.setItem("mathquest_sound", AppState.soundEnabled);
  document.getElementById("soundToggleBtn").innerHTML = AppState.soundEnabled ? "🔊 Sound ON" : "🔇 Sound OFF";
}

// Global Keyboard Navigation Shortcuts
document.addEventListener("keydown", (e) => {
  if (!document.getElementById("section-quiz").classList.contains("active")) return;
  if (AppState.quiz.isSubmitted) return;

  if (["1", "a", "A"].includes(e.key)) selectOption(0);
  if (["2", "b", "B"].includes(e.key)) selectOption(1);
  if (["3", "c", "C"].includes(e.key)) selectOption(2);
  if (["4", "d", "D"].includes(e.key)) selectOption(3);
  if (e.key === "ArrowRight") nextQuestion();
  if (e.key === "ArrowLeft") prevQuestion();
});

// App Initialization on DOM Ready
document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.setAttribute("data-theme", AppState.theme);
  initHomePage();

  // Populate Teacher Chapter Filter Options
  const teacherChapFilter = document.getElementById("teacherChapFilter");
  const customChapSelect = document.getElementById("customChap");
  if (teacherChapFilter && customChapSelect) {
    const optionsHtml = CHAPTERS.map(c => `<option value="${c.id}">Ch ${c.id}. ${c.name}</option>`).join("");
    teacherChapFilter.innerHTML += optionsHtml;
    customChapSelect.innerHTML = optionsHtml;
  }
});
