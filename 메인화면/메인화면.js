const notice = document.querySelector('#notice');
let noticeTimer;

// 아직 연결되지 않은 화면을 선택하면 안내를 보여준다.
document.querySelectorAll('[data-page]').forEach((button) => {
  button.addEventListener('click', () => {
    notice.textContent = `${button.dataset.page} 화면은 다음 작업에서 연결할게요.`;
    notice.classList.add('show');
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => notice.classList.remove('show'), 2400);
  });
});
