const params = new URLSearchParams(window.location.search);
const song = params.get("song") || "별빛 받아쓰기";
const difficulty = params.get("difficulty") || "쉬움";
const bpm = Number(params.get("bpm")) || 82;
const rhythm = params.get("rhythm") || "starlight";
const baseBeatInterval = 60000 / bpm;
const totalBeats = 24;
const rhythmPatterns = {
  starlight: [1, 0.5, 0.5, 1.5, 0.5, 1, 1, 2],
  "star-train": [0.5, 1, 1, 0.5, 1.5, 0.5, 1.5, 2],
  "cloud-dance": [1.5, 0.5, 1, 0.5, 1, 1.5, 0.5, 1.5],
  "fraction-beat": [0.5, 0.5, 1, 1.5, 0.5, 1, 1, 2],
  "night-run": [1.5, 0.5, 0.75, 0.75, 1, 1.5, 0.5, 1.5]
};
const rhythmPattern = rhythmPatterns[rhythm] || rhythmPatterns.starlight;
const beatDurations = Array.from({ length: totalBeats }, (_, index) =>
  baseBeatInterval * rhythmPattern[index % rhythmPattern.length]
);
const beatTimes = [0];
beatDurations.forEach((duration) => beatTimes.push(beatTimes[beatTimes.length - 1] + duration));
const totalDuration = beatTimes[totalBeats];
const hitWindows = { 쉬움: 210, 보통: 160, 어려움: 115 };
const ratingPoints = { perfect: 100, great: 85, good: 65 };

const gameArena = document.querySelector("#gameArena");
const battleLane = document.querySelector(".battle-lane");
const perfectMarker = document.querySelector(".beat-marker");
const avatarMarker = document.querySelector(".avatar-center-marker");
const referenceToggle = document.querySelector("#showReferencePoints");
const judgementRangeMap = document.querySelector("#judgementRangeMap");
const rangeLegend = document.querySelector("#rangeLegend");
const songTitle = document.querySelector("#songTitle");
const difficultyLabel = document.querySelector("#difficultyLabel");
const beatLabel = document.querySelector("#beatLabel");
const avatar = document.querySelector("#avatar");
const monsterLayer = document.querySelector("#monsterLayer");
const impact = document.querySelector("#impact");
const countdown = document.querySelector("#countdown");
const tapButton = document.querySelector("#tapButton");
const scoreValue = document.querySelector("#scoreValue");
const comboValue = document.querySelector("#comboValue");
const startButton = document.querySelector("#startButton");
const resultPanel = document.querySelector("#resultPanel");
const resultTitle = document.querySelector("#resultTitle");
const resultSummary = document.querySelector("#resultSummary");
const resultAccuracy = document.querySelector("#resultAccuracy");
const retryButton = document.querySelector("#retryButton");
const selectSongButton = document.querySelector("#selectSongButton");
const backToSongs = document.querySelector("#backToSongs");
const homeLink = document.querySelector(".brand");

let score = 0;
let hitCount = 0;
let combo = 0;
let gameActive = false;
let startAt = 0;
let currentBeat = -1;
let lastSpawnBeat = -1;
let strikeTimer;
let damageTimer;
let gameTimer;
let countdownTimer;
let resultTimer;
const activeMonsters = [];
const hitBeats = new Set();
const missedBeats = new Set();
const pressedKeys = new Set();

songTitle.textContent = song;
difficultyLabel.textContent = difficulty + " · " + bpm + " BPM";

function returnToSongs() {
  window.location.replace("../song-selection/song-selection.html");
}

backToSongs.addEventListener("click", (event) => {
  event.preventDefault();
  returnToSongs();
});
selectSongButton.addEventListener("click", returnToSongs);
homeLink.addEventListener("click", (event) => {
  event.preventDefault();
  window.location.replace("../home/index.html");
});

function getJudgementRanges(laneWidth) {
  const perfectRange = Math.max(18, laneWidth * 0.035);
  return {
    perfectRange,
    greatRange: perfectRange * 2.2,
    goodRange: laneWidth * 0.14,
  };
}

function alignPerfectMarker() {
  const laneRect = battleLane.getBoundingClientRect();
  const arenaRect = gameArena.getBoundingClientRect();
  const avatarRect = avatar.getBoundingClientRect();
  const avatarCenter = avatarRect.left + avatarRect.width / 2;
  const avatarOffset = avatarCenter - laneRect.left;
  const perfectCenter = avatarOffset + laneRect.width * 0.20;
  avatarMarker.style.left = (avatarOffset / laneRect.width * 100) + "%";
  perfectMarker.style.left = ((perfectCenter - perfectMarker.offsetWidth / 2) / laneRect.width * 100) + "%";

  const ranges = getJudgementRanges(laneRect.width);
  judgementRangeMap.style.setProperty("--perfect-center", (perfectCenter / laneRect.width * 100) + "%");
  judgementRangeMap.style.setProperty("--perfect-range", ranges.perfectRange + "px");
  judgementRangeMap.style.setProperty("--great-range", ranges.greatRange + "px");
  judgementRangeMap.style.setProperty("--good-range", ranges.goodRange + "px");

  const legendWidth = rangeLegend.offsetWidth;
  const perfectArenaOffset = laneRect.left - arenaRect.left + perfectCenter;
  const safeCenter = Math.max(legendWidth / 2 + 8, Math.min(arenaRect.width - legendWidth / 2 - 8, perfectArenaOffset));
  rangeLegend.style.left = safeCenter + "px";
  rangeLegend.style.top = (laneRect.top - arenaRect.top - rangeLegend.offsetHeight - 8) + "px";
}
function getBeatAtTime(elapsed) {
  let low = 0;
  let high = totalBeats;
  while (low + 1 < high) {
    const middle = Math.floor((low + high) / 2);
    if (beatTimes[middle] <= elapsed) low = middle;
    else high = middle;
  }
  return low;
}

function findNearestTargetBeat(elapsed) {
  const targetPhase = 0.81;
  let nearest = { index: 0, difference: Infinity };
  for (let index = 0; index < totalBeats; index += 1) {
    const targetTime = beatTimes[index] + beatDurations[index] * targetPhase;
    const difference = Math.abs(elapsed - targetTime);
    if (difference < nearest.difference) nearest = { index, difference };
  }
  return nearest;
}
referenceToggle.addEventListener("change", () => {
  gameArena.classList.toggle("show-reference-points", referenceToggle.checked);
});
window.addEventListener("resize", alignPerfectMarker);
alignPerfectMarker();

function updateScore() {
  scoreValue.textContent = String(score).padStart(4, "0");
  comboValue.textContent = combo > 0 ? combo + " COMBO" : "";
  comboValue.classList.remove("combo-pop");
  if (combo > 0) {
    void comboValue.offsetWidth;
    comboValue.classList.add("combo-pop");
  }
}

function showImpact(rating) {
  impact.textContent = rating.toUpperCase();
  impact.classList.remove("show", "perfect", "great", "good", "miss");
  impact.classList.add(rating);
  void impact.offsetWidth;
  impact.classList.add("show");
}

// 박자마다 새 몬스터를 추가해 동시에 이동시킨다.
function createMonster(spawnBeat) {
  const monster = document.createElement("div");
  monster.className = "monster";
  monster.dataset.spawnBeat = String(spawnBeat);
  monster.setAttribute("aria-label", "다가오는 몬스터");
  monster.innerHTML = '<span class="monster-eyes"></span><span class="monster-mouth"></span>';
  monsterLayer.appendChild(monster);

  const arenaWidth = gameArena.getBoundingClientRect().width;
  const monsterWidth = monster.getBoundingClientRect().width;
  monster.style.setProperty("--monster-left", arenaWidth - monsterWidth + "px");
  activeMonsters.push(monster);
}

function removeMonster(monster) {
  const index = activeMonsters.indexOf(monster);
  if (index >= 0) activeMonsters.splice(index, 1);
  monster.remove();
}

function crushMonster(monster) {
  const index = activeMonsters.indexOf(monster);
  if (index < 0) return;
  activeMonsters.splice(index, 1);
  monster.classList.add("is-crushed");
  window.setTimeout(() => monster.remove(), 500);
}

function moveMonsters() {
  const arenaRect = gameArena.getBoundingClientRect();
  const avatarRect = avatar.getBoundingClientRect();
  const avatarCenter = avatarRect.left + avatarRect.width / 2;

  for (let i = activeMonsters.length - 1; i >= 0; i -= 1) {
    const monster = activeMonsters[i];
    const monsterRect = monster.getBoundingClientRect();
    const targetLeft = avatarCenter - arenaRect.left - monsterRect.width / 2;
    const currentLeft = Number.parseFloat(monster.style.getPropertyValue("--monster-left"));
    const nextLeft = Math.max(targetLeft, currentLeft - 3);
    monster.style.setProperty("--monster-left", nextLeft + "px");

    const movedRect = monster.getBoundingClientRect();
    if (movedRect.left + movedRect.width / 2 <= avatarCenter) {
      missMonster(monster);
    }
  }
}

function missMonster(monster) {
  removeMonster(monster);
  missedBeats.add(currentBeat);
  combo = 0;
  updateScore();
  avatar.classList.remove("is-striking", "is-damaged");
  void avatar.offsetWidth;
  avatar.classList.add("is-damaged");
  window.clearTimeout(damageTimer);
  damageTimer = window.setTimeout(() => avatar.classList.remove("is-damaged"), 600);
  beatLabel.textContent = "MISS! 몬스터가 아바타에 닿았어요.";
  showImpact("miss");
}

function registerInputMiss(beatIndex) {
  missedBeats.add(beatIndex);
  combo = 0;
  updateScore();
  showImpact("miss");
  beatLabel.textContent = "MISS! 박자를 놓쳤어요.";
}

// Perfect 기준점에 가장 가까운 몬스터를 클릭 대상으로 고른다.
function findNearestMonsterToPerfect() {
  if (activeMonsters.length === 0) return null;
  const markerRect = perfectMarker.getBoundingClientRect();
  const markerCenter = markerRect.left + markerRect.width / 2;
  let targetMonster = null;
  let nearestDistance = Infinity;

  activeMonsters.forEach((monster) => {
    const rect = monster.getBoundingClientRect();
    const distance = Math.abs(rect.left + rect.width / 2 - markerCenter);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      targetMonster = monster;
    }
  });

  return { monster: targetMonster, distance: nearestDistance };
}

// 클릭으로 MISS가 나면 대상만 치우고, 아바타 피해 포즈는 쓰지 않는다.
function registerClickedMonsterMiss(beatIndex, targetMonster) {
  if (targetMonster) removeMonster(targetMonster);
  const spawnBeat = Number(targetMonster?.dataset.spawnBeat);
  const missBeat = beatIndex >= 0 && beatIndex < totalBeats ? beatIndex : spawnBeat;
  if (Number.isInteger(missBeat) && missBeat >= 0 && missBeat < totalBeats) {
    registerInputMiss(missBeat);
    return;
  }
  combo = 0;
  updateScore();
  showImpact("miss");
  beatLabel.textContent = "MISS! 박자를 놓쳤어요.";
}

function acknowledgeTap() {
  tapButton.classList.remove("tap-ack");
  void tapButton.offsetWidth;
  tapButton.classList.add("tap-ack");
}

function hitMonster() {
  if (!gameActive) return;
  acknowledgeTap();
  const now = performance.now();
  if (now < startAt) {
    beatLabel.textContent = "카운트다운이 끝나면 시작해요!";
    return;
  }

  const elapsed = now - startAt;
  const nearestBeat = findNearestTargetBeat(elapsed);
  const beatIndex = nearestBeat.index;
  const target = findNearestMonsterToPerfect();
  const targetMonster = target?.monster || null;

  if (!targetMonster) {
    if (beatIndex >= 0 && beatIndex < totalBeats) registerInputMiss(beatIndex);
    return;
  }

  if (beatIndex < 0 || beatIndex >= totalBeats || hitBeats.has(beatIndex) ||
      missedBeats.has(beatIndex) || beatIndex !== currentBeat) {
    registerClickedMonsterMiss(beatIndex, targetMonster);
    return;
  }

  const difference = nearestBeat.difference;
  const windowSize = hitWindows[difficulty] || hitWindows["쉬움"];
  if (difference > windowSize) {
    registerClickedMonsterMiss(beatIndex, targetMonster);
    return;
  }

  const laneRect = battleLane.getBoundingClientRect();
  const nearestDistance = target.distance;
  const { perfectRange, greatRange, goodRange } = getJudgementRanges(laneRect.width);
  let rating;
  if (nearestDistance <= perfectRange) rating = "perfect";
  else if (nearestDistance <= greatRange) rating = "great";
  else if (nearestDistance <= goodRange) rating = "good";
  else {
    registerClickedMonsterMiss(beatIndex, targetMonster);
    return;
  }

  hitBeats.add(beatIndex);
  hitCount += 1;
  combo += 1;
  score += ratingPoints[rating];
  crushMonster(targetMonster);
  avatar.classList.remove("is-damaged", "is-striking");
  void avatar.offsetWidth;
  avatar.classList.add("is-striking");
  window.clearTimeout(strikeTimer);
  window.clearTimeout(damageTimer);
  strikeTimer = window.setTimeout(() => avatar.classList.remove("is-striking"), 320);
  showImpact(rating);
  beatLabel.textContent = rating.toUpperCase() + "! 몬스터를 쳐냈어요!";
  updateScore();
}
function updateStage() {
  if (!gameActive) return;
  const now = performance.now();
  if (now < startAt) return;

  const elapsed = now - startAt;
  if (elapsed >= totalDuration) {
    finishGame();
    return;
  }
  const beatIndex = getBeatAtTime(elapsed);

  if (beatIndex !== currentBeat) {
    if (currentBeat >= 0 && !hitBeats.has(currentBeat) && !missedBeats.has(currentBeat)) {
      combo = 0;
      updateScore();
    }
    currentBeat = beatIndex;
  }

  while (lastSpawnBeat < beatIndex) {
    lastSpawnBeat += 1;
    createMonster(lastSpawnBeat);
  }

  moveMonsters();
}

function finishGame() {
  if (!gameActive) return;
  gameActive = false;
  window.clearInterval(gameTimer);
  window.clearInterval(countdownTimer);
  monsterLayer.replaceChildren();
  activeMonsters.length = 0;
  tapButton.disabled = true;
  startButton.disabled = true;
  startButton.innerHTML = "결과 정리 중 <span>…</span>";
  beatLabel.textContent = "스테이지 완료! 5초 뒤 결과를 보여드릴게요.";
  resultTitle.textContent = hitCount >= 16 ? "스테이지 클리어!" : "플레이 완료!";
  const accuracy = Math.round(hitCount / totalBeats * 100);
  resultAccuracy.textContent = accuracy + "%";
  resultSummary.textContent = "점수 " + score + "점";
  resultPanel.hidden = true;

  window.clearTimeout(resultTimer);
  resultTimer = window.setTimeout(() => {
    resultTimer = null;
    startButton.disabled = false;
    startButton.innerHTML = "다시 시작 <span>↻</span>";
    resultPanel.hidden = false;
  }, 5000);
}
function startGame() {
  window.clearTimeout(resultTimer);
  resultTimer = null;
  window.clearInterval(gameTimer);
  window.clearInterval(countdownTimer);
  monsterLayer.replaceChildren();
  activeMonsters.length = 0;
  score = 0;
  hitCount = 0;
  combo = 0;
  currentBeat = -1;
  lastSpawnBeat = -1;
  hitBeats.clear();
  missedBeats.clear();
  gameActive = true;
  startAt = performance.now() + 3000;
  resultPanel.hidden = true;
  startButton.disabled = true;
  startButton.innerHTML = "준비 중 <span>♪</span>";
  tapButton.disabled = true;
  countdown.textContent = "3";
  countdown.hidden = false;
  avatar.classList.remove("is-striking", "is-damaged");
  window.clearTimeout(strikeTimer);
  window.clearTimeout(damageTimer);
  beatLabel.textContent = "곧 몬스터가 다가와요!";
  let lastShown = 3;
  countdownTimer = window.setInterval(() => {
    const remaining = Math.ceil((startAt - performance.now()) / 1000);
    if (remaining <= 0) {
      window.clearInterval(countdownTimer);
      countdown.hidden = true;
      tapButton.disabled = false;
      startButton.innerHTML = "플레이 중 <span>♪</span>";
      beatLabel.textContent = "박자에 맞춰 몬스터를 쳐내요!";
      return;
    }
    if (remaining !== lastShown) {
      lastShown = remaining;
      countdown.textContent = String(remaining);
    }
  }, 50);
  gameTimer = window.setInterval(updateStage, 16);
  updateScore();
}

tapButton.addEventListener("click", hitMonster);
window.addEventListener("keydown", (event) => {
  if (!gameActive || !["Space", "Enter"].includes(event.code)) return;
  event.preventDefault();
  if (event.repeat || pressedKeys.has(event.code)) return;
  pressedKeys.add(event.code);
  hitMonster();
});
window.addEventListener("keyup", (event) => pressedKeys.delete(event.code));
window.addEventListener("blur", () => pressedKeys.clear());
retryButton.addEventListener("click", startGame);
startButton.addEventListener("click", startGame);
updateScore();
startGame();




