// models.js - 3D ralli oyunu araba modeli
// three.js r128, global THREE ile çalışır (script etiketiyle yüklenir, import yok)
// window.RalliModels = { createCar() }
// createCar() => THREE.Group, ileri yön +Z, her çağrıda yeni malzeme örnekleri

window.RalliModels = {
  createCar: function () {
    // Arabayı içeren ana grup. Tüm parçalar buraya eklenir.
    var car = new THREE.Group();
    car.name = "araba";

    // --- Malzemeler: her createCar() çağrısında YENI örnek oluşturulur ---
    // Paylaşılan material yoktur; bu sayfa bir arabayı boyayınca diğerleri bozulmaz.
    var matGovde = new THREE.MeshStandardMaterial({
      color: 0xcccccc,      // #cccccc, açık gri
      metalness: 0.0,       // metalik değil (mat)
      roughness: 0.9        // mat yüzey
    });
    var matTampon = new THREE.MeshStandardMaterial({
      color: 0x333333,      // koyu gri tamponlar
      metalness: 0.1,
      roughness: 0.9
    });
    var matSpoiler = new THREE.MeshStandardMaterial({
      color: 0x111111,      // çok koyu gri arka kanat
      metalness: 0.2,
      roughness: 0.8
    });
    var matTekerDis = new THREE.MeshStandardMaterial({
      color: 0x0a0a0a,      // siyah lastik
      metalness: 0.0,
      roughness: 1.0
    });
    var matJant = new THREE.MeshStandardMaterial({
      color: 0x888888,      // gri jant detayı
      metalness: 0.5,
      roughness: 0.4
    });
    var matFar = new THREE.MeshStandardMaterial({
      color: 0xffcc00,      // sarı ışık rengi
      emissive: 0xffcc00,   // emissive sarı
      emissiveIntensity: 2.0
    });
    var matStop = new THREE.MeshStandardMaterial({
      color: 0xff0000       // kırmızı fren ışığı
    });

    // === govde: ana gövde + kabin, tek Mesh, #cccccc, mat MeshStandardMaterial ===
    // Ölçüler: ~4.4 uzunluk (Z) x 1.9 genişlik (X) x 1.4 yükseklik (Y)
    // Düşük poligon BoxGeometry; spor ralli oranları, hafif eğik kabin izlenimi.
    var govdeGeo = new THREE.BoxGeometry(1.9, 1.2, 4.4);
    var govde = new THREE.Mesh(govdeGeo, matGovde);
    govde.name = "govde";
    govde.position.set(0, 0.8, 0); // gövde merkezi, tekerleklerin üstünde
    car.add(govde);

    // Ön ızgara detayı (gövdenin ön yüzünde, orta, hafif içeri)
    var ızgaraGeo = new THREE.BoxGeometry(0.9, 0.35, 0.12);
    var ızgara = new THREE.Mesh(ızgaraGeo, matTampon);
    ızgara.name = "izgara";
    ızgara.position.set(0, 0.75, 2.32);
    car.add(ızgara);

    // === tamponOn: ön tampon, koyu gri ===
    var tamponOnGeo = new THREE.BoxGeometry(1.75, 0.45, 0.55);
    var tamponOn = new THREE.Mesh(tamponOnGeo, matTampon);
    tamponOn.name = "tamponOn";
    tamponOn.position.set(0, 0.55, 2.5);
    car.add(tamponOn);

    // === tamponArka: arka tampon, koyu gri ===
    var tamponArkaGeo = new THREE.BoxGeometry(1.75, 0.45, 0.55);
    var tamponArka = new THREE.Mesh(tamponArkaGeo, matTampon);
    tamponArka.name = "tamponArka";
    tamponArka.position.set(0, 0.55, -2.5);
    car.add(tamponArka);

    // === spoyler: arka kanat ===
    var spoylerGeo = new THREE.BoxGeometry(1.7, 0.18, 0.5);
    var spoyler = new THREE.Mesh(spoylerGeo, matSpoiler);
    spoyler.name = "spoyler";
    spoyler.position.set(0, 1.45, -2.35);
    car.add(spoyler);

    // === tekerler: Group, içinde 4 teker Mesh ===
    // Her teker: CylinderGeometry, Z ekseninde rotateZ ile silindir ekseni X'e dönüştürülür,
    // böylece parent.rotation.x tekeri lastiğin çevirmesi gibi döndürür (tekerlek yatay eksende döner).
    // Doğru pivot noktası: geometri merkezi = tekerlek cubugu merkezi, mesh konumu = cubuk konumu.
    var tekerler = new THREE.Group();
    tekerler.name = "tekerler";

    var tekerRadius = 0.32;
    var tekerGenislik = 0.26; // silindir yüksekliği = eksen uzunluğu (X boyunca)

    // CylinderGeometry varsayılan olarak Y ekseninde uzanır.
    // rotateZ(Math.PI / 2) ile silindir ekseni X'e döndürülür.
    var tekerGeo = new THREE.CylinderGeometry(tekerRadius, tekerRadius, tekerGenislik, 10, 1, false);
    tekerGeo.rotateZ(Math.PI / 2);

    // Jant detayı (iç silindir, gri, aynı eksene dönmüş)
    var jantGeo = new THREE.CylinderGeometry(tekerRadius * 0.5, tekerRadius * 0.5, tekerGenislik + 0.02, 8, 1, false);
    jantGeo.rotateZ(Math.PI / 2);

    var tekerPozisyonlar = [
      { x: -0.9, z: 1.7 },   // sol ön
      { x: 0.9, z: 1.7 },    // sağ ön
      { x: -0.9, z: -1.7 },  // sol arka
      { x: 0.9, z: -1.7 }    // sağ arka
    ];

    tekerPozisyonlar.forEach(function (p) {
      // Lastik mesh'i (tekerler grubunun doğrudan child'ı = 4 adet Mesh)
      var teker = new THREE.Mesh(tekerGeo, matTekerDis);
      teker.position.set(p.x, 0.42, p.z);

      // Jant, tekerin child'ı olarak (tek mesh içinde iki renk olamayacağı için ayrı mesh)
      var jant = new THREE.Mesh(jantGeo, matJant);
      jant.position.set(0, 0, 0); // teker merkeziyle aynı
      teker.add(jant);

      tekerler.add(teker);
    });

    car.add(tekerler);

    // === farlar: 2 küçük emissive sarı mesh (ön, +Z tarafı) ===
    var farGeo = new THREE.BoxGeometry(0.28, 0.14, 0.1);

    var farSol = new THREE.Mesh(farGeo, matFar);
    farSol.name = "farlar";
    farSol.position.set(-0.7, 0.8, 2.48);
    car.add(farSol);

    var farSag = new THREE.Mesh(farGeo, matFar);
    farSag.name = "farlar";
    farSag.position.set(0.7, 0.8, 2.48);
    car.add(farSag);

    // === stoplar: 2 kırmızı mesh (arka, -Z tarafı) ===
    var stopGeo = new THREE.BoxGeometry(0.22, 0.14, 0.1);

    var stopSol = new THREE.Mesh(stopGeo, matStop);
    stopSol.name = "stoplar";
    stopSol.position.set(-0.7, 0.8, -2.48);
    car.add(stopSol);

    var stopSag = new THREE.Mesh(stopGeo, matStop);
    stopSag.name = "stoplar";
    stopSag.position.set(0.7, 0.8, -2.48);
    car.add(stopSag);

    return car;
  }
};