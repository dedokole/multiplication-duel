import "./style.css";

const TOTAL_CHALLENGES = 10;
const TIME_LIMIT = 10;

type Screen = "start" | "game" | "result";
type Player = 1 | 2;

let scores: Record<Player, number> = { 1: 0, 2: 0 };
let currentChallenge = 1;
let currentPlayer: Player = 1;
let currentAnswer = 0;
let timerAnimationId = 0;
let questionStartTime = 0;

const $ = (id: string) => document.getElementById(id)!;

const startScreen = $("start-screen") as HTMLDivElement;
const gameScreen = $("game-screen") as HTMLDivElement;
const resultScreen = $("result-screen") as HTMLDivElement;

const p1NameInput = $("p1-name") as HTMLInputElement;
const p2NameInput = $("p2-name") as HTMLInputElement;
const startBtn = $("start-btn") as HTMLButtonElement;

const p1ScoreName = $("p1-score-name") as HTMLSpanElement;
const p2ScoreName = $("p2-score-name") as HTMLSpanElement;
const p1ScoreEl = $("p1-score") as HTMLSpanElement;
const p2ScoreEl = $("p2-score") as HTMLSpanElement;
const roundInfo = $("round-info") as HTMLSpanElement;
const turnIndicator = $("turn-indicator") as HTMLSpanElement;

const countdownOverlay = $("countdown-overlay") as HTMLDivElement;
const countdownNumber = $("countdown-number") as HTMLSpanElement;
const questionText = $("question-text") as HTMLDivElement;
const timerFill = $("timer-fill") as HTMLDivElement;
const timerNumber = $("timer-number") as HTMLSpanElement;
const answerInput = $("answer-input") as HTMLInputElement;
const submitBtn = $("submit-btn") as HTMLButtonElement;
const feedback = $("feedback") as HTMLDivElement;

const finalP1Name = $("final-p1-name") as HTMLSpanElement;
const finalP2Name = $("final-p2-name") as HTMLSpanElement;
const finalP1Score = $("final-p1-score") as HTMLSpanElement;
const finalP2Score = $("final-p2-score") as HTMLSpanElement;
const winnerAnnounce = $("winner-announce") as HTMLDivElement;
const playAgainBtn = $("play-again-btn") as HTMLButtonElement;

function showScreen(screen: Screen) {
  startScreen.classList.toggle("hidden", screen !== "start");
  gameScreen.classList.toggle("hidden", screen !== "game");
  resultScreen.classList.toggle("hidden", screen !== "result");
}

function generateQuestion(): { a: number; b: number; answer: number } {
  const maxFactor = 17; // 17 * 17 = 289 < 300
  const a = Math.floor(Math.random() * (maxFactor - 1)) + 2;
  const maxB = Math.floor(299 / a);
  const b = Math.floor(Math.random() * (maxB - 1)) + 2;
  return { a, b, answer: a * b };
}

function stopTimer() {
  if (timerAnimationId) {
    cancelAnimationFrame(timerAnimationId);
    timerAnimationId = 0;
  }
}

function startTimer(onTimeout: () => void) {
  stopTimer();
  questionStartTime = performance.now();
  timerFill.style.width = "100%";
  timerNumber.textContent = TIME_LIMIT.toFixed(1);

  function tick(now: number) {
    const elapsed = (now - questionStartTime) / 1000;
    const timeLeft = Math.max(0, TIME_LIMIT - elapsed);
    const pct = (timeLeft / TIME_LIMIT) * 100;
    timerFill.style.width = pct + "%";

    if (pct > 50) {
      timerFill.style.background = "var(--color-timer-green)";
    } else if (pct > 25) {
      timerFill.style.background = "var(--color-timer-yellow)";
    } else {
      timerFill.style.background = "var(--color-timer-red)";
    }

    timerNumber.textContent = timeLeft.toFixed(1);

    if (timeLeft <= 0) {
      timerFill.style.width = "0%";
      timerNumber.textContent = "0.0";
      onTimeout();
      return;
    }
    timerAnimationId = requestAnimationFrame(tick);
  }
  timerAnimationId = requestAnimationFrame(tick);
}

function runCountdown(callback: () => void) {
  stopTimer();
  countdownOverlay.classList.remove("hidden");
  questionText.textContent = "";
  answerInput.disabled = true;
  submitBtn.disabled = true;
  feedback.classList.add("hidden");

  let count = 3;
  countdownNumber.textContent = String(count);

  function tick() {
    if (count <= 0) {
      countdownOverlay.classList.add("hidden");
      callback();
      return;
    }
    countdownNumber.textContent = String(count);
    count--;
    setTimeout(tick, 700);
  }
  setTimeout(tick, 300);
}

function handleSubmit() {
  stopTimer();
  const playerAnswer = parseInt(answerInput.value, 10);
  const correct = playerAnswer === currentAnswer;

  if (correct) {
    scores[currentPlayer]++;
  }

  updateScoreboard();
  showFeedback(correct);

  answerInput.disabled = true;
  submitBtn.disabled = true;

  setTimeout(() => advanceRound(), 1200);
}

function showFeedback(correct: boolean) {
  feedback.classList.remove("hidden");
  if (correct) {
    feedback.textContent = "Correct! +1";
    feedback.className = "feedback-correct";
  } else {
    feedback.textContent = `Wrong! Answer: ${currentAnswer}`;
    feedback.className = "feedback-wrong";
  }
}

function handleTimeout() {
  answerInput.disabled = true;
  submitBtn.disabled = true;
  feedback.classList.remove("hidden");
  feedback.textContent = `Time's up! Answer: ${currentAnswer}`;
  feedback.className = "feedback-wrong";
  setTimeout(() => advanceRound(), 1500);
}

function updateScoreboard() {
  p1ScoreEl.textContent = String(scores[1]);
  p2ScoreEl.textContent = String(scores[2]);
  roundInfo.textContent = `Challenge ${currentChallenge}/${TOTAL_CHALLENGES}`;
  turnIndicator.textContent = `${getPlayerName(currentPlayer)}'s turn`;
  turnIndicator.className = currentPlayer === 1 ? "player1-color" : "player2-color";
}

function getPlayerName(p: Player): string {
  if (p === 1) return p1NameInput.value || "Player 1";
  return p2NameInput.value || "Player 2";
}

function advanceRound() {
  stopTimer();
  currentChallenge++;
  currentPlayer = currentChallenge % 2 === 1 ? 1 : 2;

  if (currentChallenge > TOTAL_CHALLENGES) {
    showResult();
    return;
  }

  startTurn();
}

function startTurn() {
  updateScoreboard();
  const { a, b, answer } = generateQuestion();
  currentAnswer = answer;
  answerInput.value = "";
  answerInput.disabled = true;
  submitBtn.disabled = true;

  questionText.textContent = `${getPlayerName(currentPlayer)}: What is ${a} × ${b}?`;

  runCountdown(() => {
    questionText.textContent = `${getPlayerName(currentPlayer)}: What is ${a} × ${b}?`;
    answerInput.disabled = false;
    submitBtn.disabled = false;
    answerInput.focus();
    feedback.classList.add("hidden");
    startTimer(handleTimeout);
  });
}

function startGame() {
  scores = { 1: 0, 2: 0 };
  currentChallenge = 1;
  currentPlayer = 1;

  p1ScoreName.textContent = getPlayerName(1);
  p2ScoreName.textContent = getPlayerName(2);

  updateScoreboard();
  showScreen("game");
  startTurn();
}

function showResult() {
  stopTimer();
  showScreen("result");

  const p1Name = getPlayerName(1);
  const p2Name = getPlayerName(2);
  const s1 = scores[1];
  const s2 = scores[2];

  finalP1Name.textContent = p1Name;
  finalP2Name.textContent = p2Name;
  finalP1Score.textContent = String(s1);
  finalP2Score.textContent = String(s2);

  if (s1 > s2) {
    winnerAnnounce.textContent = `${p1Name} wins!`;
    winnerAnnounce.className = "winner player1-color";
  } else if (s2 > s1) {
    winnerAnnounce.textContent = `${p2Name} wins!`;
    winnerAnnounce.className = "winner player2-color";
  } else {
    winnerAnnounce.textContent = "It's a tie!";
    winnerAnnounce.className = "winner tie-color";
  }
}

startBtn.addEventListener("click", startGame);
submitBtn.addEventListener("click", handleSubmit);
answerInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !answerInput.disabled) {
    handleSubmit();
  }
});
playAgainBtn.addEventListener("click", () => {
  showScreen("start");
  stopTimer();
});
