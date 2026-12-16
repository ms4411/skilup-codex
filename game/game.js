const params = new URLSearchParams(window.location.search);
const song = params.get('song') || '별빛 받아쓰기';
const difficulty = params.get('difficulty') || '쉬움';
const bpm = Number(params.get('bpm')) || 82;
const beatInterval = 60000 / bpm;
const totalBeats = 24;
const hitWindows = { 쉬움: 210, 보통: 160, 어려움: 115 };

const songTitle = document.querySelector('#songTitle');
const difficultyLabel = document.querySelector('#difficultyLabel');
const beatCounter = document.querySelector('#beatCounter');
const beatOrb = document.querySelector('#beatOrb');
const beatLabel = document.querySelector('#beatLabel');
const beatProgress = document.querySelector('#beatProgress');
const tapButton = document.querySelector('#tapButton');
const tapFeedback = document.querySelector('#tapFeedback');
const scoreValue = document.querySelector('#scoreValue');
const hitValue = document.querySelector('#hitValue');
const comboValue = document.querySelector('#comboValue');
const startButton = document.querySelector('#startButton');
const resultPanel = document.querySelector('#resultPanel');
const resultTitle = document.querySelector('#resultTitle');
const resultSummary = document.querySelector('#resultSummary');
const retryButton = document.querySelector('#retryButton');
const selectSongButton = document.querySelector('#selectSongButton');
const backToSongs = document.querySelector('#backToSongs');
const homeLink = document.querySelector('.brand');
let score = 0;
let hitCount = 0;
let combo = 0;
let bestCombo = 0;
let gameActive = false;
let startAt = 0;
let gameTimer;
let countdownTimer;
const hitBeats = new Set();

songTitle.textContent = song;
difficultyLabel.textContent = `${difficulty} · ${bpm} BPM`;
document.documentElement.style.setProperty('--beat-duration', `${beatInterval}ms`);

// 곡 선택으로 이동할 때 현재 게임 기록을 뒤로가기 목록에서 교체한다.
function returnToSongSelection() {
  window.location.replace('../song-selection/song-selection.html');
}

backToSongs.addEventListener('click', (event) => {
  event.preventDefault();
  returnToSongSelection();
});
selectSongButton.addEventListener('click', returnToSongSelection);
homeLink.addEventListener('click', (event) => {
  event.preventDefault();
  window.location.replace('../home/home.html');
});

function updateScore() {
  scoreValue.textContent = String(score).padStart(4, '0');
  hitValue.textContent = `${hitCount} / ${totalBeats}`;
  comboValue.textContent = `${bestCombo}`;
}

// 박자에 가까운 입력만 성공으로 기록한다.
function tapBeat() {
  if (!gameActive) return;
  const now = performance.now();
  if (now < startAt) {
    tapFeedback.textContent = '카운트가 끝나면 박자를 눌러요.';
    return;
  }

  const elapsed = now - startAt;
  const beatIndex = Math.round(elapsed / beatInterval);
  if (beatIndex >= totalBeats) return;
  if (hitBeats.has(beatIndex)) {
    tapFeedback.textContent = '이번 박자는 이미 눌렀어요.';
    return;
  }

  const difference = Math.abs(elapsed - beatIndex * beatInterval);
  const windowSize = hitWindows[difficulty] || hitWindows['쉬움'];
  if (difference > windowSize) {
    combo = 0;
    tapFeedback.textContent = '박자에 맞춰 다시 눌러 보세요.';
    updateScore();
    return;
  }

  hitBeats.add(beatIndex);
  hitCount += 1;
  combo += 1;
  bestCombo = Math.max(bestCombo, combo);
  const perfect = difference <= windowSize * 0.45;
  score += perfect ? 100 : 60;
  tapFeedback.textContent = perfect ? 'PERFECT! 박자에 딱 맞았어요.' : 'GOOD! 리듬을 잘 탔어요.';
  updateScore();
}

function updateBeatDisplay() {
  if (!gameActive) return;
  const now = performance.now();
  if (now < startAt) {
    beatLabel.textContent = '두 박자 뒤에 시작해요!';
    return;
  }

  const elapsed = now - startAt;
  const beatIndex = Math.floor(elapsed / beatInterval);
  const completedBeats = Math.min(beatIndex + 1, totalBeats);
  beatCounter.textContent = `${completedBeats} / ${totalBeats}`;
  beatProgress.style.width = `${(completedBeats / totalBeats) * 100}%`;
  beatLabel.textContent = '박자에 맞춰 눌러요!';
  if (beatIndex >= totalBeats) finishGame();
}

function finishGame() {
  if (!gameActive) return;
  gameActive = false;
  window.clearInterval(gameTimer);
  window.clearTimeout(countdownTimer);
  beatOrb.classList.remove('active');
  tapButton.disabled = true;
  startButton.disabled = false;
  startButton.innerHTML = '다시 시작 <span>↻</span>';
  beatLabel.textContent = '플레이가 끝났어요';
  resultTitle.textContent = hitCount >= 16 ? '클리어 성공!' : '도전 완료!';
  resultSummary.textContent = `${totalBeats}박자 중 ${hitCount}회 성공 · 최고 콤보 ${bestCombo} · ${score}점`;
  resultPanel.hidden = false;
}

function startGame() {
  window.clearInterval(gameTimer);
  window.clearTimeout(countdownTimer);
  score = 0;
  hitCount = 0;
  combo = 0;
  bestCombo = 0;
  hitBeats.clear();
  gameActive = true;
  startAt = performance.now() + beatInterval * 2;
  resultPanel.hidden = true;
  startButton.disabled = true;
  tapButton.disabled = false;
  startButton.innerHTML = '플레이 중 <span>♫</span>';
  tapFeedback.textContent = '두 박자 뒤에 시작해요.';
  beatLabel.textContent = '두 박자 뒤에 시작해요!';
  beatCounter.textContent = `0 / ${totalBeats}`;
  beatProgress.style.width = '0%';
  beatOrb.classList.remove('active');
  countdownTimer = window.setTimeout(() => beatOrb.classList.add('active'), beatInterval * 2);
  gameTimer = window.setInterval(updateBeatDisplay, 40);
  updateScore();
}

tapButton.addEventListener('click', tapBeat);
window.addEventListener('keydown', (event) => {
  if (!gameActive || !['Space', 'Enter'].includes(event.code)) return;
  event.preventDefault();
  tapBeat();
});
retryButton.addEventListener('click', startGame);
startButton.addEventListener('click', startGame);
updateScore();

