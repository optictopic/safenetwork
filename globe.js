(() => {
  'use strict';

  const canvas = document.getElementById('globe');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const tau = 2 * Math.PI;
  const rad = Math.PI / 180;
  const {sin, cos, sqrt, round, max, min} = Math;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let seed = 7251;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Hand-drawn coastlines in longitude and latitude. The mask is sampled
  // just once to place a roughly equal number of dots per unit of area.
  function coastlines() {
    const mask = document.createElement('canvas');
    mask.width = 1080;
    mask.height = 540;
    const brush = mask.getContext('2d');
    brush.setTransform(3, 0, 0, -3, 540, 270);
    function land(...coords) {
      brush.beginPath();
      for (let i = 0; i < coords.length; i += 2) brush.lineTo(coords[i], coords[i+1]);
      brush.fill();
    }

    // Africa, Madagascar, the Cape Verde and Canary islands
    land(-17,15,-16,20,-17,21,-13,27,-10,29,-9,33,-6,36,-2,35,6,37,11,37,
      10,34,12,33,15,33,19,30,20,32,23,33,25,31,29,31,31,32,33,31,34,28,
      36,24,38,19,40,15,43,12,44,10,51,12,50,8,47,4,43,0,40,-3,39,-7,
      41,-11,40,-15,36,-18,35,-21,36,-24,33,-26,32,-29,27,-33,20,-35,
      18,-34,16,-29,14,-24,12,-18,13,-13,12,-8,13,-6,12,-4,9,-1,10,4,
      8,5,6,4,5,6,1,6,-4,5,-8,4,-12,7,-14,11,-17,13);
    land(43,-22,44,-17,48,-14,49,-12,50,-16,47,-24,45,-26,43,-25);
    land(-17,29,-13,29,-14,28,-17,28);
    land(-25,17,-23,16,-24,15);

    // Continental Europe and Asia
    land(-9,37,-9,43,-2,44,-1,46,-5,48,-2,49,-2,50,2,51,4,52,6,54,8,54,
      8,57,10,58,10,55,13,54,18,55,20,55,24,57,23,59,28,60,22,60,21,62,
      25,66,22,65,18,62,19,59,16,57,14,55,12,56,11,60,8,58,5,58,5,62,
      8,64,13,66,16,69,23,71,29,71,32,69,39,68,41,66,38,66,33,67,34,65,
      39,64,42,67,47,67,51,69,58,69,61,70,67,69,66,73,69,73,72,68,73,73,
      77,72,81,73,88,74,94,76,104,77,112,74,114,72,124,73,129,72,139,72,
      144,71,151,72,159,69,166,70,173,70,180,68,180,64,176,65,179,62,172,
      61,164,59,163,56,161,55,157,51,155,51,157,57,160,61,155,59,150,59,
      148,60,143,59,137,54,141,53,140,49,137,45,131,42,129,40,130,36,127,
      35,126,37,125,40,121,40,122,37,119,36,122,31,121,28,118,24,113,22,
      109,22,107,21,106,19,109,15,109,11,105,9,104,11,101,13,100,10,103,4,
      104,1,102,2,99,8,98,13,97,16,95,16,92,21,90,22,87,21,85,19,81,16,
      80,11,78,8,76,8,74,14,72,18,72,21,70,20,68,23,66,25,61,25,57,26,
      54,27,51,28,48,30,50,26,53,24,56,26,57,24,60,23,57,19,53,16,47,14,
      43,13,42,17,39,21,35,28,34,28,34,31,36,35,36,36,31,36,28,36,26,38,
      27,40,32,42,37,41,41,42,39,44,35,45,33,44,30,46,28,45,28,42,26,41,
      24,40,23,38,24,37,22,36,20,39,18,42,14,45,12,45,13,43,18,40,16,40,
      16,38,15,38,15,40,12,42,9,44,7,44,4,43,3,42,0,39,-1,38,-5,36);
    land(-180,68,-171,66,-169,65,-175,64,-180,64);
    land(-6,50,-4,52,-5,53,-3,55,-6,56,-6,58,-3,59,-1,57,-3,56,0,54,
      0,53,2,53,1,51,-2,51);
    land(-10,51,-10,54,-8,55,-6,55,-6,53,-7,52);
    land(-24,66,-22,66,-20,66,-17,67,-13,65,-14,64,-19,63,-23,64);
    land(8,42,9,43,10,41,10,39,8,39);
    land(12,38,15,38,15,37);
    land(48,72,52,75,60,77,67,76,58,75,55,72,55,70,52,70);
    land(12,78,10,80,20,80,24,79,20,78,17,76);
    land(94,79,98,81,107,80,105,78,99,78);
    land(137,76,143,76,149,75,144,74,138,74);
    land(142,54,144,53,143,47,142,46);
    land(130,34,133,35,137,36,140,40,142,41,142,38,140,35,134,34,131,31);
    land(140,42,142,45,146,43,144,42,142,43);
    land(120,22,120,24,122,25,122,23);
    land(79,9,81,9,82,7,80,6);
    land(119,18,122,19,123,16,122,14,124,13,121,13);
    land(118,8,118,10,121,12);
    land(121,11,125,13,126,10,123,9);
    land(122,7,126,10,127,7,125,5);

    // Australia and the island chains of the Pacific
    land(113,-22,115,-21,120,-19,122,-18,123,-15,127,-14,129,-15,131,-12,
      136,-12,137,-15,140,-17,142,-11,143,-10,146,-17,149,-20,153,-25,
      153,-29,151,-33,149,-37,146,-39,141,-38,138,-35,136,-34,137,-32,
      134,-33,132,-31,126,-32,123,-34,116,-35,115,-31,113,-26);
    land(145,-41,148,-41,148,-43,146,-44);
    land(166,-46,170,-43,173,-40,174,-42,169,-47);
    land(173,-35,176,-37,179,-38,175,-41,174,-39);
    land(95,6,99,5,104,0,106,-6,103,-5,99,-1);
    land(106,-6,112,-7,115,-8,114,-9,108,-8);
    land(109,2,114,4,117,7,119,4,117,0,116,-4,111,-3,109,-1);
    land(119,0,122,1,125,1,122,-1,124,-5,122,-4,121,-3,120,-6);
    land(131,-1,135,-1,136,-3,140,-2,145,-4,151,-10,147,-10,144,-7,
      141,-9,137,-6,134,-4,131,-3);
    land(123,-9,128,-8,125,-10);
    land(-160,22,-155,20,-155,18,-158,21);

    // North America and Greenland
    land(-168,66,-163,69,-156,71,-151,71,-143,70,-140,69,-133,70,-127,
      70,-124,69,-119,69,-115,68,-109,68,-106,69,-100,68,-97,69,-94,70,
      -94,73,-91,74,-88,71,-89,68,-87,67,-84,69,-82,68,-85,64,-92,62,
      -94,59,-90,57,-85,55,-82,55,-80,51,-79,52,-79,56,-76,58,-78,62,
      -74,62,-70,61,-68,59,-65,60,-61,56,-58,54,-56,52,-61,50,-65,50,
      -69,48,-65,48,-64,46,-59,46,-64,44,-66,44,-67,45,-70,43,-70,42,
      -74,40,-76,37,-75,35,-79,33,-81,31,-80,27,-81,25,-83,27,-83,29,
      -85,30,-88,30,-90,29,-94,30,-97,28,-98,25,-97,22,-95,19,-91,19,
      -90,21,-87,22,-87,18,-89,16,-86,16,-84,16,-83,14,-84,11,-82,9,
      -80,9,-78,10,-77,8,-78,7,-80,8,-83,8,-85,10,-88,13,-91,14,
      -94,16,-97,16,-101,17,-105,20,-106,23,-109,26,-112,29,-114,32,
      -114,29,-111,26,-110,23,-112,24,-115,28,-117,32,-120,35,-124,40,
      -124,47,-122,49,-126,51,-130,54,-134,58,-139,60,-146,61,-151,59,
      -157,56,-164,54,-160,57,-158,59,-164,60,-166,63,-161,64,-168,65);
    land(-125,48,-128,50,-128,51,-123,49);
    land(-59,48,-57,51,-55,50,-53,47,-56,47);
    land(-91,73,-86,74,-82,73,-77,73,-73,71,-67,70,-62,67,-66,65,
      -65,62,-71,64,-75,64,-74,67,-80,70,-85,70);
    land(-125,73,-120,75,-115,73,-118,71,-123,71);
    land(-118,71,-115,73,-109,73,-106,71,-102,70,-108,69,-114,69);
    land(-115,76,-111,78,-103,77,-101,75,-109,75);
    land(-100,78,-97,80,-92,79,-93,76,-96,75);
    land(-91,81,-81,83,-69,83,-61,81,-71,79,-75,77,-83,76,-88,78);
    land(-74,78,-66,81,-50,83,-32,84,-15,82,-11,81,-20,77,-18,73,-22,71,
      -24,69,-32,68,-37,65,-43,60,-47,60,-52,64,-54,68,-51,70,-56,72,
      -58,75,-66,76);
    land(-85,22,-81,23,-77,22,-74,20,-78,20,-81,22);
    land(-74,20,-70,20,-68,18,-72,18);
    land(-67,18,-65,18,-66,19);
    land(-78,18,-76,19,-76,18);

    // South America and Antarctica
    land(-80,8,-77,9,-75,11,-72,12,-70,11,-66,10,-62,11,-60,9,-57,7,
      -51,4,-50,1,-48,0,-43,-2,-38,-4,-35,-5,-35,-9,-39,-13,-39,-17,
      -41,-21,-43,-23,-47,-24,-49,-26,-50,-29,-53,-32,-55,-35,-57,-35,
      -58,-36,-57,-38,-62,-41,-65,-41,-64,-44,-67,-46,-66,-49,-69,-52,
      -65,-55,-69,-56,-74,-54,-76,-50,-74,-46,-75,-43,-73,-39,-71,-31,
      -70,-25,-70,-19,-75,-16,-78,-11,-81,-5,-80,-3,-81,-1,-79,2,-77,4);
    land(-180,-79,-149,-76,-130,-74,-100,-73,-80,-72,-63,-63,-57,-63,
      -64,-69,-65,-74,-35,-77,-17,-72,0,-70,24,-70,43,-67,60,-67,74,-71,
      92,-67,125,-66,151,-69,165,-72,172,-78,180,-79,180,-90,-180,-90);
    brush.globalCompositeOperation = 'destination-out';
    land(47,47,51,47,53,43,52,39,54,37,50,37,49,41,47,44);
    land(-93,47,-90,49,-86,49,-84,47,-88,47);
    land(-88,45,-85,46,-86,42,-87,42);
    land(-84,46,-81,46,-81,44,-83,43);
    land(-83,42,-78,43,-80,42);
    return brush.getImageData(0, 0, mask.width, mask.height).data;
  }

  const radius = 207;
  const roll = 10 * rad;
  const cosRoll = cos(roll), sinRoll = sin(roll);
  const palette = [
    '#52857255','#76b69659','#91bda575', // sea
    '#528d78','#67a388','#82b99b','#a0ccab','#bcd9b0','#d9e2b9','#eeeac7','#fff4d1',
    '#b7914b','#deb761','#ffdc85','#ffe8a6' // gold
  ];
  const batches = palette.map(() => []);
  const dots = [];
  const flecks = [];
  const routes = [];

  function vector(lon, lat) {
    const r = cos(lat * rad);
    return [r * sin(lon * rad), sin(lat * rad), r * cos(lon * rad)];
  }

  function scatter() {
    const coast = coastlines();
    for (let row = 0; row < 147; row++) {
      const latitude = (row + 0.5) * 180 / 147 - 90;
      const count = round(294 * cos(rad * latitude));
      const shifted = row % 2 / 2;
      for (let i = 0; i < count; i++) {
        const lon = (i + shifted + (random() - 0.5) * 0.22) * 360 / count - 180;
        const lat = latitude + (random() - 0.5) * 0.3;
        const cell = 1080 * Math.floor((90 - lat) * 3) + Math.floor((180 + lon) * 3);
        const land = coast[cell * 4 + 3] > 100;
        if (!land && random() < 0.56) continue;
        const [x, y, z] = vector(lon, lat);
        const size = land ? 1.05 + random() * 0.52 : 0.43 + random() * 0.28;
        dots.push({x, y, z, land, size, gold: land && random() < 0.103,
          shade: random() * 2 - 1, px: 0, py: 0, r: 0});
      }
    }
    for (let i = 0; i < 165; i++) {
      const angle = random() * tau;
      const r = radius + 4 + random() ** 1.5 * 59;
      const x = cos(angle) * r, y = sin(angle) * r;
      if (max(Math.abs(x), Math.abs(y)) > 252) continue;
      flecks.push({x, y, size: random() ** 3 * 1.22 + 0.28, gold: random() > 0.56});
    }
  }

  // Endpoints are shared so each town has a single beacon regardless of
  // how many incoming and outgoing routes meet there.
  const towns = [
    [-73,45],[-100,27],[-121,40],[-77,5],[-47,-15],[-71,-34],
    [-5,54],[-16,15],[5,7],[30,-25],[40,1],[34,32],[21,51],[77,26],
    [103,1],[140,36],[150,-32],[115,32],[-156,21],[-121,58],[-21,64],
    [76,52],[-67,-9],[174,-38],[38,58]
  ].map(([lon,lat]) => ({point:vector(lon,lat), offset:random() * tau}));

  function connect(a, b, height) {
    const v = towns[a].point, w = towns[b].point;
    const angle = Math.acos(v[0]*w[0] + v[1]*w[1] + v[2]*w[2]);
    const path = [];
    const steps = 76;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const r = (1 + height * sin(t * Math.PI)) / sin(angle);
      const l = r * sin((1-t)*angle), m = r * sin(t*angle);
      path.push(v.map((value, axis) => value*l + w[axis]*m));
    }
    routes.push({path, offset:random(), speed:0.08 + random()*0.08});
  }
  [
    [0,6,.19],[0,3,.15],[0,1,.092],[1,2,.13],[1,3,.13],[2,19,.14],
    [3,4,.12],[4,5,.11],[4,7,.17],[5,9,.2],[7,6,.14],[7,8,.08],
    [8,9,.15],[8,11,.18],[9,10,.1],[10,13,.21],[11,12,.13],[12,6,.08],
    [12,21,.22],[13,11,.12],[13,14,.11],[14,16,.17],[14,17,.1],
    [15,16,.19],[15,17,.1],[15,18,.2],[18,2,.19],[19,15,.19],
    [6,20,.1],[20,19,.2],[21,17,.14],[22,5,.1],[23,16,.11],
    [24,15,.22],[24,12,.1],[18,23,.21],[0,7,.16],[3,6,.10]
  ].forEach(route => connect(...route));

  let yaw = -24 * rad, tilt = 13 * rad;
  let sy, cy, st, ct;
  function orientation() {
    sy = sin(yaw); cy = cos(yaw);
    st = sin(tilt); ct = cos(tilt);
  }
  function project([x,y,z]) {
    const forward = z*cy + x*sy;
    return [(x*cy - z*sy)*radius, (forward*st - y*ct)*radius, forward*ct + y*st];
  }
  function drawDots() {
    for (const batch of batches) batch.length = 0;
    for (const dot of dots) {
      const forward = dot.z*cy + dot.x*sy;
      const depth = forward*ct + dot.y*st;
      if (depth <= 0) continue;
      const u = dot.x*cy - dot.z*sy, v = forward*st - dot.y*ct;
      const light = 0.6*depth - 0.28*u - 0.37*v + dot.shade*0.22;
      const shade = dot.gold ? 11 + min(3,max(0,round(light*3+0.8))) :
        dot.land ? 3 + min(7,max(0,round(light*6+1.6))) :
        min(2,max(0,round(light*1.8+0.2)));
      dot.px = u*radius;
      dot.py = v*radius;
      dot.r = dot.size * (0.38 + 0.62*sqrt(depth));
      batches[shade].push(dot);
    }
    batches.forEach((batch, i) => {
      ctx.fillStyle = palette[i];
      ctx.beginPath();
      // Bound path complexity on devices using software rasterization.
      let count = 0;
      for (const dot of batch) {
        ctx.moveTo(dot.px + dot.r, dot.py);
        ctx.arc(dot.px, dot.py, dot.r, 0, tau);
        if (++count === 12) {
          ctx.fill();
          ctx.beginPath();
          count = 0;
        }
      }
      ctx.fill();
    });
  }

  function disc(x, y, size, color) {
    ctx.beginPath();
    ctx.arc(x, y, size, 0, tau);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function light(x, y, size, power) {
    const glow = ctx.createRadialGradient(x,y,0,x,y,size);
    glow.addColorStop(0,'#fff3af');
    glow.addColorStop(.21,'#ffca53a0');
    glow.addColorStop(.45,'#ffac3258');
    glow.addColorStop(1,'#ffb52d00');
    ctx.globalAlpha = power;
    disc(x,y,size,glow);
    ctx.globalAlpha = 1;
  }

  function drawSphere() {
    const aura = ctx.createRadialGradient(0,0,radius-1, 0,0,259);
    aura.addColorStop(0,'#9bd2a62d');
    aura.addColorStop(.34,'#81c79d10');
    aura.addColorStop(1,'#57967a00');
    disc(0,0,259,aura);
    for (const f of flecks) {
      disc(f.x,f.y,f.size,f.gold ? '#efce7c91' : '#99d0ad8c');
    }
    const globe = ctx.createRadialGradient(-69,-100,4,-15,-10,239);
    globe.addColorStop(0,'#245747');
    globe.addColorStop(.52,'#104335');
    globe.addColorStop(.88,'#052d26');
    globe.addColorStop(1,'#092a22');
    disc(0,0,radius,globe);
    const rim = ctx.createRadialGradient(0,0,radius*.78,0,0,radius);
    rim.addColorStop(0,'#a5d19300');
    rim.addColorStop(.78,'#c8e89c0a');
    rim.addColorStop(1,'#d4f0c533');
    disc(0,0,radius,rim);
    ctx.strokeStyle = '#bedfb384';
    ctx.lineWidth = .85;
    ctx.stroke();
  }

  function drawRoutes(time) {
    ctx.lineCap = 'round';
    for (const {path,offset,speed} of routes) {
      const progress = (offset + time*speed) % 1;
      const end = path.length-1;
      let started = false;
      ctx.beginPath();
      for (const p of path) {
        const [x,y,z] = project(p);
        if (z < 0 && x*x + y*y < radius*radius) {
          started = false;
          continue;
        }
        if (started) ctx.lineTo(x,y);
        else ctx.moveTo(x,y);
        started = true;
      }
      const facing = (project(path[0])[2] + project(path[end])[2]) / 2;
      ctx.globalAlpha = min(1, max(.24,.67 + facing*1.35));
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = '#ffd87721';
      ctx.stroke();
      ctx.lineWidth = .95;
      ctx.strokeStyle = '#ffdb81d9';
      ctx.stroke();
      ctx.globalAlpha = 1;

      const index = progress*end, i = Math.floor(index), t = index-i;
      const position = path[i].map((x,k) => x + t*(path[i+1][k]-x));
      const [x,y,z] = project(position);
      if (z < 0) continue;
      light(x,y,9,.83);
      disc(x,y,1.85,'#fff6c6');
    }

    for (const {point,offset} of towns) {
      const [x,y,z] = project(point);
      if (z < 0) continue;
      const size = 0.62 + 0.38*z;
      const pulse = (sin(time*2+offset)+1) / 2;
      light(x,y,(15+6*pulse)*size,.88);
      ctx.beginPath();
      ctx.arc(x,y,(6.2+pulse*1.8)*size,0,tau);
      ctx.strokeStyle = '#ffe093ae';
      ctx.lineWidth = .8;
      ctx.stroke();
      disc(x,y,3.7*size,'#fbc458');
      disc(x,y,2.65*size,'#fffce0');
    }
  }

  let time = 0, frame = 0, last = 0, visible = true, pointer = null, dirty = true;
  const still = () => (reduced.matches && !document.documentElement.classList.contains('user-motion')) || document.documentElement.classList.contains('still');
  function paint() {
    const scale = min(canvas.width, canvas.height) / 520;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(scale*cosRoll,scale*sinRoll,-scale*sinRoll,scale*cosRoll,
      canvas.width/2,canvas.height/2);
    orientation();
    drawSphere();
    drawDots();
    drawRoutes(time);
  }
  function animate(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    const paused = still() || pointer;
    if (dirty || (!paused && now-last > 31)) {
      if (!paused) {
        const elapsed = last ? min(0.09, (now-last)/1000) : 0;
        time += elapsed;
        yaw += elapsed * 0.022;
      }
      last = now;
      paint();
      dirty = false;
    }
    if (!paused) frame = requestAnimationFrame(animate);
  }
  function redraw() {
    dirty = true;
    last = 0;
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(animate);
  }
  function fit() {
    const ratio = min(window.devicePixelRatio || 1, 2);
    canvas.width = round(canvas.clientWidth * ratio);
    canvas.height = round(canvas.clientHeight * ratio);
    redraw();
  }
  canvas.style.touchAction = 'pan-y';
  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', event => {
    if (pointer || event.button !== 0) return;
    pointer = {id:event.pointerId, x:event.clientX, y:event.clientY, yaw, tilt};
    canvas.setPointerCapture(pointer.id);
    canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer?.id) return;
    const scale = 2.5 / canvas.clientWidth;
    yaw = pointer.yaw - (event.clientX-pointer.x)*scale;
    tilt = max(-1,min(1,pointer.tilt + (event.clientY-pointer.y)*scale));
    redraw();
  });
  canvas.addEventListener('lostpointercapture', event => {
    if (event.pointerId !== pointer?.id) return;
    pointer = null;
    canvas.style.cursor = 'grab';
    redraw();
  });

  scatter();
  fit();
  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) redraw();
  }).observe(canvas);
  new MutationObserver(redraw).observe(document.documentElement, {
    attributes:true, attributeFilter:['class']
  });
  reduced.addEventListener('change', redraw);
  document.addEventListener('visibilitychange', redraw);
})();
