const notice = document.querySelector('#notice');
const recordsPanel = document.querySelector('#recordsPanel');
const recordsList = document.querySelector('#recordsList');
const playCountValue = document.querySelector('#playCountValue');
const bestScoreValue = document.querySelector('#bestScoreValue');
const RECORDS_STORAGE_KEY = 'rhythmPlazaHighScores';
const PLAY_COUNT_STORAGE_KEY = 'rhythmPlazaPlayCount';
let noticeTimer;
let lastRecordButton = null;

// 저장된 기록을 읽고, 오래되거나 잘못된 항목은 제외한다.
function readPlayRecords() {
  try {
    const savedRecords = JSON.parse(localStorage.getItem(RECORDS_STORAGE_KEY) || '[]');
    return Array.isArray(savedRecords)
      ? savedRecords.filter((record) => record && Number.isFinite(record.score))
        .sort((first, second) => second.score - first.score)
        .slice(0, 10)
      : [];
  } catch {
    return [];
  }
}

// 기록 창을 열 때 플레이 횟수와 최고 점수 목록을 새로 그린다.
function renderPlayRecords() {
  const records = readPlayRecords();
  let playCount = 0;
  try {
    playCount = Math.max(0, Number.parseInt(localStorage.getItem(PLAY_COUNT_STORAGE_KEY), 10) || 0);
  } catch {
    playCount = 0;
  }
  playCountValue.textContent = `${playCount}회`;
  bestScoreValue.textContent = records.length ? `${records[0].score}점` : '—';
  recordsList.replaceChildren();

  if (records.length === 0) {
    const emptyRow = document.createElement('li');
    emptyRow.className = 'record-empty';
    emptyRow.textContent = '아직 플레이 기록이 없어요. 게임을 시작해 보세요!';
    recordsList.append(emptyRow);
    return;
  }

  records.forEach((record, index) => {
    const row = document.createElement('li');
    row.className = 'record-row';
    const rank = document.createElement('span');
    rank.className = 'record-rank';
    rank.textContent = String(index + 1).padStart(2, '0');
    const details = document.createElement('div');
    details.className = 'record-details';
    const title = document.createElement('b');
    title.textContent = `${record.song || '곡 정보 없음'} · ${record.difficulty || '난이도 정보 없음'}`;
    const date = document.createElement('small');
    const playedAt = new Date(record.playedAt);
    date.textContent = Number.isNaN(playedAt.getTime())
      ? '날짜 정보 없음'
      : playedAt.toLocaleString('ko-KR', { dateStyle: 'short', timeStyle: 'short' });
    const score = document.createElement('strong');
    score.className = 'record-score';
    score.textContent = `${record.score}점`;
    details.append(title, date);
    row.append(rank, details, score);
    recordsList.append(row);
  });
}

function openRecords(button) {
  lastRecordButton = button;
  renderPlayRecords();
  recordsPanel.hidden = false;
  document.querySelector('#closeRecords').focus();
}

function closeRecords() {
  recordsPanel.hidden = true;
  if (lastRecordButton) lastRecordButton.focus();
}

document.querySelector('#closeRecords').addEventListener('click', closeRecords);
document.querySelector('#closeRecordsDone').addEventListener('click', closeRecords);
recordsPanel.addEventListener('click', (event) => {
  if (event.target === recordsPanel) closeRecords();
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !recordsPanel.hidden) closeRecords();
});

// 메뉴 버튼을 눌렀을 때 해당 화면이나 기록 창을 보여준다.
document.querySelectorAll('[data-page]').forEach((button) => {
  button.addEventListener('click', () => {
    if (button.dataset.page === '곡 선택') {
      window.location.href = '../song-selection/song-selection.html';
      return;
    }
    if (button.dataset.page === '광장') {
      window.location.href = '../plaza/plaza.html';
      return;
    }
    if (button.dataset.page === '내 기록') {
      openRecords(button);
      return;
    }
    notice.textContent = `${button.dataset.page} 화면은 다음 작업에서 연결할게요.`;
    notice.classList.add('show');
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => notice.classList.remove('show'), 2400);
  });
});

const avatar = document.querySelector('#avatarCharacter');
const actionButtons = document.querySelectorAll('[data-avatar-action]');

// 메뉴를 가리키거나 키보드로 고르면 해당 아바타 포즈를 보여준다.
function showAvatarAction(button) {
  avatar.dataset.action = button.dataset.avatarAction;
  avatar.classList.remove('is-acting');
  window.requestAnimationFrame(() => avatar.classList.add('is-acting'));
}

actionButtons.forEach((button) => {
  button.addEventListener('pointerenter', () => showAvatarAction(button));
  button.addEventListener('focus', () => showAvatarAction(button));
});

const room = document.querySelector('.room');
const homeLayout = document.querySelector('.home-layout');

// 방 높이의 80%를 기준으로 크기를 정하고 필요한 만큼 방을 넓힌다.
function resizeAvatar() {
  homeLayout.style.gridTemplateColumns = '';
  const size = Math.floor(room.clientHeight * 0.8);
  const roomWidth = room.clientWidth;

  if (size > roomWidth) {
    const expandedWidth = size + 24;
    const isNarrow = window.matchMedia('(max-width: 680px)').matches;
    homeLayout.style.gridTemplateColumns = isNarrow
      ? `${expandedWidth}px`
      : `${expandedWidth}px minmax(0, 3fr)`;
  }

  avatar.style.width = `${size}px`;
  avatar.style.height = `${size}px`;
}

resizeAvatar();
window.addEventListener('resize', resizeAvatar);
