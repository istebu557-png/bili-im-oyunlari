// map.js — 3D ralli oyunu harita modülü
// three.js r128, global THREE (script etiketiyle yüklenir, import yok)
// Türkçe yorumlar

window.RalliMap = {
  // Sahneye haritayı ekler ve parkur meta verisini döner.
  build: function(scene) {
    // (1) Zemin: 800x800 düz çim yeşili PlaneGeometry (y=0 düzlemi)
    var zeminGeo = new THREE.PlaneGeometry(800, 800);
    zeminGeo.rotateX(-Math.PI / 2);
    var zeminMat = new THREE.MeshStandardMaterial({ color: 0x4a7c59 });
    var zemin = new THREE.Mesh(zeminGeo, zeminMat);
    zemin.receiveShadow = true;
    scene.add(zemin);

    // (2) Yol: CatmullRomCurve3 ile 8-10 virajlı kapalı ralli parkuru (~700 birim)
    // + curve üzerinden hesaplanan düz asfalt şerit mesh'i (iki sıra vertex, y=0.05)
    var yolNoktalari = [
      new THREE.Vector3(  0, 0,   0),
      new THREE.Vector3( 90, 0,  40),
      new THREE.Vector3(170, 0,  20),
      new THREE.Vector3(240, 0, -50),
      new THREE.Vector3(270, 0,-130),
      new THREE.Vector3(230, 0,-200),
      new THREE.Vector3(150, 0,-240),
      new THREE.Vector3( 50, 0,-250),
      new THREE.Vector3(-30, 0,-230),
      new THREE.Vector3(-100,0,-170),
      new THREE.Vector3(-150,0,-90),
      new THREE.Vector3(-170,0,  10),
      new THREE.Vector3(-160,0,  90),
      new THREE.Vector3(-120,0,160),
      new THREE.Vector3( -60,0,200),
      new THREE.Vector3(  0,0,180),
      new THREE.Vector3( 60,0,140),
      new THREE.Vector3(110,0, 80),
      new THREE.Vector3( 40,0, 20)
    ];
    var curve = new THREE.CatmullRomCurve3(yolNoktalari, true, 'centripetal');

    var segmentSayisi = 128;
    var yolGenisligi = 10;
    var positions = [];
    var solKenar = [];
    var sagKenar = [];
    for (var i = 0; i <= segmentSayisi; i++) {
      var t = i / segmentSayisi;
      var p = curve.getPointAt(t);
      var tangent = curve.getTangentAt(t);
      var normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
      var sol = p.clone().add(normal.multiplyScalar(yolGenisligi / 2));
      var sag = p.clone().sub(normal.multiplyScalar(yolGenisligi / 2));
      positions.push(sol.x, 0.05, sol.z, sag.x, 0.05, sag.z);
      solKenar.push(sol.x, 0.06, sol.z);
      sagKenar.push(sag.x, 0.06, sag.z);
    }
    var yolGeo = new THREE.BufferGeometry();
    yolGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    var indices = [];
    for (var i = 0; i < segmentSayisi; i++) {
      var a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    yolGeo.setIndex(indices);
    yolGeo.computeVertexNormals();
    var yolMat = new THREE.MeshStandardMaterial({ color: 0x555555 });
    var yol = new THREE.Mesh(yolGeo, yolMat);
    yol.receiveShadow = true;
    scene.add(yol);

    // Kenar çizgileri (beyaz, iki LineLoop)
    var kenarMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    var solGeo = new THREE.BufferGeometry().setFromPoints(solKenar.map(function(v){return new THREE.Vector3(v[0],v[1],v[2]);}));
    var sagGeo = new THREE.BufferGeometry().setFromPoints(sagKenar.map(function(v){return new THREE.Vector3(v[0],v[1],v[2]);}));
    scene.add(new THREE.LineLoop(solGeo, kenarMat));
    scene.add(new THREE.LineLoop(sagGeo, kenarMat));

    // (3) Dönüş değeri: başlangıç, kontrol noktaları (curve.getPointAt), güncelleme
    var basP = curve.getPointAt(0);
    var basT = curve.getTangentAt(0);
    var baslangic = { x: basP.x, y: 0, z: basP.z, yaw: Math.atan2(basT.x, basT.z) };
    var kontrolNoktalari = [];
    var kpSayisi = 8;
    for (var i = 0; i < kpSayisi; i++) {
      var tp = i / (kpSayisi - 1);
      var pp = curve.getPointAt(tp);
      kontrolNoktalari.push({ x: pp.x, z: pp.z, r: 8 });
    }

    // === ATMOSFER ===
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.Fog(0x87ceeb, 120, 750);
    var hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
    scene.add(hemiLight);
    var dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight.position.set(120, 160, 90);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 600;
    dirLight.shadow.camera.left = -250;
    dirLight.shadow.camera.right = 250;
    dirLight.shadow.camera.top = 250;
    dirLight.shadow.camera.bottom = -250;
    scene.add(dirLight);

    // === DEKOR: AGACLAR (kon+silindir, 25 adet, yol disina) ===
    var agacT = new THREE.CylinderGeometry(0.4, 0.6, 3);
    var agacK = new THREE.ConeGeometry(0.8, 2.5, 8);
    var agacMatT = new THREE.MeshStandardMaterial({ color: 0x5d4037 });
    var agacMatK = new THREE.MeshStandardMaterial({ color: 0x2e7d32 });
    for (var i = 0; i < 25; i++) {
      var t = (i + 0.3) / 25;
      var p = curve.getPointAt(t);
      var tangent = curve.getTangentAt(t);
      var normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
      var mesafe = 14 + (i % 3) * 3;
      var side = (i % 2 === 0) ? 1 : -1;
      var tp = p.clone().add(normal.multiplyScalar(mesafe * side));
      var agac = new THREE.Group();
      var gv = new THREE.Mesh(agacT, agacMatT);
      gv.position.y = 1.5;
      gv.castShadow = true;
      gv.receiveShadow = true;
      var gk = new THREE.Mesh(agacK, agacMatK);
      gk.position.y = 3.2;
      gk.castShadow = true;
      gk.receiveShadow = true;
      agac.add(gv);
      agac.add(gk);
      agac.position.copy(tp);
      agac.position.y = 0;
      scene.add(agac);
    }

    // === DEKOR: KAYALAR (dodecahedron, 12 adet) ===
    var kayaGeo = new THREE.DodecahedronGeometry(1.6, 0);
    var kayaMat = new THREE.MeshStandardMaterial({ color: 0x7f7f7f });
    for (var i = 0; i < 12; i++) {
      var t = (i + 0.5) / 12;
      var p = curve.getPointAt(t);
      var tangent = curve.getTangentAt(t);
      var normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
      var mesafe = 22 + (i % 4) * 5;
      var side = (i % 2 === 0) ? 1 : -1;
      var kp = p.clone().add(normal.multiplyScalar(mesafe * side));
      var kaya = new THREE.Mesh(kayaGeo, kayaMat);
      kaya.position.copy(kp);
      kaya.position.y = 1.2;
      kaya.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      kaya.castShadow = true;
      kaya.receiveShadow = true;
      scene.add(kaya);
    }

    // === DEKOR: BARIYER BLOKLARI (kirmizi-beyaz, virajlarda) ===
    var barGeo = new THREE.BoxGeometry(1.2, 0.8, 2.5);
    var barMatK = new THREE.MeshStandardMaterial({ color: 0xe5484d });
    var barMatB = new THREE.MeshStandardMaterial({ color: 0xffffff });
    [0.12, 0.28, 0.45, 0.62, 0.78].forEach(function(t) {
      var p = curve.getPointAt(t);
      var tangent = curve.getTangentAt(t);
      var normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
      var mesafe = 6.5;
      var bp = p.clone().add(normal.multiplyScalar(mesafe));
      for (var j = 0; j < 3; j++) {
        var bp2 = bp.clone().add(tangent.multiplyScalar((j - 1) * 3));
        var b1 = new THREE.Mesh(barGeo, barMatK);
        b1.position.copy(bp2);
        b1.position.y = 0.4;
        b1.castShadow = true;
        b1.receiveShadow = true;
        scene.add(b1);
        var b2 = new THREE.Mesh(barGeo, barMatB);
        b2.position.copy(bp2);
        b2.position.y = 0.4;
        b2.position.z += 1.4;
        b2.scale.set(1.2, 0.8, 0.4);
        b2.castShadow = true;
        b2.receiveShadow = true;
        scene.add(b2);
      }
    });

    // === DEKOR: START/FINIS KAPISI (iki direk + kemer, curve.getPointAt(0)) ===
    var sp = curve.getPointAt(0);
    var st = curve.getTangentAt(0);
    var sn = new THREE.Vector3(-st.z, 0, st.x).normalize();
    var kapıGeo = new THREE.BoxGeometry(0.4, 4, 0.4);
    var kapıMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    var direkMesafe = 7;
    var d1 = new THREE.Mesh(kapıGeo, kapıMat);
    d1.position.set(sp.x + sn.x * direkMesafe, 2, sp.z + sn.z * direkMesafe);
    d1.castShadow = true;
    d1.receiveShadow = true;
    scene.add(d1);
    var d2 = new THREE.Mesh(kapıGeo, kapıMat);
    d2.position.set(sp.x - sn.x * direkMesafe, 2, sp.z - sn.z * direkMesafe);
    d2.castShadow = true;
    d2.receiveShadow = true;
    scene.add(d2);
    var kemerGeo = new THREE.BoxGeometry(direkMesafe * 2, 0.5, 0.2);
    var kemerMat = new THREE.MeshStandardMaterial({ color: 0xffd700 });
    var kemer = new THREE.Mesh(kemerGeo, kemerMat);
    kemer.position.copy(sp);
    kemer.position.y = 2.25;
    kemer.rotation.y = Math.atan2(sn.x, sn.z);
    kemer.castShadow = true;
    kemer.receiveShadow = true;
    scene.add(kemer);

    return {
      baslangic: baslangic,
      kontrolNoktalari: kontrolNoktalari,
      guncelle: function(dt) {
        // Şimdilik animasyonlu harita öğesi yok
      }
    };
  }
};
