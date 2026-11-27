// Cérebro e personalidade do Vizinho Alienígena (Zorg)
const ZorgAI = {
  name: "Zorg",
  hunger: 80,
  energy: 90,
  fun: 75,
  friendship: 50,
  following: false,
  state: "wandering", // wandering, following, dancing, sleeping
  speechBubble: "Olá, vizinho! 🛸",
  bubbleTimer: 180,

  phrases: [
    "Na minha galáxia, torradeiras são consideradas líderes supremos.",
    "Por que os humanos levam cães para passear e recolhem os presentes deles?",
    "Trouxe um pouco de poeira estelar para plantar no teu quintal!",
    "Adoro a gravidade da Terra, mas às vezes dá vontade de flutuar.",
    "Cuidado com os gatos... eles reportam tudo para Andrómeda!",
    "Que tal darmos uma volta no meu disco voador hoje?"
  ],

  update(alien, player, world) {
    // Decaimento suave das necessidades (estilo The Sims)
    this.hunger = Math.max(0, this.hunger - 0.008);
    this.energy = Math.max(0, this.energy - 0.005);
    this.fun = Math.max(0, this.fun - 0.007);

    if (this.bubbleTimer > 0) this.bubbleTimer--;

    // Comportamento autónomo
    if (this.following) {
      this.state = "following";
      const dx = player.x - alien.x;
      const dy = player.y - alien.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 65) {
        alien.x += (dx / dist) * 2.6;
        alien.y += (dy / dist) * 2.6;
      }
    } else if (this.energy < 20) {
      // Vai descansar perto da nave
      this.state = "sleeping";
      this.energy = Math.min(100, this.energy + 0.05);
      this.say("Zzz... recarregando antenas 💤", 60);
    } else {
      // Passeia aleatoriamente pelo bairro
      this.state = "wandering";
      alien.wanderTimer--;
      if (alien.wanderTimer <= 0) {
        const angle = Math.random() * Math.PI * 2;
        alien.vx = Math.cos(angle) * 1.2;
        alien.vy = Math.sin(angle) * 1.2;
        alien.wanderTimer = 90 + Math.random() * 120;
      }
      alien.x = Math.max(80, Math.min(world.width - 80, alien.x + alien.vx));
      alien.y = Math.max(80, Math.min(world.height - 80, alien.y + alien.vy));
    }
  },

  say(text, duration = 200) {
    this.speechBubble = text;
    this.bubbleTimer = duration;
    const dialogText = document.getElementById("dialog-text");
    if (dialogText) dialogText.innerText = text;
  },

  respondTo(input) {
    const q = input.toLowerCase();
    this.friendship = Math.min(100, this.friendship + 3);
    this.fun = Math.min(100, this.fun + 5);

    if (q.includes("fome") || q.includes("comer") || q.includes("pizza")) {
      return "Adoro pizza terrestre! O queijo derretido lembra lava de Marte.";
    }
    if (q.includes("nave") || q.includes("voar") || q.includes("carro")) {
      return "A minha nave está estacionada aqui perto. Toca no botão laranja para pilotar!";
    }
    if (q.includes("amigo") || q.includes("gosto")) {
      return "És o meu humano favorito em todo o Sistema Solar! 💚";
    }
    return this.phrases[Math.floor(Math.random() * this.phrases.length)];
  }
};
