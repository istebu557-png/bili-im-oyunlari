// ============================================================================
// engine.js — Ralli 3D oyun çekirdek motoru (@engine iscisi)
// Proje kökü: ...\bilisim-oyunlari\oyun-21-ralli-3d
//
// Sağlayanlar:
//   window.RalliEngine = { init(mountEl) }
//   window.RalliEngine.hud = { hizGoster(v), sureGoster(s), checkpointGoster(a,b) }
//   window.RalliEngine.renkUygula(renkObj)
//
// Diğer iscilerle arayuz (guvenli fallback ile):
//   RalliMap.build(scene) → { baslangic, kontrolNoktalari, guncelle(dt) }
//   RalliModels.createCar() → THREE.Group (parçalar: govde, tamponOn, tamponArka, spoyler, tekerler, farlar, stoplar)
//   RalliRenk.uygula(arabaGroup, renkObj) / RalliRenk.arayuz(onSec)
//
// Turkce yorumlar.
//
// ============================================================================

/* global THREE, RalliMap, RalliModels, RalliRenk */

(function () {
  "use strict";

  function _var(name) {
    return typeof window[name] !== "undefined" ? window[name] : null;
  }

  function _fallbackCar() {
    var group = new THREE.Group();
    var govde = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 1.2, 4.4),
      new THREE.MeshStandardMaterial({ color: 0xcccccc })
    );
    govde.name = "govde";
    group.add(govde);

    var tekerler = new THREE.Group();
    tekerler.name = "tekerler";
    var tekerGeom = new THREE.CylinderGeometry(0.35, 0.35, 0.5, 16);
    tekerGeom.rotateZ(Math.PI / 2);
    var tekerMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    var pozisyonlar = [
      { x: -1.0, y: 0.35, z: 1.6 },
      { x: 1.0, y: 0.35, z: 1.6 },
      { x: -1.0, y: 0.35, z: -1.6 },
      { x: 1.0, y: 0.35, z: -1.6 },
    ];
    pozisyonlar.forEach(function (p) {
      var t = new THREE.Mesh(tekerGeom, tekerMat);
      t.position.set(p.x, p.y, p.z);
      tekerler.add(t);
    });
    group.add(tekerler);

    var tamponOn = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.6, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x444444 })
    );
    tamponOn.name = "tamponOn";
    tamponOn.position.set(0, 0, 2.4);
    group.add(tamponOn);

    var tamponArka = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.6, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x444444 })
    );
    tamponArka.name = "tamponArka";
    tamponArka.position.set(0, 0, -2.4);
    group.add(tamponArka);

    var spoyler = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.2, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x444444 })
    );
    spoyler.name = "spoyler";
    spoyler.position.set(0, 1.3, -2.3);
    group.add(spoyler);

    return group;
  }

  function _fallbackMap(scene) {
    var zemin = new THREE.Mesh(
      new THREE.PlaneGeometry(800, 800),
      new THREE.MeshStandardMaterial({ color: 0x3d7a4a })
    );
    zemin.rotation.x = -Math.PI / 2;
    scene.add(zemin);

    var isik = new THREE.HemisphereLight(0xffffff, 0x444444, 0.8);
    scene.add(isik);

    var yonlu = new THREE.DirectionalLight(0xffffff, 0.8);
    yonlu.position.set(50, 100, 50);
    scene.add(yonlu);

    return {
      baslangic: { x: 0, y: 0, z: 0, yaw: 0 },
      kontrolNoktalari: [
        { x: 0, z: 60, r: 8 },
        { x: 60, z: 0, r: 8 },
        { x: 0, z: -60, r: 8 },
        { x: -60, z: 0, r: 8 },
      ],
      guncelle: function (dt) {
        /* fallback harita icin animasyon yok */
      },
    };
  }

  window.RalliEngine = {
    hud: {
      hizGoster: function (v) {},
      sureGoster: function (s) {},
      checkpointGoster: function (a, b) {},
    },

    renkUygula: function (renkObj) {},

    init: function (mountEl) {
      var renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(mountEl.clientWidth, mountEl.clientHeight);
      renderer.setPixelRatio(window.devicePixelRatio || 1);
      mountEl.appendChild(renderer.domElement);

      var scene = new THREE.Scene();
      scene.background = new THREE.Color(0x87ceeb);
      scene.fog = new THREE.Fog(0x87ceeb, 50, 400);

      var camera = new THREE.PerspectiveCamera(60, mountEl.clientWidth / mountEl.clientHeight, 0.1, 1000);
      camera.position.set(0, 5, -8);

      var hedef = new THREE.Vector3(0, 0, 0);

      var ambient = new THREE.AmbientLight(0xffffff, 0.5);
      scene.add(ambient);
      var dirLight = new THREE.DirectionalLight(0xffffff, 1);
      dirLight.position.set(30, 60, 30);
      dirLight.castShadow = true;
      scene.add(dirLight);

      var map = null;
      if (_var("RalliMap")) {
        map = RalliMap.build(scene);
      } else {
        map = _fallbackMap(scene);
      }

      var araba = null;
      if (_var("RalliModels")) {
        araba = RalliModels.createCar();
      } else {
        araba = _fallbackCar();
      }
      scene.add(araba);

      var renkUygula = function (renkObj) {
        if (_var("RalliRenk")) {
          RalliRenk.uygula(araba, renkObj);
        }
      };
      window.RalliEngine.renkUygula = renkUygula;

      window.RalliEngine.arabayiBoya = function (renkObj) {
        if (_var("RalliRenk")) {
          RalliRenk.uygula(araba, renkObj);
        }
      };

      var fizik = {
        hiz: 0,
        direksiyon: 0,
        elFreni: false,
        pozisyon: new THREE.Vector3(),
        yon: new THREE.Vector3(0, 0, 1),
        yaw: 0,
      };

      var baslangic = map && map.baslangic ? map.baslangic : { x: 0, y: 0, z: 0, yaw: 0 };
      araba.position.set(baslangic.x || 0, baslangic.y || 0, baslangic.z || 0);
      araba.rotation.y = baslangic.yaw || 0;
      fizik.yaw = baslangic.yaw || 0;
      fizik.pozisyon.copy(araba.position);

      var MAX_HIZ = 45;
      var IVME = 22;
      var FREN = 30;
      var SURTUNME = 6;
      var YAVASLAMA = 4;
      var MAX_DIREKSIYON = 0.55;
      var DRIFT_KACAK = 0.15;

      var tuslar = {};
      window.addEventListener("keydown", function (e) {
        tuslar[e.code] = true;
      });
      window.addEventListener("keyup", function (e) {
        tuslar[e.code] = false;
      });

      function _okuGiris() {
        var ileri = 0;
        var yan = 0;
        if (tuslar["ArrowUp"] || tuslar["KeyW"]) ileri = 1;
        if (tuslar["ArrowDown"] || tuslar["KeyS"]) ileri = -1;
        if (tuslar["ArrowLeft"] || tuslar["KeyA"]) yan = -1;
        if (tuslar["ArrowRight"] || tuslar["KeyD"]) yan = +1;
        fizik.elFreni = !!tuslar["Space"];
        return { ileri: ileri, yan: yan };
      }

      var kameraOfset = new THREE.Vector3(0, 4.5, -9);
      var kameraYumusaklik = 0.12;

      function _guncelleKamera(dt) {
        var ileri = new THREE.Vector3(0, 0, 1).applyQuaternion(araba.quaternion);
        var sag = new THREE.Vector3(1, 0, 0).applyQuaternion(araba.quaternion);

        var hedefKamera = araba.position.clone()
          .add(ileri.clone().multiplyScalar(kameraOfset.z))
          .add(sag.clone().multiplyScalar(kameraOfset.x))
          .add(new THREE.Vector3(0, kameraOfset.y, 0));

        camera.position.lerp(hedefKamera, kameraYumusaklik);
        var bakis = araba.position.clone().add(ileri.clone().multiplyScalar(12));
        camera.lookAt(bakis);
      }

      function _fizikAdim(dt) {
        var g = _okuGiris();

        if (g.ileri !== 0) {
          fizik.hiz += g.ileri * IVME * dt;
        } else {
          var cizgiSurtunme = fizik.elFreni ? SURTUNME * 1.8 : SURTUNME;
          var yon = fizik.hiz > 0 ? 1 : fizik.hiz < 0 ? -1 : 0;
          fizik.hiz -= yon * cizgiSurtunme * dt;
          if (Math.abs(fizik.hiz) < cizgiSurtunme * dt) fizik.hiz = 0;
        }

        if (fizik.hiz > MAX_HIZ) fizik.hiz = MAX_HIZ;
        if (fizik.hiz < -MAX_HIZ * 0.5) fizik.hiz = -MAX_HIZ * 0.5;

        var hizFaktor = Math.max(0.25, 1 - Math.abs(fizik.hiz) / (MAX_HIZ * 2));
        var hedefDireksiyon = g.yan * MAX_DIREKSIYON * hizFaktor;
        fizik.direksiyon += (hedefDireksiyon - fizik.direksiyon) * 6 * dt;

        var donusOrani = fizik.direksiyon * (Math.abs(fizik.hiz) / 25 + 0.1);
        if (fizik.elFreni) {
          donusOrani *= 0.5;
          fizik.yaw += donusOrani * dt * 0.6;
          var yanKasma = new THREE.Vector3(1, 0, 0).applyQuaternion(araba.quaternion);
          fizik.pozisyon.add(yanKasma.multiplyScalar(-fizik.direksiyon * Math.abs(fizik.hiz) * DRIFT_KACAK * dt));
        } else {
          fizik.yaw += donusOrani * dt;
        }

        var ileriYon = new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler(0, fizik.yaw, 0, "YXZ"));
        var hareket = ileriYon.clone().multiplyScalar(fizik.hiz * dt);
        fizik.pozisyon.add(hareket);

        araba.position.copy(fizik.pozisyon);
        araba.rotation.y = fizik.yaw;

        var tekerAci = (fizik.hiz * dt) / 0.35;
        araba.traverse(function (cocuk) {
          if (cocuk.name === "tekerler") {
            cocuk.children.forEach(function (t) {
              t.rotation.x += tekerAci;
            });
          }
        });
      }

      var sonZaman = performance.now();
      var sure = 0;
      var mevcutCheckpoint = 0;

      function animate() {
        requestAnimationFrame(animate);

        var simdi = performance.now();
        var dt = (simdi - sonZaman) / 1000;
        sonZaman = simdi;
        if (dt > 0.1) dt = 0.1;

        _fizikAdim(dt);
        _guncelleKamera(dt);

        if (map && map.guncelle) map.guncelle(dt);

        sure += dt;

        var kmh = Math.abs(fizik.hiz) * 3.6;
        if (window.RalliEngine.hud.hizGoster) window.RalliEngine.hud.hizGoster(kmh);
        if (window.RalliEngine.hud.sureGoster) window.RalliEngine.hud.sureGoster(sure);

        if (map && map.kontrolNoktalari) {
          var kn = map.kontrolNoktalari[mevcutCheckpoint % map.kontrolNoktalari.length];
          if (kn) {
            var dx = araba.position.x - kn.x;
            var dz = araba.position.z - kn.z;
            var mesafe = Math.sqrt(dx * dx + dz * dz);
            if (mesafe < kn.r) {
              mevcutCheckpoint++;
              if (window.RalliEngine.hud.checkpointGoster) {
                window.RalliEngine.hud.checkpointGoster(mevcutCheckpoint, map.kontrolNoktalari.length);
              }
            }
          }
        }

        renderer.render(scene, camera);
      }

      window.addEventListener("resize", function () {
        var gen = mountEl.clientWidth;
        var yuk = mountEl.clientHeight;
        renderer.setSize(gen, yuk);
        camera.aspect = gen / yuk;
        camera.updateProjectionMatrix();
      });

      animate();
    },
  };
})();

// ============================================================================
// Baslik: Ralli 3D çekirdek motoru — engine.js (@engine)
// RalliEngine.init(mountEl) + RalliEngine.hud + RalliEngine.renkUygula
// Guvenli fallback: RalliMap / RalliModels / RalliRenk yoksa tek basina calisir
// Duzeltmeler: (1) kamera clone() ile vektor koruma, (2) orijine-cekme satiri silindi
// ============================================================================
