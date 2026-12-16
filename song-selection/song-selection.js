const songs = [
  { title: '별빛 받아쓰기', icon: '✦', bpm: 82, rhythm: "starlight" },
  { title: '숫자 별자리', icon: '☼', bpm: 88, rhythm: "star-train" },
  { title: '우주 산책', icon: '☾', bpm: 94, rhythm: "cloud-dance" },
  { title: '분수 행진곡', icon: '♫', bpm: 100, rhythm: "fraction-beat" },
  { title: '번개 리듬', icon: '⚡', bpm: 108, rhythm: "night-run" },
];
const difficulties = [
  { name: '쉬움', bpmOffset: -12, description: '천천히 익혀요' },
  { name: '보통', bpmOffset: 0, description: '리듬을 타요' },
  { name: '어려움', bpmOffset: 12, description: '빠르게 도전해요' },
];

const songList = document.querySelector('#songList');
const songCount = document.querySelector('#songCount');
const chosenSong = document.querySelector('#chosenSong');
const difficultyList = document.querySelector('#difficultyList');
const startButton = document.querySelector('#startGame');
let selectedSong = null;
let selectedDifficulty = '쉬움';

// 곡 카드에서 원하는 리듬을 고른다.
function renderSongs() {
  songCount.textContent = `${songs.length}곡`;
  songList.innerHTML = songs.map((song, index) => `
    <button class="song-card ${selectedSong === song.title ? 'selected' : ''}" type="button" data-song-index="${index}">
      <span class="song-icon">${song.icon}</span>
      <span class="song-info"><b>${song.title}</b><small>${song.bpm} BPM 기준 · 리듬 스테이지</small></span>
      <span class="difficulty">곡 선택</span>
    </button>
  `).join('');

  songList.querySelectorAll('[data-song-index]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedSong = songs[Number(button.dataset.songIndex)];
      updateSelection();
    });
  });
}

function renderDifficulties() {
  difficultyList.innerHTML = difficulties.map((difficulty) => `
    <button class="difficulty-button ${difficulty.name === selectedDifficulty ? 'active' : ''}" type="button" data-difficulty="${difficulty.name}">
      <b>${difficulty.name}</b><small>${difficulty.description}</small>
    </button>
  `).join('');

  difficultyList.querySelectorAll('[data-difficulty]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedDifficulty = button.dataset.difficulty;
      updateSelection();
    });
  });
}

function updateSelection() {
  renderSongs();
  renderDifficulties();
  if (!selectedSong) {
    chosenSong.textContent = '곡을 선택해 주세요';
    chosenSong.classList.remove('ready');
    startButton.disabled = true;
    startButton.firstChild.textContent = '곡 선택하기 ';
    return;
  }

  chosenSong.textContent = `${selectedSong.title} · ${selectedDifficulty}`;
  chosenSong.classList.add('ready');
  startButton.disabled = false;
  startButton.firstChild.textContent = '게임 시작 ';
}

startButton.addEventListener('click', () => {
  if (!selectedSong) return;
  const difficulty = difficulties.find((item) => item.name === selectedDifficulty);
  const bpm = Math.max(50, selectedSong.bpm + difficulty.bpmOffset);
  const params = new URLSearchParams({ song: selectedSong.title, difficulty: difficulty.name, bpm: String(bpm), rhythm: selectedSong.rhythm });
  window.location.href = `../game/game.html?${params.toString()}`;
});

updateSelection();
