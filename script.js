let u = JSON.parse(localStorage.getItem('bilardo_user') || 'null');
let oduller = [50, 50, 50, 50, 100, 100, 100];

function save() {
  localStorage.setItem('bilardo_user', JSON.stringify(u));
  guncelle();
}

function show(n) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('p' + n).classList.add('active');
}

function login() {
  let ad = document.getElementById('user').value.trim();
  if (!ad) return alert('Ad yaz');
  if (!u || u.ad !== ad) {
    u = { ad: ad, coin: 1000, win: 0, played: 0, gun: 0, son: 0 };
  }
  save();
  show(2);
}

function guncelle() {
  if (!u) return;
  document.getElementById('topCoin').innerText = u.coin + ' Coin';
  document.getElementById('hello').innerText = 'Hosgeldin ' + u.ad;
  document.getElementById('coin2').innerText = u.coin;
  let g = u.gun % 7;
  document.getElementById('gunNo').innerText = g + 1;
  document.getElementById('gunOdul').innerText = oduller[g];
  let kalan = 24 * 3600 * 1000 - (Date.now() - u.son);
  document.getElementById('kalan').innerText = (u.son == 0 || kalan <= 0) ? 'Alabilirsin!' : 'Kalan: ' + Math.floor(kalan / 3600000) + ' saat';
}

function addCoin(m) {
  u.coin += m;
  save();
  alert(m + ' Coin eklendi');
}

function cek() {
  let m = +document.getElementById('cekMiktar').value;
  if (!m || m > u.coin) return alert('Yetersiz coin');
  u.coin -= m;
  save();
  document.getElementById('cekSon').innerText = 'Talep alindi: ' + m + ' Coin';
}

function alOdul() {
  if (u.son != 0 && Date.now() - u.son < 24 * 3600 * 1000) return alert('24 saat dolmadi!');
  let g = u.gun % 7;
  u.coin += oduller[g];
  u.gun++;
  u.son = Date.now();
  save();
  alert(oduller[g] + ' Coin aldin!');
}

let tekli = [50, 100, 250, 500, 1000, 2500, 5000, 10000];
document.getElementById('tekli').innerHTML = tekli.map(t => `<div class="room" onclick="odaGir(${t})">${t} Coin<br><small>Kazanan ${t * 1.8}</small></div>`).join('');

let turn = [50, 100, 250, 500, 1000];
document.getElementById('turnuva').innerHTML = turn.map(t => `<div class="room" onclick="turnGir(${t})">${t} Coin<br><small>Sampiyon ${t * 8 * 0.9}</small></div>`).join('');

function odaGir(t) {
  if (u.coin < t) return alert('Coin yetersiz');
  u.coin -= t;
  u.played++;
  save();
  show(5);
  playGame();
}

function turnGir(t) {
  if (u.coin < t) return alert('Coin yetersiz');
  u.coin -= t;
  save();
  document.getElementById('bracket').innerHTML = `<b>${t} Coin Turnuva</b><br>Ceyrek: Sen vs Rakip<br>Yari: Kazananlar<br>Final: Sampiyon ${t * 8 * 0.9} alir`;
  show(6);
}

function logout() {
  localStorage.removeItem('bilardo_user');
  location.reload();
}

let c = document.getElementById('masa');
let ctx = c.getContext('2d');
let balls = [];
function playGame() {
  balls = [{ x: 60, y: 100, r: 10, c: '#fff', vx: 0, vy: 0 }];
  for (let i = 0; i < 6; i++) {
    balls.push({ x: 220 + Math.random() * 80, y: 50 + Math.random() * 100, r: 9, c: ['red','yellow','blue','black','orange','purple'][i], vx: 0, vy: 0 });
  }
}
function draw() {
  ctx.clearRect(0, 0, 360, 200);
  balls.forEach(b => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = b.c;
    ctx.fill();
  });
  requestAnimationFrame(() => {
    balls.forEach(b => {
      b.x += b.vx; b.y += b.vy; b.vx *= 0.98; b.vy *= 0.98;
      if (b.x < 10 || b.x > 350) b.vx *= -1;
      if (b.y < 10 || b.y > 190) b.vy *= -1;
    });
    draw();
  });
}
let sx = 0, sy = 0;
c.addEventListener('touchstart', e => {
  let r = c.getBoundingClientRect();
  sx = e.touches[0].clientX - r.left;
  sy = e.touches[0].clientY - r.top;
});
c.addEventListener('touchend', e => {
  let r = c.getBoundingClientRect();
  let ex = e.changedTouches[0].clientX - r.left;
  let ey = e.changedTouches[0].clientY - r.top;
  balls[0].vx = (sx - ex) / 8;
  balls[0].vy = (sy - ey) / 8;
});
if (u) guncelle();
playGame();
draw();
