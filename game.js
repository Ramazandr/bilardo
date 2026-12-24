
(() => {
  const canvas = document.getElementById('pool');
  const ctx = canvas.getContext('2d');

  const W = 1200, H = 620;
  const felt = { x: 76, y: 76, w: 1048, h: 468 };
  const pocketR = 34, ballR = 14.5;
  const pockets = [
    [76,76], [600,66], [1124,76],
    [76,544], [600,554], [1124,544]
  ];

  let balls = [], drag = null, aim = null;
  let animating = false, shots = 0, gameOver = false;

  const power = document.getElementById('power');
  const powerValue = document.getElementById('powerValue');
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

  function makeBall(x,y,n,type) {
    return {x,y,vx:0,vy:0,n,type,r:ballR,active:true};
  }

  function rack() {
    balls = [makeBall(340,310,0,'cue')];

    const order = [1,9,2,10,8,3,11,4,12,5,13,6,14,7,15];
    let k = 0;
    const spacing = ballR*2+1;

    for(let row=0;row<5;row++) {
      for(let col=0;col<=row;col++) {
        const n = order[k++];
        balls.push(makeBall(
          790+row*spacing*.88,
          310+(col-row/2)*spacing,
          n,
          n===8?'eight':n<8?'solid':'stripe'
        ));
      }
    }

    shots = 0;
    gameOver = false;
    document.getElementById('result').hidden = true;
    document.getElementById('scoreText').textContent = '0 — 0';
    document.getElementById('turnLabel').textContent = 'SENİN SIRAN';
    document.getElementById('helpText').textContent =
      'Beyaz topa dokunup geriye doğru sürükle, sonra bırak.';
    draw();
  }

  function ballColor(n) {
    return [
      '#fff','#f4c542','#2585df','#df4545',
      '#7946b8','#ed7b26','#35a66c','#8c3d32',
      '#15191d','#f4c542','#2585df','#df4545',
      '#7946b8','#ed7b26','#35a66c','#8c3d32'
    ][n];
  }

  function rounded(x,y,w,h,r) {
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,r);
  }

  function drawBall(b) {
    ctx.save();
    ctx.translate(b.x,b.y);

    ctx.shadowColor = '#00140d99';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 3;

    ctx.beginPath();
    ctx.arc(0,0,b.r,0,Math.PI*2);
    ctx.fillStyle = ballColor(b.n);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    if(b.type==='stripe') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0,0,b.r-1,0,Math.PI*2);
      ctx.clip();
      ctx.fillStyle = '#fff';
      ctx.fillRect(-b.r,-6,b.r*2,12);
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(-4,-5,4,0,Math.PI*2);
    ctx.fillStyle = '#ffffffa8';
    ctx.fill();

    if(b.n!==0) {
      ctx.beginPath();
      ctx.arc(0,0,6,0,Math.PI*2);
      ctx.fillStyle = '#fff';
      ctx.fill();

      ctx.fillStyle = '#17202a';
      ctx.font = 'bold 8px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.n,0,.5);
    }

    ctx.restore();
  }

  function moving() {
    return balls.some(b =>
      b.active && Math.hypot(b.vx,b.vy)>.12
    );
  }

  function draw() {
    ctx.clearRect(0,0,W,H);

    const wood = ctx.createLinearGradient(0,0,0,H);
    wood.addColorStop(0,'#9a6034');
    wood.addColorStop(.5,'#63391f');
    wood.addColorStop(1,'#3d2417');

    ctx.fillStyle = wood;
    rounded(18,18,1164,584,34);
    ctx.fill();

    ctx.strokeStyle = '#c58b51';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.fillStyle = '#172b24';
    rounded(48,48,1104,524,25);
    ctx.fill();

    const cloth = ctx.createLinearGradient(0,76,0,544);
    cloth.addColorStop(0,'#16865b');
    cloth.addColorStop(.5,'#087349');
    cloth.addColorStop(1,'#075b3d');

    ctx.fillStyle = cloth;
    rounded(felt.x,felt.y,felt.w,felt.h,14);
    ctx.fill();

    ctx.strokeStyle = '#35a878';
    ctx.lineWidth = 3;
    rounded(felt.x+8,felt.y+8,felt.w-16,felt.h-16,9);
    ctx.stroke();

    pockets.forEach(([x,y]) => {
      ctx.beginPath();
      ctx.arc(x,y,pocketR,0,Math.PI*2);
      ctx.fillStyle = '#06100d';
      ctx.fill();
      ctx.strokeStyle = '#b17a45';
      ctx.lineWidth = 5;
      ctx.stroke();
    });

    for(let i=0;i<9;i++) {
      const x=150+i*112;
      ctx.fillStyle='#d9c29b';
      ctx.beginPath();
      ctx.arc(x,38,4,0,Math.PI*2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x,582,4,0,Math.PI*2);
      ctx.fill();
    }

    balls.filter(b=>b.active).forEach(drawBall);

    if(aim && !moving()) {
      const cue=balls[0];
      const dx=cue.x-aim.x, dy=cue.y-aim.y;
      const len=Math.hypot(dx,dy)||1;
      const ux=dx/len, uy=dy/len;
      const p=Number(power.value)/100;

      ctx.save();
      ctx.setLineDash([12,10]);
      ctx.strokeStyle='#ffffffbb';
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.moveTo(cue.x,cue.y);
      ctx.lineTo(cue.x+ux*190,cue.y+uy*190);
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle='#e8c18c';
      ctx.lineWidth=9;
      ctx.lineCap='round';
      ctx.beginPath();
      ctx.moveTo(cue.x-ux*(35+50*p),cue.y-uy*(35+50*p));
      ctx.lineTo(cue.x-ux*(150+130*p),cue.y-uy*(150+130*p));
      ctx.stroke();
    }
  }

  function step() {
    const active=balls.filter(b=>b.active);

    for(const b of active) {
      b.x+=b.vx;
      b.y+=b.vy;
      b.vx*=.988;
      b.vy*=.988;

      if(Math.hypot(b.vx,b.vy)<.12) {
        b.vx=0;
        b.vy=0;
      }

      if(b.x<felt.x+b.r || b.x>felt.x+felt.w-b.r) {
        b.x=clamp(b.x,felt.x+b.r,felt.x+felt.w-b.r);
        b.vx*=-.88;
      }

      if(b.y<felt.y+b.r || b.y>felt.y+felt.h-b.r) {
        b.y=clamp(b.y,felt.y+b.r,felt.y+felt.h-b.r);
        b.vy*=-.88;
      }

      for(const [px,py] of pockets) {
        if(Math.hypot(b.x-px,b.y-py)<pocketR-3) {
          b.active=false;
          b.vx=b.vy=0;
          break;
        }
      }
    }

    const live=balls.filter(b=>b.active);

    for(let i=0;i<live.length;i++) {
      for(let j=i+1;j<live.length;j++) {
        const a=live[i], b=live[j];
        const dx=b.x-a.x, dy=b.y-a.y;
        const d=Math.hypot(dx,dy), min=a.r+b.r;

        if(d>0 && d<min) {
          const nx=dx/d, ny=dy/d;
          const over=(min-d)/2;

          a.x-=nx*over;
          a.y-=ny*over;
          b.x+=nx*over;
          b.y+=ny*over;

          const rel=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;

          if(rel>0) {
            a.vx-=rel*nx;
            a.vy-=rel*ny;
            b.vx+=rel*nx;
            b.vy+=rel*ny;
          }
        }
      }
    }
  }

  function checkEnd() {
    if(!balls.some(b=>b.active && b.n===8)) {
      gameOver=true;
      document.getElementById('resultTitle').textContent='Oyun tamamlandı';
      document.getElementById('resultMessage').textContent=
        'Antrenman turu bitti. Vuruş sayısı: '+shots;
      document.getElementById('result').hidden=false;
    } else {
      document.getElementById('helpText').textContent=
        'Beyaz topa dokunup geriye doğru sürükle, sonra bırak.';
    }
  }

  function loop() {
    if(moving()) {
      step();
      draw();
      requestAnimationFrame(loop);
    } else {
      draw();
      animating=false;
      checkEnd();
    }
  }

  function shoot(dx,dy) {
    const cue=balls[0];
    if(!cue.active || moving() || gameOver) return;

    const len=Math.hypot(dx,dy);
    if(len<8) return;

    const force=Number(power.value)/100*19;
    cue.vx=dx/len*force;
    cue.vy=dy/len*force;
    shots++;

    document.getElementById('helpText').textContent=
      'Toplar durana kadar bekle…';

    if(!animating) {
      animating=true;
      requestAnimationFrame(loop);
    }
  }

  function pos(e) {
    const r=canvas.getBoundingClientRect();
    return {
      x:(e.clientX-r.left)/r.width*W,
      y:(e.clientY-r.top)/r.height*H
    };
  }

  canvas.addEventListener('pointerdown',e=>{
    if(moving() || gameOver) return;
    const p=pos(e), cue=balls[0];
    if(!cue.active) return;
    drag=p;
    aim=p;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove',e=>{
    if(!drag) return;
    aim=pos(e);
    draw();
  });

  canvas.addEventListener('pointerup',e=>{
    if(!drag) return;
    const p=pos(e);
    shoot(drag.x-p.x,drag.y-p.y);
    drag=null;
    aim=null;
  });

  canvas.addEventListener('pointercancel',()=>{
    drag=null;
    aim=null;
    draw();
  });

  power.addEventListener('input',()=>{
    powerValue.textContent=power.value+'%';
  });

  document.getElementById('resetBtn').addEventListener('click',rack);
  document.getElementById('againBtn').addEventListener('click',rack);

  rack();
})();
