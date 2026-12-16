const notice = document.querySelector('#notice');
let noticeTimer;

// 아직 만들어지지 않은 화면은 안내 메시지로 알려준다.
document.querySelectorAll('[data-page]').forEach((button) => {
  button.addEventListener('click', () => {
    if (button.dataset.page === '곡 선택') {
      window.location.href = '../song-selection/song-selection.html';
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


