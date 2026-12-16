const plaza = document.querySelector("#plaza");
const player = document.querySelector("#player");
const playerSprite = document.querySelector("#playerSprite");
const chatForm = document.querySelector("#chatForm");
const chatInput = document.querySelector("#chatInput");
const chatMessages = document.querySelector("#chatMessages");

const heldKeys = new Set();
const directions = {
  ArrowUp: { x: 0, y: -1, face: "up" },
  KeyW: { x: 0, y: -1, face: "up" },
  ArrowDown: { x: 0, y: 1, face: "down" },
  KeyS: { x: 0, y: 1, face: "down" },
  ArrowLeft: { x: -1, y: 0, face: "left" },
  KeyA: { x: -1, y: 0, face: "left" },
  ArrowRight: { x: 1, y: 0, face: "right" },
  KeyD: { x: 1, y: 0, face: "right" },
};

let playerX = window.innerWidth / 2;
let playerY = window.innerHeight * 0.62;
let previousFrame = 0;
let animationFrame = 0;

// 아바타가 화면 밖으로 나가지 않게 위치를 제한한다.
function keepPlayerInPark() {
  const padding = Math.min(64, player.offsetWidth / 2);
  playerX = Math.max(padding, Math.min(window.innerWidth - padding, playerX));
  playerY = Math.max(142, Math.min(window.innerHeight - 90, playerY));
  player.style.left = `${playerX}px`;
  player.style.top = `${playerY}px`;
}

function activeDirection() {
  const keys = Array.from(heldKeys);
  for (let index = keys.length - 1; index >= 0; index -= 1) {
    if (directions[keys[index]]) return directions[keys[index]];
  }
  return null;
}

// 누르고 있는 방향키만큼 프레임마다 이동한다.
function movePlayer(time) {
  if (heldKeys.size === 0) {
    animationFrame = 0;
    previousFrame = 0;
    player.classList.remove("is-moving");
    return;
  }

  const direction = activeDirection();
  if (direction) playerSprite.dataset.direction = direction.face;
  player.classList.add("is-moving");
  const elapsed = previousFrame ? Math.min((time - previousFrame) / 1000, 0.04) : 0;
  previousFrame = time;

  if (direction) {
    const horizontal = (heldKeys.has("ArrowRight") || heldKeys.has("KeyD") ? 1 : 0) -
      (heldKeys.has("ArrowLeft") || heldKeys.has("KeyA") ? 1 : 0);
    const vertical = (heldKeys.has("ArrowDown") || heldKeys.has("KeyS") ? 1 : 0) -
      (heldKeys.has("ArrowUp") || heldKeys.has("KeyW") ? 1 : 0);
    const diagonal = horizontal !== 0 && vertical !== 0;
    const pace = 235 * (diagonal ? Math.SQRT1_2 : 1) * elapsed;
    playerX += horizontal * pace;
    playerY += vertical * pace;
    keepPlayerInPark();
  }
  animationFrame = window.requestAnimationFrame(movePlayer);
}

window.addEventListener("keydown", (event) => {
  if (!directions[event.code] || document.activeElement === chatInput) return;
  event.preventDefault();
  heldKeys.add(event.code);
  const direction = activeDirection();
  if (direction) playerSprite.dataset.direction = direction.face;
  player.classList.add("is-moving");
  if (!animationFrame) animationFrame = window.requestAnimationFrame(movePlayer);
});

window.addEventListener("keyup", (event) => {
  heldKeys.delete(event.code);
  const direction = activeDirection();
  if (direction) playerSprite.dataset.direction = direction.face;
  if (heldKeys.size === 0) {
    player.classList.remove("is-moving");
    previousFrame = 0;
  }
});

window.addEventListener("blur", () => {
  heldKeys.clear();
  player.classList.remove("is-moving");
});

window.addEventListener("resize", keepPlayerInPark);

// 입력한 메시지를 안전하게 글자로 만들어 채팅창에 붙인다.
chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const messageText = chatInput.value.trim();
  if (!messageText) return;

  const message = document.createElement("article");
  const name = document.createElement("b");
  const text = document.createElement("p");
  message.className = "chat-message own-message";
  name.textContent = "리듬 새싹";
  text.textContent = messageText;
  message.append(name, text);
  chatMessages.prepend(message);
  message.addEventListener("animationend", () => message.remove(), { once: true });
  chatInput.value = "";
});

keepPlayerInPark();


