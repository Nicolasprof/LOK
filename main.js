// main.js

// Jogo que transforma PDFs em bonecos andando na rua.
// Desenvolvido para demonstração de recursos de Canvas 2D.

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const fileInput = document.getElementById('fileInput');
const countEl = document.getElementById('count');

// Ajusta o tamanho do canvas para preencher a janela
function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// Classe representando um boneco (personagem)
class Character {
  constructor(id, name, gender) {
    this.id = id;
    this.name = name;
    this.gender = gender; // 'M' ou 'F'
    this.x = Math.random() * (canvas.width - 100) + 50;
    this.y = canvas.height * 0.75; // altura da rua
    this.direction = Math.random() < 0.5 ? -1 : 1;
    this.speed = 1 + Math.random() * 0.5;
    this.width = 40;
    this.height = 80;
    // Cores aleatórias para roupas
    this.shirtColor = randomColor();
    this.pantsColor = randomColor();
  }

  update() {
    // Movimento horizontal e troca de direção ao chegar nas bordas
    this.x += this.speed * this.direction;
    if (this.x < 20 || this.x > canvas.width - 60) {
      this.direction *= -1;
    }
  }

  draw(ctx) {
    ctx.save();
    // Desenhar corpo simples: cabeça (círculo), corpo (retângulo), braços e pernas
    // Cabeça
    const headRadius = 12;
    const headX = this.x;
    const headY = this.y - this.height + 10;
    ctx.fillStyle = '#f5d7b3';
    ctx.beginPath();
    ctx.arc(headX, headY, headRadius, 0, Math.PI * 2);
    ctx.fill();
    // Olhos
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(headX - 4, headY - 2, 1.5, 0, Math.PI * 2);
    ctx.arc(headX + 4, headY - 2, 1.5, 0, Math.PI * 2);
    ctx.fill();
    // Boca
    ctx.beginPath();
    ctx.arc(headX, headY + 4, 4, 0, Math.PI);
    ctx.stroke();
    // Cabelo diferente por gênero
    ctx.fillStyle = this.gender === 'F' ? '#7b3f00' : '#4b3f2f';
    if (this.gender === 'F') {
      // cabelo feminino como semicírculo maior
      ctx.beginPath();
      ctx.arc(headX, headY - 6, headRadius + 4, Math.PI, 0);
      ctx.fill();
    } else {
      // cabelo masculino mais curto
      ctx.beginPath();
      ctx.arc(headX, headY - 8, headRadius + 2, Math.PI, 0);
      ctx.fill();
    }
    // Pescoço
    ctx.fillStyle = '#f5d7b3';
    ctx.fillRect(this.x - 3, this.y - this.height + 22, 6, 6);
    // Camiseta
    ctx.fillStyle = this.shirtColor;
    ctx.fillRect(this.x - 10, this.y - this.height + 28, 20, 20);
    // Braços
    ctx.fillStyle = '#f5d7b3';
    ctx.fillRect(this.x - 12, this.y - this.height + 28, 4, 24);
    ctx.fillRect(this.x + 8, this.y - this.height + 28, 4, 24);
    // Calças
    ctx.fillStyle = this.pantsColor;
    ctx.fillRect(this.x - 10, this.y - this.height + 48, 8, 28);
    ctx.fillRect(this.x + 2, this.y - this.height + 48, 8, 28);
    // Sapatos
    ctx.fillStyle = '#333';
    ctx.fillRect(this.x - 10, this.y - this.height + 76, 8, 4);
    ctx.fillRect(this.x + 2, this.y - this.height + 76, 8, 4);
    // Nome acima da cabeça
    ctx.font = '12px Arial';
    ctx.fillStyle = '#000';
    ctx.textAlign = 'center';
    wrapText(ctx, this.name, this.x, headY - headRadius - 8, 80, 12);
    ctx.restore();
  }
}

// Classe representando um anjo no céu
class Angel {
  constructor(name) {
    this.name = name;
    this.x = Math.random() * (canvas.width - 100) + 50;
    this.y = canvas.height * 0.15 + Math.random() * 40;
    this.direction = Math.random() < 0.5 ? -1 : 1;
    this.speed = 0.5 + Math.random() * 0.3;
    this.width = 40;
    this.height = 60;
  }
  update() {
    this.x += this.speed * this.direction;
    if (this.x < 20 || this.x > canvas.width - 20) {
      this.direction *= -1;
    }
  }
  draw(ctx) {
    ctx.save();
    // Corpo do anjo: túnica
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(this.x - 10, this.y, 20, 30);
    // Cabeça
    ctx.fillStyle = '#f5d7b3';
    ctx.beginPath();
    ctx.arc(this.x, this.y - 10, 8, 0, Math.PI * 2);
    ctx.fill();
    // Asa esquerda
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.ellipse(this.x - 18, this.y + 10, 12, 20, Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
    // Asa direita
    ctx.beginPath();
    ctx.ellipse(this.x + 18, this.y + 10, 12, 20, -Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
    // Halo
    ctx.strokeStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(this.x, this.y - 18, 10, 0, Math.PI * 2);
    ctx.stroke();
    // Nome
    ctx.font = '12px Arial';
    ctx.fillStyle = '#000';
    ctx.textAlign = 'center';
    wrapText(ctx, this.name, this.x, this.y - 30, 80, 12);
    ctx.restore();
  }
}

// Classe representando uma explosão
class Explosion {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.life = 20; // duração em frames
    // Fragmentos de ossos: cada fragmento tem posição e velocidade aleatória
    this.fragments = [];
    for (let i = 0; i < 8; i++) {
      this.fragments.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        size: 3 + Math.random() * 3
      });
    }
  }
  update() {
    this.life--;
    this.fragments.forEach(f => {
      f.x += f.vx;
      f.y += f.vy;
      f.vy += 0.05; // gravidade suave
    });
  }
  draw(ctx) {
    // círculo central da explosão
    ctx.save();
    ctx.fillStyle = 'rgba(255, 150, 0, 0.8)';
    ctx.beginPath();
    ctx.arc(this.x, this.y - 20, 20 - this.life * 0.5, 0, Math.PI * 2);
    ctx.fill();
    // fragmentos
    ctx.fillStyle = '#ffffff';
    this.fragments.forEach(f => {
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.size, f.size * 0.3, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }
}

// Utilitários
function randomColor() {
  const r = Math.floor(100 + Math.random() * 155);
  const g = Math.floor(100 + Math.random() * 155);
  const b = Math.floor(100 + Math.random() * 155);
  return `rgb(${r},${g},${b})`;
}

// Desenha texto quebrando linhas se necessário
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(/\s+/);
  let line = '';
  let offsetY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && i > 0) {
      ctx.fillText(line, x, offsetY);
      line = words[i] + ' ';
      offsetY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, offsetY);
}

// Carrega bonecos salvos do localStorage
function loadCharacters() {
  const stored = localStorage.getItem('pdfCharacters');
  if (stored) {
    try {
      const list = JSON.parse(stored);
      characters = list.map(item => {
        const c = new Character(item.id, item.name, item.gender);
        c.x = item.x;
        c.y = item.y;
        c.direction = item.direction;
        c.speed = item.speed;
        c.shirtColor = item.shirtColor;
        c.pantsColor = item.pantsColor;
        return c;
      });
    } catch (e) {
      console.error(e);
    }
  }
}

// Salva bonecos no localStorage
function saveCharacters() {
  const list = characters.map(c => ({
    id: c.id,
    name: c.name,
    gender: c.gender,
    x: c.x,
    y: c.y,
    direction: c.direction,
    speed: c.speed,
    shirtColor: c.shirtColor,
    pantsColor: c.pantsColor
  }));
  localStorage.setItem('pdfCharacters', JSON.stringify(list));
}

let characters = [];
let angels = [];
let explosions = [];

// Inicializa com personagens salvos
loadCharacters();
updateCount();

// Manipula upload de arquivos
fileInput.addEventListener('change', (e) => {
  const files = Array.from(e.target.files);
  files.forEach(file => {
    const id = Date.now() + '_' + Math.random().toString(36).substr(2, 6);
    // Define gênero com base no nome do arquivo (por exemplo, "_M" ou "_F") ou aleatório
    let gender = 'M';
    if (/_(f|F)/.test(file.name) || /(mulher|female)/i.test(file.name)) {
      gender = 'F';
    } else if (/_(m|M)/.test(file.name) || /(homem|male)/i.test(file.name)) {
      gender = 'M';
    } else {
      // 50% chance
      gender = Math.random() < 0.5 ? 'M' : 'F';
    }
    const char = new Character(id, file.name, gender);
    characters.push(char);
  });
  saveCharacters();
  updateCount();
});

// Atualiza o texto de contagem
function updateCount() {
  countEl.textContent = characters.length;
}

// Detecta clique para atirar
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  // Verifica se clicou em algum boneco
  for (let i = 0; i < characters.length; i++) {
    const c = characters[i];
    const cx = c.x;
    const cy = c.y;
    // Bounding box simples
    if (mx > cx - 15 && mx < cx + 15 && my > cy - c.height && my < cy) {
      // Remove boneco e cria explosão e anjo
      characters.splice(i, 1);
      explosions.push(new Explosion(c.x, c.y));
      angels.push(new Angel(c.name));
      saveCharacters();
      updateCount();
      return;
    }
  }
  // Verifica anjos
  for (let i = 0; i < angels.length; i++) {
    const a = angels[i];
    if (mx > a.x - 15 && mx < a.x + 15 && my > a.y - 20 && my < a.y + 30) {
      // Remove anjo e cria explosão
      angels.splice(i, 1);
      explosions.push(new Explosion(a.x, a.y));
      return;
    }
  }
});

// Função para desenhar cenário: céu, prédios, rua, carros
const carImages = [];
let carTimer = 0;
const cars = [];
function drawScene(ctx) {
  // Céu já azul pela cor de fundo
  // Desenhar prédios simples como retângulos de cores variadas
  const buildingCount = Math.ceil(canvas.width / 80);
  for (let i = 0; i < buildingCount; i++) {
    const x = i * 80;
    const h = 150 + Math.random() * 150;
    ctx.fillStyle = `rgb(${100 + Math.random() * 100},${100 + Math.random() * 100},${100 + Math.random() * 100})`;
    ctx.fillRect(x, canvas.height - h - 150, 70, h);
    // janelas
    ctx.fillStyle = '#f7f7ae';
    for (let y = canvas.height - h - 140; y < canvas.height - 150; y += 20) {
      for (let wx = x + 10; wx < x + 60; wx += 20) {
        ctx.fillRect(wx, y, 8, 10);
      }
    }
  }
  // Rua
  const roadY = canvas.height - 100;
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(0, roadY, canvas.width, 100);
  // Faixas da rua
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  const dashLength = 20;
  for (let x = 0; x < canvas.width; x += dashLength * 2) {
    ctx.beginPath();
    ctx.moveTo(x, roadY + 50);
    ctx.lineTo(x + dashLength, roadY + 50);
    ctx.stroke();
  }
  // Carros: geram periodicamente
  if (carTimer-- <= 0) {
    cars.push({ x: canvas.width + 50, y: roadY + 60, speed: 2 + Math.random() * 2, color: randomColor() });
    carTimer = 100 + Math.random() * 100;
  }
  // Atualiza e desenha carros
  for (let i = cars.length - 1; i >= 0; i--) {
    const car = cars[i];
    car.x -= car.speed;
    if (car.x < -60) {
      cars.splice(i, 1);
    } else {
      ctx.fillStyle = car.color;
      ctx.fillRect(car.x, car.y, 40, 20);
      // rodas
      ctx.fillStyle = '#222';
      ctx.beginPath();
      ctx.arc(car.x + 8, car.y + 20, 4, 0, Math.PI * 2);
      ctx.arc(car.x + 32, car.y + 20, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Loop de animação
function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawScene(ctx);
  // Atualiza e desenha bonecos
  characters.forEach(c => {
    c.update();
    c.draw(ctx);
  });
  // Atualiza e desenha anjos
  angels.forEach(a => {
    a.update();
    a.draw(ctx);
  });
  // Atualiza e desenha explosões
  for (let i = explosions.length - 1; i >= 0; i--) {
    const ex = explosions[i];
    ex.update();
    ex.draw(ctx);
    if (ex.life <= 0) {
      explosions.splice(i, 1);
    }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);