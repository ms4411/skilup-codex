const notice = document.querySelector('#notice');
let noticeTimer;

// 아직 만들어지지 않은 화면은 안내 메시지로 알려준다.
document.querySelectorAll('[data-page]').forEach((button) => {
  button.addEventListener('click', () => {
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

function resetAvatarAction() {
  avatar.classList.remove('is-acting');
  delete avatar.dataset.action;
}

actionButtons.forEach((button) => {
  button.addEventListener('pointerenter', () => showAvatarAction(button));
  button.addEventListener('pointerleave', resetAvatarAction);
  button.addEventListener('focus', () => showAvatarAction(button));
  button.addEventListener('blur', resetAvatarAction);
});
