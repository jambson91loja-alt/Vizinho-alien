const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

// Estado do Mundo Aberto
const world = {
  width: 2000,
  height: 2000,
  time: 0 // Ciclo dia/noite
};

let stars = 100;

const player = {
  x: 950,
  y: 950,
  speed: 3.5,
  inUfo: false,
  color: "#38bdf8"
};

const alien = {
  x: 1040,
  y: 940,
  vx: 0,
  vy: 0,
  wanderTimer: 60
};

const ufo = {
  x: 1120,
  y: 980,
  angle: 0
};

// Edifícios do Bairro (Estilo The Sims + GTA 2D)
const buildings = [
  { x: 650, y: 650, w: 220, h: 160, color: "#f43f5e", roof: "#be123c", label: "🏠 Tua Casa" },
  { x: 1150, y: 650, w: 220, h: 160, color: "#8b5cf6", roof: "#5b21b6", label: "🛸 Casa do Zorg" },
  { x: 650, y: 1180, w: 240, h: 160, color: "#f59e0b", roof: "#b45309", label: "🍔 Lanchonete" },
  { x: 1150, y: 1180, w: 240, h: 160, color: "#10b981", roof: "#047857", label: "🏪 Loja Espacial" }
];

// Árvores decorativas
const trees = [];
for (let i = 0; i < 45; i++) {
  trees.push({
    x: 120 + Math.random() * 1760,
    y: 120 + Math.random() * 1760,
    r: 22 + Math.random() * 12
  });
}

// Joystick Touch Mobile
const joy = { active: false, dx: 0, dy: 0 };
const joyZone = document.getElementById("joystick-zone");
const joyStick = document.getElementById("joystick-stick");

joyZone.addEventListener("touchstart", (e) => {
  e.preventDefault();
  joy.active = true;
  handleJoyMove(e.touches[0]);
});

joyZone.addEventListener("touchmove", (e) => {
  e.preventDefault();
  if (joy.active) handleJoyMove(e.touches[0]);
});

joyZone.addEventListener("touchend", () => {
  joy.active = false;
  joy.dx = 0;
  joy.dy = 0;
  joyStick.style.transform = `translate(0px, 0px)`;
});

function handleJoyMove(touch) {
  const rect = joyZone.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  let dx = touch.clientX - centerX;
  let dy = touch.clientY - centerY;
  const dist = Math.hypot(dx, dy);
  const maxDist = 36;

  if (dist > maxDist) {
    dx = (dx / dist) * maxDist;
    dy = (dy / dist) * maxDist;
  }

  joyStick.style.transform = `translate(${dx}px, ${dy}px)`;
  joy.dx = dx / maxDist;
  joy.dy = dy / maxDist;
}

// Funções de Interação e UI
function openDialog() {
  document.getElementById("dialog-box").classList.remove("hidden");
}

function closeDialog() {
  document.getElementById("dialog-box").classList.add("hidden");
}

function interactAlien(type) {
  if (type === "chat") {
    const msg = ZorgAI.phrases[Math.floor(Math.random() * ZorgAI.phrases.length)];
    ZorgAI.say(msg);
    ZorgAI.friendship = Math.min(100, ZorgAI.friendship + 4);
    ZorgAI.fun = Math.min(100, ZorgAI.fun + 6);
  } else if (type === "feed") {
    if (stars >= 10) {
      stars -= 10;
      ZorgAI.hunger = Math.min(100, ZorgAI.hunger + 30);
      ZorgAI.friendship = Math.min(100, ZorgAI.friendship + 5);
      ZorgAI.say("Nham! Pizza terrestre é energia pura! 🍕✨");
    } else {
      ZorgAI.say("Precisas de 10⭐! Faz uma missão rápida no botão verde.");
    }
  } else if (type === "play") {
    ZorgAI.fun = Math.min(100, ZorgAI.fun + 25);
    ZorgAI.energy = Math.max(0, ZorgAI.energy - 8);
    ZorgAI.friendship = Math.min(100, ZorgAI.friendship + 6);
    ZorgAI.say("Weeee! Adoro jogos da Terra! 🕹️👽");
  } else if (type === "follow") {
    ZorgAI.following = !ZorgAI.following;
    ZorgAI.say(ZorgAI.following ? "Modo passeio ativado! Vou contigo! 🛸" : "Vou explorar o bairro por aqui!");
  }
  updateHUD();
}

function sendCustomChat() {
  const input = document.getElementById("chat-input");
  if (!input.value.trim()) return;
  const reply = ZorgAI.respondTo(input.value);
  ZorgAI.say(reply);
  input.value = "";
  updateHUD();
}

function toggleVehicle() {
  const dist = Math.hypot(player.x - ufo.x, player.y - ufo.y);
  if (!player.inUfo && dist < 90) {
    player.inUfo = true;
    ZorgAI.say("Modo turbo ativado! Pilota com cuidado! 🛸💨");
  } else if (player.inUfo) {
    player.inUfo = false;
    ufo.x = player.x + 40;
    ufo.y = player.y;
    ZorgAI.say("Estacionado com sucesso!");
  } else {
    ZorgAI.say("Chega mais perto do disco voador para entrar!");
  }
}

function doQuickJob() {
  const reward = 15 + Math.floor(Math.random() * 15);
  stars += reward;
  ZorgAI.say(`Missão espacial concluída! Ganhaste +${reward}⭐!`);
  updateHUD();
}

function updateHUD() {
  document.getElementById("bar-friend").style.width = ZorgAI.friendship + "%";
  document.getElementById("bar-hunger").style.width = ZorgAI.hunger + "%";
  document.getElementById("bar-energy").style.width = ZorgAI.energy + "%";
  document.getElementById("bar-fun").style.width = ZorgAI.fun + "%";
  document.getElementById("stars-count").innerText = stars;
}

// Loop Principal (60fps)
function update() {
  world.time += 0.0005;

  const currentSpeed = player.inUfo ? 7.2 : player.speed;
  player.x = Math.max(40, Math.min(world.width - 40, player.x + joy.dx * currentSpeed));
  player.y = Math.max(40, Math.min(world.height - 40, player.y + joy.dy * currentSpeed));

  if (player.inUfo) {
    ufo.x = player.x;
    ufo.y = player.y;
  }
  ufo.angle += 0.05;

  ZorgAI.update(alien, player, world);
  if (Math.random() < 0.05) updateHUD();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Câmara centrada no jogador
  const camX = player.x - canvas.width / 2;
  const camY = player.y - canvas.height / 2;

  ctx.save();
  ctx.translate(-camX, -camY);

  // Relva vibrante
  ctx.fillStyle = "#4ade80";
  ctx.fillRect(0, 0, world.width, world.height);

  // Estradas estilo GTA 2D
  ctx.fillStyle = "#334155";
  ctx.fillRect(900, 0, 200, world.height);
  ctx.fillRect(0, 900, world.width, 200);

  // Linhas das estradas
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 4;
  ctx.setLineDash([25, 25]);
  ctx.beginPath();
  ctx.moveTo(1000, 0);
  ctx.lineTo(1000, world.height);
  ctx.moveTo(0, 1000);
  ctx.lineTo(world.width, 1000);
  ctx.stroke();
  ctx.setLineDash([]);

  // Praça Central
  ctx.fillStyle = "#cbd5e1";
  ctx.beginPath();
  ctx.arc(1000, 1000, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.arc(1000, 1000, 45, 0, Math.PI * 2);
  ctx.fill();

  // Edifícios
  buildings.forEach((b) => {
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.fillRect(b.x + 10, b.y + 10, b.w, b.h);
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = b.roof;
    ctx.fillRect(b.x + 15, b.y + 15, b.w - 30, b.h - 30);

    ctx.fillStyle = "#fff";
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 5);
  });

  // Árvores
  trees.forEach((t) => {
    if (t.x > 850 && t.x < 1150) return;
    if (t.y > 850 && t.y < 1150) return;
    ctx.fillStyle = "#15803d";
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Disco Voador (Nave)
  ctx.save();
  ctx.translate(ufo.x, ufo.y);
  ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
  ctx.beginPath();
  ctx.arc(0, 0, 44 + Math.sin(ufo.angle) * 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#94a3b8";
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Vizinho Alienígena (Zorg)
  ctx.save();
  ctx.translate(alien.x, alien.y);
  // Antenas animadas
  const wobble = Math.sin(Date.now() / 150) * 4;
  ctx.strokeStyle = "#a3e635";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-8, -15);
  ctx.lineTo(-14 + wobble, -28);
  ctx.moveTo(8, -15);
  ctx.lineTo(14 + wobble, -28);
  ctx.stroke();

  // Corpo verde neon
  ctx.fillStyle = "#84cc16";
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Olhos grandes
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.ellipse(-7, -3, 4, 7, -0.2, 0, Math.PI * 2);
  ctx.ellipse(7, -3, 4, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Balão de fala flutuante
  if (ZorgAI.bubbleTimer > 0) {
    ctx.font = "bold 13px sans-serif";
    const textWidth = ctx.measureText(ZorgAI.speechBubble).width;
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    ctx.fillRect(-textWidth / 2 - 10, -58, textWidth + 20, 26);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.fillText(ZorgAI.speechBubble, 0, -40);
  }
  ctx.restore();

  // Jogador (se não estiver dentro da nave)
  if (!player.inUfo) {
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.arc(player.x, player.y, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  ctx.restore();

  // Filtro suave de anoitecer
  const nightAlpha = Math.max(0, Math.sin(world.time) * 0.45);
  if (nightAlpha > 0) {
    ctx.fillStyle = `rgba(15, 23, 42, ${nightAlpha})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();
