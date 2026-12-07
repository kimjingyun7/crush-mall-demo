/* 3D 쇼룸 — 밝은 모던 시안 (Bright & Modern) · 영상 녹화용
   three.js r158 (UMD) 기반 WebGL 쇼룸
   - 흰 웜화이트 벽면 + 벽면 상단 트랙 스포트라이트 + 연한 파스텔 체크 타일 바닥
   - 화이트 매트 스틸 행거 레일 (간판·브랜드·데모 배지 없음)
   - 배경·조명·레일·카메라는 고정, 드래그/스와이프하면 행거 위 옷걸이만 좌우 슬라이드
   - 옷 클릭 → 상세 패널 / 하단 상품 카드가 중앙에 온 옷을 따라 갱신
   - 우측 상단 `UI 숨김` 토글로 상단 탭·하단 카드를 모두 감춰 3D 화면만 녹화 가능
   텍스처(sweat/black/beige)는 assets/ 의 누끼 webp 를 재사용하고, 컬러 틴트로 15벌을 변주합니다.
*/(function () {
  'use strict';
  if (window.__CRUSH3D_BOOTED) return;
  window.__CRUSH3D_BOOTED = true;

  var TEX_SRC = {
    nordic_grey: 'assets/nordic_grey.webp',
    boucle_cream: 'assets/boucle_cream.webp',
    plaid_brown: 'assets/plaid_brown.webp',
    nordic_blue_sweater: 'assets/nordic_blue_sweater.webp',
    tweed_blue_belt: 'assets/tweed_blue_belt.webp',
    sweat_grey_art: 'assets/sweat_grey_art.webp',
    cardigan_blue_btn: 'assets/cardigan_blue_btn.webp',
    fur_ivory: 'assets/fur_ivory.webp',
    puffer_black_knit: 'assets/puffer_black_knit.webp',
    tweed_brown_patch: 'assets/tweed_brown_patch.webp'
  };

  var OUTER_LINK = '/category/%EC%95%84%EC%9A%B0%ED%84%B0/42/';
  var TOP_LINK = '/category/%EC%83%81%EC%9D%98/43/';

  // 10벌 (실제 옷 사진 누끼) — 컬러 틴트 없이 원본 색감 그대로
  var GARMENTS = {
    nordic_grey: { tex: 'nordic_grey', tint: 0xffffff, cat: '상의·니트', label: 'KNIT · NEW',
      name: '그레이 노르딕 집업 니트 가디건', price: 89000, fabric: '울 60% · 나일론 40%', fit: '레귤러 핏',
      link: TOP_LINK },
    boucle_cream: { tex: 'boucle_cream', tint: 0xffffff, cat: '아우터', label: 'OUTER · NEW',
      name: '크림 부클 플리스 크롭 자켓', price: 98000, fabric: '폴리에스터 100% · 보아 플리스', fit: '크롭 숏 기장',
      link: OUTER_LINK },
    plaid_brown: { tex: 'plaid_brown', tint: 0xffffff, cat: '아우터', label: 'OUTER · NEW',
      name: '브라운 체크 퀼팅 셔켓', price: 92000, fabric: '울 50% · 폴리에스터 50%', fit: '오버사이즈 레귤러',
      link: OUTER_LINK },
    nordic_blue_sweater: { tex: 'nordic_blue_sweater', tint: 0xffffff, cat: '상의·니트', label: 'KNIT · NEW',
      name: '아이스블루 노르딕 니트 풀오버', price: 79000, fabric: '울 55% · 아크릴 45%', fit: '레귤러 핏',
      link: TOP_LINK },
    tweed_blue_belt: { tex: 'tweed_blue_belt', tint: 0xffffff, cat: '아우터', label: 'OUTER · NEW',
      name: '블루 트위드 벨티드 자켓', price: 118000, fabric: '울 40% · 폴리에스터 60%', fit: '벨티드 슬림 핏',
      link: OUTER_LINK },
    sweat_grey_art: { tex: 'sweat_grey_art', tint: 0xffffff, cat: '상의·니트', label: 'KNIT · NEW',
      name: '그레이 일러스트 맨투맨', price: 48000, fabric: '코튼 80% · 폴리에스터 20%', fit: '레귤러 핏',
      link: TOP_LINK },
    cardigan_blue_btn: { tex: 'cardigan_blue_btn', tint: 0xffffff, cat: '상의·니트', label: 'KNIT · NEW',
      name: '블루 버튼 니트 가디건', price: 72000, fabric: '울 50% · 나일론 50%', fit: '레귤러 핏',
      link: TOP_LINK },
    fur_ivory: { tex: 'fur_ivory', tint: 0xffffff, cat: '아우터', label: 'OUTER · NEW',
      name: '아이보리 퍼카라 울 집업', price: 105000, fabric: '울 50% · 폴리에스터 50%', fit: '레귤러 핏',
      link: OUTER_LINK },
    puffer_black_knit: { tex: 'puffer_black_knit', tint: 0xffffff, cat: '아우터', label: 'OUTER · NEW',
      name: '블랙 패딩 니트 소매 집업', price: 88000, fabric: '나일론 100% · 덕다운 90/10', fit: '크롭 숏 기장',
      link: OUTER_LINK },
    tweed_brown_patch: { tex: 'tweed_brown_patch', tint: 0xffffff, cat: '아우터', label: 'OUTER · NEW',
      name: '브라운 트위드 엘보패치 자켓', price: 115000, fabric: '울 45% · 폴리에스터 55%', fit: '레귤러 핏',
      link: OUTER_LINK }
  };

  // 전체 탭은 10벌 + 앞뒤로 섞은 5벌 = 15벌로 레일을 채운다
  var ALL_IDS = ['nordic_grey', 'puffer_black_knit', 'cardigan_blue_btn', 'tweed_brown_patch', 'sweat_grey_art',
    'boucle_cream', 'plaid_brown', 'tweed_blue_belt', 'fur_ivory', 'plaid_brown2',
    'nordic_blue_sweater', 'sweat_grey_art2', 'puffer_black_knit2', 'tweed_blue_belt2', 'nordic_grey2'];

  // 반복 배치용 복제본 — 같은 상품(같은 누끼·이름)을 다른 자리에 한 번 더
  ['sweat_grey_art', 'nordic_grey', 'puffer_black_knit', 'plaid_brown', 'tweed_blue_belt'].forEach(function (id) {
    var src = GARMENTS[id];
    GARMENTS[id + '2'] = { tex: src.tex, tint: src.tint, cat: src.cat, label: src.label,
      name: src.name, price: src.price, fabric: src.fabric, fit: src.fit, link: src.link };
  });

  var CATS = [
    { id: 'all',   name: '전체',    ids: ALL_IDS, gap: 0.84 },
    { id: 'outer', name: '아우터',  ids: ['boucle_cream', 'plaid_brown', 'tweed_blue_belt', 'fur_ivory', 'puffer_black_knit', 'tweed_brown_patch'], gap: 1.02 },
    { id: 'top',   name: '상의·니트', ids: ['nordic_grey', 'nordic_blue_sweater', 'sweat_grey_art', 'cardigan_blue_btn'], gap: 1.12 }
  ];

  var stage = document.getElementById('crush3d');
  if (!stage) return;

  var el = {
    loading: stage.querySelector('.cr3d-loading'),
    tabs: stage.querySelector('.cr3d-tabs'),
    toggle: document.getElementById('cr3dUiToggle'),
    card: stage.querySelector('.cr3d-card'),
    cardThumb: stage.querySelector('.cr3d-card-thumb img'),
    cardCat: stage.querySelector('.cr3d-card .cr3d-cat'),
    cardName: stage.querySelector('.cr3d-card h2'),
    cardPrice: stage.querySelector('.cr3d-card .cr3d-price'),
    cardOpen: stage.querySelector('.cr3d-card-open'),
    panel: stage.querySelector('.cr3d-panel'),
    panelCat: stage.querySelector('.cr3d-panel .cr3d-cat'),
    panelName: stage.querySelector('.cr3d-panel h2'),
    panelPrice: stage.querySelector('.cr3d-panel .cr3d-price'),
    panelMeta: stage.querySelector('.cr3d-panel .cr3d-meta'),
    panelMore: stage.querySelector('.cr3d-panel a.cr3d-more')
  };

  function fail(msg) {
    if (el.loading) {
      el.loading.classList.remove('cr3d-hide');
      el.loading.innerHTML = '<p style="letter-spacing:.02em;line-height:1.8;text-align:center;padding:0 26px;font-family:inherit">' + msg + '</p>';
    }
    stage.classList.add('cr3d-ready');
  }

  if (!window.THREE) { fail('3D 라이브러리를 불러오지 못했습니다.'); return; }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw new Error('no context');
  } catch (e) {
    fail('이 브라우저에서는 WebGL을 사용할 수 없습니다.<br>' + (e && e.name ? e.name : ''));
    return;
  }

  var W = stage.clientWidth || window.innerWidth;
  var H = stage.clientHeight || window.innerHeight;
  var aspect = W / H;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(W, H);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.97;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'cr3d-canvas';
  stage.insertBefore(renderer.domElement, stage.firstChild);

  var PAPER = 0xf6f2ea;
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(PAPER);
  scene.fog = new THREE.Fog(PAPER, 16, 34);

  var camera = new THREE.PerspectiveCamera(40, aspect, 0.1, 80);

  /* ------------------------------------------------------------------
     카메라 / 슬라이드 상태
  ------------------------------------------------------------------ */
  var portrait = aspect < 1.0;
  // 모바일 세로: 화면이 좁아 FOV 를 조금 넓히고 카메라를 물려 5벌 이상이 한눈에 보이게
  var VIEW = {
    portrait:  { fov: 56, radius: 9.2, camY: 1.78, targetY: 1.84 },
    landscape: { fov: 40, radius: 8.5, camY: 1.68, targetY: 1.86 }
  };
  function viewPreset(p) { return p ? VIEW.portrait : VIEW.landscape; }
  camera.fov = viewPreset(portrait).fov;
  camera.updateProjectionMatrix();
  var view = {
    radius: viewPreset(portrait).radius,
    radiusTarget: viewPreset(portrait).radius,
    camY: viewPreset(portrait).camY,
    targetY: viewPreset(portrait).targetY,
    pointer: { x: 0, y: 0 },
    slide: 0,
    slideTarget: 0,
    fling: 0,
    min: 0, max: 0
  };

  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  /* ------------------------------------------------------------------
     텍스처 (절차적)
  ------------------------------------------------------------------ */
  // 밝은 미장 벽 (웜화이트) — 아주 옅은 얼룩 + 세로 패널 이음선
  function wallTexture() {
    var w = 512, h = 512, c = makeCanvas(w, h), x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#fdfbf7');
    g.addColorStop(0.55, '#f7f3ec');
    g.addColorStop(1, '#efe8de');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);

    for (var i = 0; i < 4200; i++) {
      var px = Math.random() * w, py = Math.random() * h;
      var a = Math.random() * 0.035;
      x.fillStyle = Math.random() > 0.45 ? 'rgba(255,255,255,' + a + ')' : 'rgba(120,104,88,' + (a * 0.8) + ')';
      x.fillRect(px, py, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
    // 패널 이음선 4개
    for (var s = 0; s < 4; s++) {
      var sx = (s + 0.5) * (w / 4);
      var lg = x.createLinearGradient(sx - 3, 0, sx + 3, 0);
      lg.addColorStop(0, 'rgba(150,134,116,0)');
      lg.addColorStop(0.5, 'rgba(146,130,112,0.2)');
      lg.addColorStop(1, 'rgba(150,134,116,0)');
      x.fillStyle = lg;
      x.fillRect(sx - 3, 0, 6, h);
      x.fillStyle = 'rgba(255,255,255,0.5)';
      x.fillRect(sx + 2.5, 0, 1, h);
    }
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  // 연한 파스텔 체크 타일 바닥 (민트 / 블러시 / 크림)
  function tileTexture() {
    var w = 1024, h = 1024, c = makeCanvas(w, h), x = c.getContext('2d');
    var half = w / 2;
    var mint = '#c8e3d6';
    var blush = '#f1d1d6';
    var cream = '#f7f0e3';

    x.fillStyle = cream;
    x.fillRect(0, 0, w, h);
    x.fillStyle = mint;
    x.fillRect(0, 0, half, half);
    x.fillRect(half, half, half, half);
    x.fillStyle = blush;
    x.fillRect(half, 0, half, half);
    x.fillRect(0, half, half, half);

    // 은은한 얼룩 (타일마다 조금씩 다르게)
    for (var i = 0; i < 2600; i++) {
      var px = Math.random() * w, py = Math.random() * h;
      var a = Math.random() * 0.035;
      x.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,' + a + ')' : 'rgba(140,120,104,' + (a * 0.7) + ')';
      x.fillRect(px, py, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }

    // 줄눈
    x.strokeStyle = 'rgba(140,126,110,0.24)';
    x.lineWidth = 4;
    x.strokeRect(1.5, 1.5, w - 3, h - 3);
    x.beginPath();
    x.moveTo(half, 0); x.lineTo(half, h);
    x.moveTo(0, half); x.lineTo(w, half);
    x.stroke();

    // 타일 광택 (아주 옅은 하이라이트)
    var sheen = x.createLinearGradient(0, 0, w, h);
    sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
    sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
    sheen.addColorStop(1, 'rgba(255,255,255,0.16)');
    x.fillStyle = sheen;
    x.fillRect(0, 0, w, h);

    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function glowTexture(rgb, inner) {
    var s = 256, c = makeCanvas(s, s), x = c.getContext('2d');
    var g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(' + rgb + ',' + (inner || 0.75) + ')');
    g.addColorStop(0.4, 'rgba(' + rgb + ',' + ((inner || 0.75) * 0.32) + ')');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = g;
    x.fillRect(0, 0, s, s);
    var t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  /* ------------------------------------------------------------------
     방 (벽 / 바닥 / 천장)
  ------------------------------------------------------------------ */
  var ROOM = { floorY: 0, wallZ: -1.75, sideX: 6.6, ceilY: 7.2 };

  var wallMat = new THREE.MeshStandardMaterial({
    map: wallTexture(), color: 0xfff7f3, roughness: 0.95, metalness: 0.0
  });
  wallMat.map.repeat.set(2.4, 1.6);

  var backWall = new THREE.Mesh(new THREE.PlaneGeometry(22, 13), wallMat);
  backWall.position.set(0, 2.4, ROOM.wallZ);
  backWall.receiveShadow = true;
  scene.add(backWall);

  var sideGeo = new THREE.PlaneGeometry(22, 13);
  [-1, 1].forEach(function (dir) {
    var m = wallMat.clone();
    m.map = wallTexture();
    m.map.repeat.set(2.4, 1.6);
    var wall = new THREE.Mesh(sideGeo, m);
    wall.rotation.y = -dir * Math.PI / 2;
    wall.position.set(dir * ROOM.sideX, 2.4, 4);
    wall.receiveShadow = true;
    scene.add(wall);
  });

  // 바닥 (파스텔 체크 타일)
  var floorMap = tileTexture();
  floorMap.repeat.set(14, 14);
  floorMap.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  var floorMat = new THREE.MeshStandardMaterial({
    map: floorMap, color: 0xffffff, roughness: 0.42, metalness: 0.02
  });
  var floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, ROOM.floorY, 3);
  floor.receiveShadow = true;
  scene.add(floor);

  // 천장
  var ceil = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({ color: 0xfdfbf7, roughness: 1, metalness: 0 })
  );
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, ROOM.ceilY, 3);
  scene.add(ceil);

  // 걸레받이 (벽 하단 얇은 흰 라인)
  var skirting = new THREE.Mesh(
    new THREE.BoxGeometry(21.4, 0.1, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0.0 })
  );
  skirting.position.set(0, 0.05, ROOM.wallZ + 0.03);
  scene.add(skirting);

  // 벽-바닥 접지 음영 (아주 옅게)
  var wallShadowCanvas = makeCanvas(64, 256), wsc = wallShadowCanvas.getContext('2d');
  var wsg = wsc.createLinearGradient(0, 0, 0, 256);
  wsg.addColorStop(0, 'rgba(255,255,255,0)');
  wsg.addColorStop(1, 'rgba(150,134,116,0.16)');
  wsc.fillStyle = wsg;
  wsc.fillRect(0, 0, 64, 256);
  var wallShadowTex = new THREE.CanvasTexture(wallShadowCanvas);
  var wallShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 1.1),
    new THREE.MeshBasicMaterial({ map: wallShadowTex, transparent: true, opacity: 0.85, depthWrite: false })
  );
  wallShadow.position.set(0, 0.55, ROOM.wallZ + 0.012);
  scene.add(wallShadow);

  /* ------------------------------------------------------------------
     간판 — J.shop (미니멀 웜톤 · 브라운)
     Plus Jakarta Sans 700 · #8c6849 · letter-spacing .06em
  ------------------------------------------------------------------ */
  var signGroup = new THREE.Group();
  scene.add(signGroup);

  function applySignScale() {
    var a = camera.aspect || aspect;
    var sc = a < 0.62 ? 0.52 : (a < 1.0 ? 0.66 : 1);
    for (var i = 0; i < signGroup.children.length; i++) {
      var m = signGroup.children[i];
      m.scale.set(sc, sc, 1);
      m.position.y = sc < 1 ? 3.36 : 3.24;
    }
  }

  function buildSign() {
    while (signGroup.children.length) {
      var old = signGroup.children.pop();
      if (old.material) {
        if (old.material.map) old.material.map.dispose();
        old.material.dispose();
      }
      if (old.geometry) old.geometry.dispose();
    }

    var w = 1600, h = 430, c = makeCanvas(w, h), x = c.getContext('2d');
    var family = '"Plus Jakarta Sans", "Pretendard", -apple-system, "Helvetica Neue", Arial, sans-serif';
    x.clearRect(0, 0, w, h);
    x.textAlign = 'center';
    x.textBaseline = 'middle';

    x.font = '700 200px ' + family;
    if (x.letterSpacing !== undefined) x.letterSpacing = '12px';
    x.fillStyle = '#8c6849';
    x.fillText('J.shop', w / 2, 168);

    x.font = '600 30px ' + family;
    if (x.letterSpacing !== undefined) x.letterSpacing = '14px';
    x.fillStyle = 'rgba(32,27,23,0.42)';
    x.fillText('CURATED SELECT SHOP', w / 2, 282);

    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    var mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(4.66, 1.25),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
    );
    mesh.position.set(0, 3.24, ROOM.wallZ + 0.06);
    signGroup.add(mesh);
    applySignScale();
  }

  var signDrawn = false;
  function readySign() { signDrawn = true; buildSign(); }

  if (document.fonts && document.fonts.load) {
    document.fonts.load('700 220px "Plus Jakarta Sans"')
      .then(function () { return document.fonts.ready; })
      .then(readySign, readySign);
  } else {
    readySign();
  }

  /* ------------------------------------------------------------------
     벽면 은은한 빛 번짐 (간판 뒤 트랙 조명)
  ------------------------------------------------------------------ */
  var wallGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(10.5, 5.2),
    new THREE.MeshBasicMaterial({
      map: glowTexture('255,247,235', 0.85),
      transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending
    })
  );
  wallGlow.position.set(0, 2.9, ROOM.wallZ + 0.02);
  scene.add(wallGlow);

  /* ------------------------------------------------------------------
     벽면 상단 트랙 스포트라이트
  ------------------------------------------------------------------ */
  var trackMat = new THREE.MeshStandardMaterial({ color: 0xf2f3f4, roughness: 0.45, metalness: 0.5 });
  var headMat = new THREE.MeshStandardMaterial({ color: 0x3c3b3a, roughness: 0.5, metalness: 0.55 });
  var lensMat = new THREE.MeshBasicMaterial({ color: 0xfff8ea });

  var trackY = 4.34;
  var track = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.07, 0.1), trackMat);
  track.position.set(0, trackY, ROOM.wallZ + 0.14);
  scene.add(track);

  [-6.6, -3.95, -1.3, 1.3, 3.95, 6.6].forEach(function (x) {
    var head = new THREE.Group();
    var barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.24, 20), headMat);
    barrel.position.y = -0.14;
    head.add(barrel);
    var lens = new THREE.Mesh(new THREE.CircleGeometry(0.055, 20), lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.y = -0.26;
    head.add(lens);
    var glow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.44, 0.44),
      new THREE.MeshBasicMaterial({ map: glowTexture('255,240,214', 0.95), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    glow.position.y = -0.27;
    glow.rotation.x = -Math.PI / 2;
    head.add(glow);
    head.position.set(x, trackY - 0.05, ROOM.wallZ + 0.2);
    head.rotation.x = 0.5;
    scene.add(head);
  });

  /* ------------------------------------------------------------------
     행거 레일 (화이트 매트 스틸)
  ------------------------------------------------------------------ */
  var steel = new THREE.MeshStandardMaterial({ color: 0xeceef0, roughness: 0.34, metalness: 0.55 });
  var steelSoft = new THREE.MeshStandardMaterial({ color: 0xf6f7f8, roughness: 0.5, metalness: 0.35 });

  var RAIL = { y: 2.16, len: 15.6, z: -0.15 };
  var GAP = 0.84;
  var POST_X = 7.4;

  var railBar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, RAIL.len, 24), steel);
  railBar.rotation.z = Math.PI / 2;
  railBar.position.set(0, RAIL.y, RAIL.z);
  railBar.castShadow = false;
  scene.add(railBar);

  // 레일 끝 마감 캡
  [-1, 1].forEach(function (dir) {
    var cap = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), steel);
    cap.position.set(dir * RAIL.len / 2, RAIL.y, RAIL.z);
    scene.add(cap);
  });

  // 지지 기둥 + 바닥 받침
  [-POST_X, POST_X].forEach(function (x) {
    var post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, RAIL.y, 20), steel);
    post.position.set(x, RAIL.y / 2, RAIL.z);
    post.castShadow = false;
    scene.add(post);

    var foot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.055, 28), steelSoft);
    foot.position.set(x, 0.028, RAIL.z);
    foot.castShadow = false;
    scene.add(foot);

    var footRing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.008, 8, 40), steel);
    footRing.rotation.x = Math.PI / 2;
    footRing.position.set(x, 0.058, RAIL.z);
    scene.add(footRing);
  });

  // 레일 전체 접지 그림자
  var rowShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(16.4, 2.2),
    new THREE.MeshBasicMaterial({ map: glowTexture('110,96,82', 0.55), transparent: true, opacity: 0.2, depthWrite: false })
  );
  rowShadow.rotation.x = -Math.PI / 2;
  rowShadow.position.set(0, 0.008, RAIL.z + 0.15);
  scene.add(rowShadow);

  /* ------------------------------------------------------------------
     조명 (밝은 쇼룸)
  ------------------------------------------------------------------ */
  scene.add(new THREE.AmbientLight(0xfffaf3, 0.4));
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe4dacd, 0.55));

  var key = new THREE.SpotLight(0xfff6ea, 95, 22, 0.8, 0.9, 1.6);
  key.position.set(1.7, 4.5, 3.2);
  key.target.position.set(0, 1.5, -0.3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0008;
  key.shadow.radius = 3;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 20;
  scene.add(key, key.target);

  // 벽면 트랙 조명이 벽에 만드는 따뜻한 풀
  var wash = new THREE.PointLight(0xfff1de, 6, 9, 1.8);
  wash.position.set(0, 3.9, -0.9);
  scene.add(wash);

  var fillL = new THREE.PointLight(0xffffff, 8, 15, 1.8);
  fillL.position.set(-3.6, 2.7, 1.8);
  scene.add(fillL);

  var fillR = new THREE.PointLight(0xfff7ef, 7, 15, 1.8);
  fillR.position.set(3.6, 2.5, 1.6);
  scene.add(fillR);

  // 앞쪽에서 옷과 바닥을 밝혀주는 보조광 (얼굴빛)
  var frontFill = new THREE.PointLight(0xffffff, 10, 18, 1.9);
  frontFill.position.set(0, 2.6, 4.6);
  scene.add(frontFill);

  /* ------------------------------------------------------------------
     의류 (누끼 텍스처)
  ------------------------------------------------------------------ */
  var GARMENT = { w: 1.16, h: 1.647 };
  var HOOK_TOP = 0.076;

  var rackGroup = new THREE.Group();
  scene.add(rackGroup);

  var texLoader = new THREE.TextureLoader();
  var textures = {};
  var loadedCount = 0;
  var totalTex = Object.keys(TEX_SRC).length;
  var firstRenderDone = false;

  function maybeReveal() {
    if (loadedCount >= totalTex) {
      buildRack(currentCat, false);
      reveal();
    }
  }

  Object.keys(TEX_SRC).forEach(function (id) {
    textures[id] = texLoader.load(TEX_SRC[id], function (t) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      loadedCount++;
      maybeReveal();
    }, undefined, function () {
      loadedCount++;
      maybeReveal();
    });
  });

  // 옷 아래 부드러운 접지 그림자
  var contactTex = glowTexture('96,84,72', 0.5);
  contactTex.rotation = 0;

  function makeGarment(prodId) {
    var g = new THREE.Group();
    var variant = GARMENTS[prodId] || GARMENTS.beige1;
    var mat = new THREE.MeshStandardMaterial({
      map: textures[variant.tex],
      transparent: true,
      alphaTest: 0.3,
      roughness: 0.9,
      metalness: 0.02,
      side: THREE.DoubleSide,
      color: variant.tint
    });
    var mesh = new THREE.Mesh(new THREE.PlaneGeometry(GARMENT.w, GARMENT.h), mat);
    mesh.position.y = -(GARMENT.h * (0.5 - HOOK_TOP));
    mesh.userData.productId = prodId;
    g.add(mesh);

    // 접지 그림자
    var sh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.05, 0.46),
      new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.3, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = -(RAIL.y - 0.012);
    g.add(sh);

    g.userData.mesh = mesh;
    g.userData.shadow = sh;
    g.userData.productId = prodId;
    g.userData.tint = new THREE.Color(variant.tint);
    g.userData.phase = Math.random() * Math.PI * 2;
    g.userData.emph = 0;
    g.scale.setScalar(0.001);
    return g;
  }

  function clearRack() {
    while (rackGroup.children.length) {
      var c = rackGroup.children.pop();
      c.traverse(function (o) {
        if (o.isMesh) {
          if (o.geometry) o.geometry.dispose();
          if (o.material && o.material.dispose) o.material.dispose();
        }
      });
    }
  }

  var items = [];
  var currentCat = 'all';
  var cardIndex = -1;

  function buildRack(catId, animate) {
    var cat = CATS.filter(function (c) { return c.id === catId; })[0] || CATS[0];
    currentCat = cat.id;
    clearRack();
    items = [];

    var ids = cat.ids;
    var n = ids.length;
    var gap = cat.gap || GAP;
    var totalW = (n - 1) * gap;
    var startX = -totalW / 2;

    ids.forEach(function (id, i) {
      var g = makeGarment(id);
      var x = startX + i * gap;
      // 촘촘히 걸려도 앞뒤 옷면이 겹쳐 깜빡이지 않도록 아주 얇게 z 를 어긋나게
      var baseZ = RAIL.z + ((i % 3) - 1) * 0.016;
      g.position.set(x, RAIL.y, baseZ);
      g.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.012;
      g.userData.baseX = x;
      g.userData.baseZ = baseZ;
      g.userData.index = i;
      var s = 0.96 + ((i * 37) % 7) * 0.012;
      g.userData.baseScale = s;
      rackGroup.add(g);
      items.push(g);
      if (animate) {
        g.scale.setScalar(0.001);
        g.userData.animDelay = i * 0.045;
      } else {
        g.scale.setScalar(s);
      }
    });

    view.min = -totalW / 2;
    view.max = totalW / 2;
    view.slide = 0;
    view.slideTarget = 0;
    view.fling = 0;
    rackGroup.position.x = 0;

    updateTabs();
    updateCard(true);
  }

  /* ------------------------------------------------------------------
     UI
  ------------------------------------------------------------------ */
  function updateTabs() {
    if (!el.tabs) return;
    Array.prototype.forEach.call(el.tabs.querySelectorAll('.cr3d-pill'), function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-cat') === currentCat ? 'true' : 'false');
    });
  }

  function buildTabs() {
    if (!el.tabs) return;
    el.tabs.innerHTML = '';
    CATS.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cr3d-pill';
      b.setAttribute('role', 'tab');
      b.setAttribute('data-cat', c.id);
      b.setAttribute('aria-selected', c.id === currentCat ? 'true' : 'false');
      b.innerHTML = c.name + '<em>' + c.ids.length + '</em>';
      b.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (currentCat === c.id) return;
        buildRack(c.id, true);
        closePanel();
        stage.classList.add('cr3d-touched');
      });
      el.tabs.appendChild(b);
    });
  }

  function won(n) { return '₩' + n.toLocaleString('ko-KR'); }

  function updateCard(force) {
    if (!items.length || !el.card) return;
    var f = nearestItemIndex(view.slide);
    if (!force && f === cardIndex) return;
    cardIndex = f;
    var p = GARMENTS[items[f].userData.productId];
    if (!p) return;
    el.cardThumb.src = TEX_SRC[p.tex];
    el.cardThumb.alt = p.name;
    el.cardCat.textContent = p.label;
    el.cardName.textContent = p.name;
    el.cardPrice.textContent = won(p.price);
    el.card.classList.remove('cr3d-swap');
    void el.card.offsetWidth;
    el.card.classList.add('cr3d-swap');
  }

  var openId = null;

  function openPanel(prodId, itemGroup) {
    var p = GARMENTS[prodId];
    if (!p || !el.panel) return;
    openId = prodId;
    el.panelCat.textContent = p.label;
    el.panelName.textContent = p.name;
    el.panelPrice.textContent = won(p.price);
    el.panelMeta.innerHTML = p.fabric + '<br>' + p.fit + ' · 무료배송';
    el.panelMore.setAttribute('href', p.link);
    el.panel.classList.add('cr3d-open');
    stage.classList.add('cr3d-panel-up');
    if (itemGroup) {
      view.slideTarget = clamp(-itemGroup.userData.baseX, view.min, view.max);
      view.fling = 0;
    }
  }

  function closePanel() {
    openId = null;
    if (el.panel) el.panel.classList.remove('cr3d-open');
    stage.classList.remove('cr3d-panel-up');
  }

  if (el.panel) {
    el.panel.querySelector('button.cr3d-close').addEventListener('click', function (e) {
      e.stopPropagation();
      closePanel();
    });
    el.panel.querySelector('button.cr3d-panel-x').addEventListener('click', function (e) {
      e.stopPropagation();
      closePanel();
    });
    el.panel.addEventListener('click', function (e) { e.stopPropagation(); });
  }

  if (el.cardOpen) {
    el.cardOpen.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!items.length) return;
      var f = nearestItemIndex(view.slide);
      openPanel(items[f].userData.productId, items[f]);
      stage.classList.add('cr3d-touched');
    });
  }

  /* ------------------------------------------------------------------
     UI 숨김 (영상 녹화 모드)
     ?clean=1 로 바로 시작할 수도 있고, H 키로도 토글된다.
  ------------------------------------------------------------------ */
  var clean = false;
  var idleTimer = 0;

  function scheduleToggleIdle() {
    if (el.toggle) el.toggle.classList.remove('cr3d-idle');
    clearTimeout(idleTimer);
    if (!clean) return;
    idleTimer = setTimeout(function () {
      if (clean && el.toggle && !el.toggle.matches(':hover')) el.toggle.classList.add('cr3d-idle');
    }, 2600);
  }

  function setClean(v) {
    clean = !!v;
    stage.classList.toggle('cr3d-clean', clean);
    if (el.toggle) {
      el.toggle.textContent = clean ? 'UI 보기' : 'UI 숨김';
      el.toggle.setAttribute('aria-pressed', clean ? 'true' : 'false');
      el.toggle.setAttribute('aria-label', clean ? 'UI 보이기' : 'UI 숨기기');
    }
    if (clean) closePanel();
    scheduleToggleIdle();
  }

  if (el.toggle) {
    el.toggle.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      setClean(!clean);
    });
  }

  window.addEventListener('pointermove', function () { if (clean) scheduleToggleIdle(); }, { passive: true });
  stage.addEventListener('pointerdown', function () { if (clean) scheduleToggleIdle(); });
  window.addEventListener('keydown', function (e) {
    if ((e.key || '').toLowerCase() === 'h') {
      e.preventDefault();
      setClean(!clean);
    }
  });

  setClean(/(^|[?&])clean=1(&|$)/.test(window.location.search));

  /* ------------------------------------------------------------------
     입력
  ------------------------------------------------------------------ */
  var drag = { active: false, startX: 0, startY: 0, lastX: 0, moved: 0, id: null, t: 0, vel: 0 };

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function worldPerPixel() {
    var fov = camera.fov * Math.PI / 180;
    var dist = Math.max(0.5, view.radius - RAIL.z);
    var visW = 2 * Math.tan(fov / 2) * dist * (camera.aspect || aspect);
    var w = stage.clientWidth || window.innerWidth || 1;
    return visW / w;
  }

  function nearestItemIndex(offset) {
    var best = 0, bd = Infinity;
    for (var i = 0; i < items.length; i++) {
      var d = Math.abs(items[i].userData.baseX + offset);
      if (d < bd - 1e-4) { bd = d; best = i; }
    }
    return best;
  }

  function snapSlide(offset) {
    if (!items.length) return 0;
    var i = nearestItemIndex(offset);
    return clamp(-items[i].userData.baseX, view.min, view.max);
  }

  function onDown(e) {
    drag.active = true;
    drag.startX = drag.lastX = e.clientX;
    drag.startY = e.clientY;
    drag.moved = 0;
    drag.id = e.pointerId;
    drag.t = (window.performance && performance.now) ? performance.now() : Date.now();
    drag.vel = 0;
    stage.classList.add('cr3d-dragging');
  }

  function onMove(e) {
    if (drag.active) {
      var dx = e.clientX - drag.lastX;
      drag.lastX = e.clientX;
      drag.moved += Math.abs(dx);
      var now = (window.performance && performance.now) ? performance.now() : Date.now();
      var dtms = Math.max(8, now - drag.t);
      drag.t = now;
      var step = dx * worldPerPixel();
      var before = view.slideTarget;
      view.slideTarget = clamp(view.slideTarget + step, view.min, view.max);
      drag.vel = (view.slideTarget === before) ? 0 : clamp(step / (dtms / 1000), -30, 30);
      stage.classList.add('cr3d-touched');
    }
    var r = stage.getBoundingClientRect();
    view.pointer.x = ((e.clientX - r.left) / r.width - 0.5);
    view.pointer.y = ((e.clientY - r.top) / r.height - 0.5);
  }

  function onUp(e) {
    if (!drag.active) return;
    drag.active = false;
    stage.classList.remove('cr3d-dragging');
    if (drag.moved < 7) { if (!clean) pick(e); return; }
    var fling = clamp(view.slideTarget + drag.vel * 0.14, view.min, view.max);
    view.slideTarget = snapSlide(fling);
    drag.vel = 0;
  }

  var raycaster = new THREE.Raycaster();
  var ndc = new THREE.Vector2();

  function pick(e) {
    var r = renderer.domElement.getBoundingClientRect();
    ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    var meshes = items.map(function (g) { return g.userData.mesh; });
    var hits = raycaster.intersectObjects(meshes, false);
    if (hits.length) {
      var grp = items.filter(function (g) { return g.userData.mesh === hits[0].object; })[0];
      openPanel(hits[0].object.userData.productId, grp);
      stage.classList.add('cr3d-touched');
    } else if (openId) {
      closePanel();
    }
  }

  var canvasEl = renderer.domElement;
  canvasEl.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', function () {
    drag.active = false;
    stage.classList.remove('cr3d-dragging');
  });

  // 데스크톱: 휠 살짝 줌 / 좌우 키로 한 벌씩 이동
  stage.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaY) < 1) return;
    e.preventDefault();
    view.radiusTarget = clamp(view.radiusTarget + e.deltaY * 0.0016, portrait ? 5.2 : 5.8, portrait ? 13 : 12);
  }, { passive: false });

  window.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    var gap = GAP;
    var dir = e.key === 'ArrowRight' ? -1 : 1;
    view.slideTarget = snapSlide(clamp(view.slideTarget + dir * gap, view.min, view.max));
    stage.classList.add('cr3d-touched');
  });

  /* ------------------------------------------------------------------
     렌더 루프
  ------------------------------------------------------------------ */
  var clock = new THREE.Clock();

  function tick() {
    var dt = Math.min(clock.getDelta(), 0.05);
    var t = clock.elapsedTime;

    view.radius += (view.radiusTarget - view.radius) * Math.min(1, dt * 5);

    view.slide += (view.slideTarget - view.slide) * Math.min(1, dt * 9);
    if (Math.abs(view.slideTarget - view.slide) < 0.0005) view.slide = view.slideTarget;
    rackGroup.position.x = view.slide;

    var parX = drag.active ? 0 : view.pointer.x * 0.08;
    var parY = drag.active ? 0 : view.pointer.y * 0.05;
    camera.position.set(parX, view.camY + parY, view.radius);
    camera.lookAt(parX * 0.3, view.targetY + parY * 0.3, 0);

    var focus = items.length ? nearestItemIndex(view.slide) : -1;
    var moving = Math.abs(view.slideTarget - view.slide) > 0.02;

    for (var i = 0; i < items.length; i++) {
      var g = items[i];

      var emphCur = g.userData.emph || 0;
      var emphTo = (i === focus) ? 1 : 0;
      if (moving) emphTo *= 0.3;
      var emph = emphCur + (emphTo - emphCur) * Math.min(1, dt * 6);
      g.userData.emph = emph;

      g.rotation.z = Math.sin(t * 0.85 + g.userData.phase) * 0.011;
      g.rotation.x = Math.sin(t * 0.6 + g.userData.phase) * 0.007;
      g.rotation.y = (g.userData.index % 2 === 0 ? 1 : -1) * 0.012 * (1 - emph * 0.7);
      g.position.z = (g.userData.baseZ || RAIL.z) + emph * 0.32;

      var s = g.userData.baseScale || 1;
      var cur = g.scale.x;
      var target = s * (1 + emph * 0.045);
      if (g.userData.animDelay && g.userData.animDelay > 0) {
        g.userData.animDelay -= dt;
        target = 0.001;
      }
      g.scale.setScalar(cur + (target - cur) * Math.min(1, dt * 7));

      // 중앙에서 벗어난 옷은 아주 살짝 가라앉게 (컬러 틴트는 유지)
      var tint = g.userData.tint;
      if (tint) g.userData.mesh.material.color.copy(tint).multiplyScalar(0.94 + 0.06 * emph);
      if (g.userData.shadow) g.userData.shadow.material.opacity = 0.22 + 0.12 * emph;
    }

    if (items.length && focus !== cardIndex && !moving) updateCard(false);

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  function reveal() {
    buildTabs();
    stage.classList.add('cr3d-ready');
    if (el.loading) {
      el.loading.classList.add('cr3d-hide');
      setTimeout(function () {
        if (el.loading && el.loading.parentNode) el.loading.parentNode.removeChild(el.loading);
      }, 700);
    }
    if (!firstRenderDone) {
      firstRenderDone = true;
      window.__CRUSH3D_STATUS = 'webgl-ok';
    }
  }

  // 안전장치: 5초 뒤에도 준비 안 되면 그대로 표시
  setTimeout(function () {
    if (!firstRenderDone) {
      buildRack(currentCat, false);
      reveal();
    }
  }, 5000);

  window.addEventListener('resize', function () {
    W = stage.clientWidth || window.innerWidth;
    H = stage.clientHeight || window.innerHeight;
    aspect = W / H;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    var p = aspect < 1.0;
    var pre = viewPreset(p);
    camera.fov = pre.fov;
    camera.updateProjectionMatrix();
    if (p !== portrait) {
      portrait = p;
      view.camY = pre.camY;
      view.targetY = pre.targetY;
      view.radiusTarget = pre.radius;
      view.radius = view.radiusTarget;
    }
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    applySignScale();
  });

  document.documentElement.classList.add('cr3d-on');
  document.body.classList.add('cr3d-on');

  renderer.render(scene, camera);
  tick();

  function r3(n) { return Math.round(n * 1000) / 1000; }
  window.__CRUSH3D = {
    status: function () {
      return {
        webgl: !!renderer.getContext(),
        texturesLoaded: loadedCount + '/' + totalTex,
        items: items.length,
        category: currentCat,
        panelOpen: !!openId,
        clean: clean,
        sign: signDrawn ? 'ok' : 'wait'
      };
    },
    setClean: function (v) { setClean(v); },
    isClean: function () { return clean; },
    visibleCount: function () {
      var v3 = new THREE.Vector3();
      var n = 0;
      for (var i = 0; i < items.length; i++) {
        items[i].userData.mesh.getWorldPosition(v3);
        v3.project(camera);
        if (Math.abs(v3.x) <= 1.02 && v3.z < 1) n++;
      }
      return n;
    },
    debug: function () {
      return {
        camera: [r3(camera.position.x), r3(camera.position.y), r3(camera.position.z)],
        lookAtY: r3(view.targetY),
        radius: r3(view.radius),
        slide: r3(view.slide),
        slideTarget: r3(view.slideTarget),
        range: [r3(view.min), r3(view.max)],
        focus: items.length ? nearestItemIndex(view.slide) : -1,
        items: items.map(function (g) {
          return { id: g.userData.productId, x: r3(g.position.x + rackGroup.position.x) };
        })
      };
    },
    setSlide: function (v) { view.slideTarget = snapSlide(clamp(v, view.min, view.max)); },
    openCategory: function (id) { buildRack(id, true); },
    openPanel: function (id) {
      var g = items.filter(function (it) { return it.userData.productId === id; })[0] || items[0];
      if (g) openPanel(g.userData.productId, g);
    },
    closePanel: function () { closePanel(); }
  };
})();
