(function () {
  "use strict";

  /* ========================================================================
   * Ralli 3D oyunu - araba renklendirme sistemi (renk.js)
   * Saf DOM/CSS/JS. three.js gerektirmez; global THREE yok sayılır.
   * Yalnızca bu dosya düzenlenir, diğer dosyalara dokunulmaz.
   *
   * Sağlanan API'ler:
   *   (1) window.RalliRenk.arayuz(onSec)
   *       Sayfanın sağ-altına sabit koyu-tema renk seçici paneli ekler.
   *       Swatch tıklandığında onSec(renkObj) çağrılır.
   *   (2) window.RalliRenk.uygula(arabaGroup, renkObj)
   *       THREE.Group içindeki "govde","tamponOn","tamponArka","spoyler"
   *       meshlerinin malzeme renklerini günceller ve şeritleri yeniden çizer.
   *
   * renkObj = {govde:"#rrggbb", tampon:"#rrggbb", spoyler:"#rrggbb",
   *            serit:null|"dortgen"|"yan"}
   * ======================================================================== */

  var Tema = {
    zemin: "#16202a",   // panel zemin rengi
    cerceve: "#2a3540", // panel çerçeve rengi
    vurgu: "#3ddc97",   // vurgu / seçili swatch rengi (ralli yeşili)
    yazı: "#dfe7e3",    // yazı rengi
    font: "'Courier New', Courier, monospace"
  };

  /* ========================================================================
   * Renk paleti (12 adet). Her renk için gövde/tampon/spoyler tonları ve
   * opsiyonel şerit stili (serit: null | "dortgen" | "yan").
   * ======================================================================== */
  var RENKLER = [
    { ad: "Ralli Yeşili", govde: "#3ddc97", tampon: "#2a7a5c", spoyler: "#1e5a44", serit: null },
    { ad: "Turuncu", govde: "#f0a202", tampon: "#b36b00", spoyler: "#7a4700", serit: "dortgen" },
    { ad: "Kırmızı", govde: "#e5484d", tampon: "#8f2e32", spoyler: "#5a1c1e", serit: "yan" },
    { ad: "Mavi", govde: "#3b82f6", tampon: "#1e4fd0", spoyler: "#0d2e8a", serit: null },
    { ad: "Sarı", govde: "#f7d718", tampon: "#b39a00", spoyler: "#7a6800", serit: "dortgen" },
    { ad: "Beyaz", govde: "#ffffff", tampon: "#d9d9d9", spoyler: "#bfbfbf", serit: "yan" },
    { ad: "Siyah", govde: "#111111", tampon: "#080808", spoyler: "#030303", serit: null },
    { ad: "Gümüş", govde: "#c0c0c0", tampon: "#9a9a9a", spoyler: "#7a7a7a", serit: null },
    { ad: "Neon Mor", govde: "#bf00ff", tampon: "#8a00c4", spoyler: "#5a0082", serit: "yan" },
    { ad: "Gökkuşağı", govde: "#3ddc97", tampon: "#4a9e7e", spoyler: "#2e7a5f", serit: "yan", ozel: "gokkusagi" },
    { ad: "Koyu Grafit", govde: "#4a4a4a", tampon: "#333333", spoyler: "#222222", serit: "dortgen" },
    { ad: "Deniz Mavisi", govde: "#1e6fd0", tampon: "#124a8f", spoyler: "#0b2e5c", serit: null }
  ];

  var PANEL_ID = "ralli-renk-panel";
  var STIL_ID = "ralli-renk-stil";
  var SERIT_ETIKET = "__ralliSerit__"; // eklenen şerit mesh'lerinin işaretleyici adı

  /* Hex "#rrggbb" -> [r, g, b] (0-255). 3 haneli kısa formu da destekler. */
  function hexToRgb(hex) {
    var h = String(hex).replace("#", "");
    if (h.length === 3) {
      h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    }
    return [
      parseInt(h.substr(0, 2), 16) || 0,
      parseInt(h.substr(2, 2), 16) || 0,
      parseInt(h.substr(4, 2), 16) || 0
    ];
  }

  /* Görsel parlaklık (0-255). Açık renklerde karanlık, koyu renklerde beyaz şerit. */
  function renkParlakligi(hex) {
    var rgb = hexToRgb(hex);
    return 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2];
  }

  /* Gövde rengine kontrast veren şerit rengi. */
  function kontrastRenk(hex) {
    return renkParlakligi(hex) > 160 ? "#111111" : "#ffffff";
  }

  /* renkObj'nin derin kopyasını döndür (onSec çağrıları paleti bozmasın). */
  function renkKopyala(renkObj) {
    return {
      govde: renkObj.govde,
      tampon: renkObj.tampon,
      spoyler: renkObj.spoyler,
      serit: renkObj.serit
    };
  }

  /* Bir mesh'in (veya materyal dizisinin) rengini ayarlar. */
  function parcayaRenkUygula(nesne, renk) {
    if (!nesne || !renk) return;
    var boyama = function (materyal) {
      if (!materyal) return;
      if (materyal.color && typeof materyal.color.set === "function") {
        materyal.color.set(renk);
      }
    };
    if (Array.isArray(nesne.material)) {
      nesne.material.forEach(boyama);
    } else {
      boyama(nesne.material);
    }
  }

  /* Tüm önceki şerit mesh'lerini gruptan kaldırır (tekrar uygulama temizliği). */
  function seritleriTemizle(arabaGroup) {
    if (!arabaGroup) return;
    var onceki = arabaGroup._ralliSeritler || [];
    onceki.forEach(function (nesne) {
      if (nesne && nesne.parent && typeof nesne.parent.remove === "function") {
        nesne.parent.remove(nesne);
      }
    });
    arabaGroup._ralliSeritler = [];
  }

  function seritKaydet(arabaGroup, mesh) {
    if (!arabaGroup || !mesh) return;
    if (!arabaGroup._ralliSeritler) arabaGroup._ralliSeritler = [];
    arabaGroup._ralliSeritler.push(mesh);
  }

  /* Gövde mesh'ini bulur ve sınır kutusunu (Box3) döndürür. */
  function govdeBilgisi(arabaGroup) {
    var govde = null;
    arabaGroup.traverse(function (nesne) {
      if (nesne && nesne.name === "govde" && nesne.geometry) {
        govde = nesne;
      }
    });
    if (!govde) return null;
    var box = new THREE.Box3().setFromObject(govde);
    return { mesh: govde, box: box };
  }

  /* serit == "dortgen": gövde üstüne ince kontrastlı orta şerit. */
  function seritDortgenEkle(arabaGroup, govdeRenk) {
    var bilgi = govdeBilgisi(arabaGroup);
    if (!bilgi || typeof THREE === "undefined") return;
    var box = bilgi.box;
    var uzunluk = Math.max(0.1, box.max.z - box.min.z); // ileri yön +Z
    var genislik = Math.max(0.1, box.max.x - box.min.x);
    var geometri = new THREE.BoxGeometry(genislik * 0.10, 0.05, uzunluk * 0.92);
    var malzeme = new THREE.MeshBasicMaterial({ color: kontrastRenk(govdeRenk) });
    var serit = new THREE.Mesh(geometri, malzeme);
    serit.position.set(0, box.max.y + 0.025, 0); // gövde üstü, ortada
    serit.name = SERIT_ETIKET;
    serit.renderOrder = 999;
    arabaGroup.add(serit);
    seritKaydet(arabaGroup, serit);
  }

  /* serit == "yan": gövdenin sol ve sağ yanına şeritler. */
  function seritYanEkle(arabaGroup, govdeRenk) {
    var bilgi = govdeBilgisi(arabaGroup);
    if (!bilgi || typeof THREE === "undefined") return;
    var box = bilgi.box;
    var merkeziY = (box.min.y + box.max.y) / 2;
    var uzunluk = Math.max(0.1, box.max.z - box.min.z);
    var genislik = Math.max(0.1, box.max.x - box.min.x);
    var geometri = new THREE.BoxGeometry(0.05, (box.max.y - box.min.y) * 0.8, uzunluk * 0.85);
    var malzeme = new THREE.MeshBasicMaterial({ color: kontrastRenk(govdeRenk) });
    ["sol", "sag"].forEach(function (yon) {
      var serit = new THREE.Mesh(geometri, malzeme);
      serit.position.set(
        yon === "sol" ? -(genislik / 2 + 0.03) : (genislik / 2 + 0.03),
        merkeziY,
        0
      );
      serit.name = SERIT_ETIKET;
      serit.renderOrder = 999;
      arabaGroup.add(serit);
      seritKaydet(arabaGroup, serit);
    });
  }

  /* ========================================================================
   * API (2): arabaGroup üzerindeki parçaları boyar ve şeritleri günceller.
   * traverse ile isim eşleştirmesi yapılır, material.color.set ile boya.
   * ======================================================================== */
  function uygula(arabaGroup, renkObj) {
    if (!arabaGroup || typeof arabaGroup.traverse !== "function") {
      console.warn("RalliRenk.uygula: arabaGroup eksik veya traverse metodu yok.");
      return;
    }
    if (!renkObj) renkObj = {};

    var govdeRenk = renkObj.govde || "#cccccc";
    var tamponRenk = renkObj.tampon || "#666666";
    var spoylerRenk = renkObj.spoyler || "#333333";

    // Önceki şeritleri temizle, sonra yeniden uygula.
    seritleriTemizle(arabaGroup);

    arabaGroup.traverse(function (nesne) {
      if (!nesne || !nesne.name) return;
      var hedef = null;
      switch (nesne.name) {
        case "govde":
          hedef = govdeRenk;
          break;
        case "tamponOn":
        case "tamponArka":
          hedef = tamponRenk;
          break;
        case "spoyler":
          hedef = spoylerRenk;
          break;
        default:
          return;
      }
      parcayaRenkUygula(nesne, hedef);
    });

    if (renkObj.serit === "dortgen") {
      seritDortgenEkle(arabaGroup, govdeRenk);
    } else if (renkObj.serit === "yan") {
      seritYanEkle(arabaGroup, govdeRenk);
    }
  }

  /* ========================================================================
   * API (1): sayfanın sağ-altına sabit renk seçici paneli ekler.
   * Koyu tema, monospace font, mobilde Dokunma hedefleri >= 32px (44px swatch).
   * ======================================================================== */
  function arayuz(onSec) {
    // Mobil viewport'u garanti et.
    if (!document.querySelector('meta[name="viewport"]')) {
      var vp = document.createElement("meta");
      vp.name = "viewport";
      vp.content = "width=device-width, initial-scale=1";
      document.head.appendChild(vp);
    }

    var stil = document.getElementById(STIL_ID);
    if (!stil) {
      stil = document.createElement("style");
      stil.id = STIL_ID;
      stil.textContent =
        "#" + PANEL_ID + "{" +
        "position:fixed;bottom:16px;right:16px;width:270px;max-width:92vw;" +
        "background:" + Tema.zemin + ";" +
        "border:1px solid " + Tema.cerceve + ";" +
        "border-radius:10px;padding:14px 12px 12px 12px;" +
        "box-sizing:border-box;z-index:2147483647;font-family:" + Tema.font + ";" +
        "color:" + Tema.yazı + ";" +
        "font-size:13px;box-shadow:0 8px 24px rgba(0,0,0,0.55);" +
        "user-select:none;-webkit-tap-highlight-color:transparent;" +
        "}" +
        "#" + PANEL_ID + " .baslik{" +
        "font-size:15px;font-weight:bold;color:" + Tema.vurgu + ";" +
        "margin-bottom:10px;letter-spacing:0.08em;" +
        "}" +
        "#" + PANEL_ID + " .swatch-listesi{" +
        "display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;" +
        "}" +
        "#" + PANEL_ID + " button.swatch{" +
        "width:44px;height:44px;border-radius:50%;border:2px solid " + Tema.cerceve + ";" +
        "background:#555;cursor:pointer;padding:0;display:flex;" +
        "align-items:center;justify-content:center;" +
        "touch-action:manipulation;-webkit-appearance:none;" +
        "}" +
        "#" + PANEL_ID + " button.swatch:active{" +
        "transform:scale(0.92);" +
        "}" +
        "#" + PANEL_ID + " button.swatch.secili{" +
        "border-color:" + Tema.vurgu + ";" +
        "box-shadow:0 0 0 3px rgba(61,220,151,0.35),inset 0 0 0 2px #fff;" +
        "}" +
        "#" + PANEL_ID + " .secili-bilgi{" +
        "font-size:12px;border-top:1px solid " + Tema.cerceve + ";" +
        "padding-top:8px;color:" + Tema.yazı + ";" +
        "}" +
        "#" + PANEL_ID + " .secili-bilgi .ad{" +
        "color:" + Tema.vurgu + ";" +
        "}";
      document.head.appendChild(stil);
    }

    var panel = document.getElementById(PANEL_ID);
    if (!panel) {
      panel = document.createElement("div");
      panel.id = PANEL_ID;
      panel.setAttribute("role", "listbox");
      panel.setAttribute("aria-label", "Ralli araba renklendirme paneli");
      document.body.appendChild(panel);
    }

    panel.innerHTML = ""; // tekrarlı çağrılar temiz çizim yapar

    var baslik = document.createElement("div");
    baslik.className = "baslik";
    baslik.textContent = "Ralli Renk";
    panel.appendChild(baslik);

    var liste = document.createElement("div");
    liste.className = "swatch-listesi";
    panel.appendChild(liste);

    function secimGuncelle(index) {
      var butonlar = liste.querySelectorAll("button.swatch");
      butonlar.forEach(function (b, i) {
        if (i === index) {
          b.classList.add("secili");
          b.setAttribute("aria-checked", "true");
        } else {
          b.classList.remove("secili");
          b.setAttribute("aria-checked", "false");
        }
      });
      var renk = RENKLER[index];
      var bilgi = panel.querySelector(".secili-bilgi");
      if (bilgi) {
        bilgi.innerHTML = "Seçili: <span class=\"ad\">" + renk.ad + "</span>";
      }
      if (typeof onSec === "function") {
        onSec(renkKopyala(renk));
      }
    }

    RENKLER.forEach(function (renk, i) {
      var dugme = document.createElement("button");
      dugme.type = "button";
      dugme.role = "option";
      dugme.className = "swatch";
      dugme.setAttribute("aria-checked", "false");
      dugme.title = renk.ad;
      dugme.style.background = renk.ozel === "gokkusagi"
        ? "conic-gradient(#ff0000,#ff7f00,#ffff00,#00ff00,#0000ff,#4b0082,#8a2be2)"
        : renk.govde;
      if (renk.ozel === "gokkusagi") {
        dugme.style.borderColor = Tema.vurgu;
      }

      dugme.addEventListener("click", function () {
        secimGuncelle(i);
      });

      liste.appendChild(dugme);
    });

    var bilgi = document.createElement("div");
    bilgi.className = "secili-bilgi";
    panel.appendChild(bilgi);

    // Varsayılan ilk rengi seç ve motoru haberdar et.
    secimGuncelle(0);
  }

  window.RalliRenk = window.RalliRenk || {};
  window.RalliRenk.arayuz = arayuz;
  window.RalliRenk.uygula = uygula;
  window.RalliRenk.seritleriTemizle = seritleriTemizle;
  window.RalliRenk.RENKLER = RENKLER;
})();
