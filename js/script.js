/* =========================================================
   CINEradar — ANA JAVASCRIPT DOSYASI
   1) Masaüstü ve mobil uyumlu, kasma yapmayan gerçekçi fener efekti
   2) Sağda kaydırdıkça yüzen Mısır Floating Action Button (Yukarı Çık)
   3) Deneyim formu doğrulama, görsel önizleme, URL salon seçimi
   4) İstanbul sinema rehberi filtreleme, salon detay akordeon ve fotoğraf lightbox
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const hareketAzaltTercihi = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dokunmatikCihazMi = () => window.matchMedia("(pointer: coarse)").matches;

  /* 1. YUMUŞAK VE AKICI FENER EFEKTİ (Yalnızca Fine Pointer + Hareket İzniyle) */
  const fenerAlani = document.getElementById("fener-alani");
  const fenerIsik = document.getElementById("fener-isik-izi");
  const fenerButon = document.getElementById("fener-isik-buton");

  if (fenerAlani && fenerIsik) {
    let hedefX = 0;
    let hedefY = 0;
    let mevcutX = 0;
    let mevcutY = 0;
    let merkezHazir = false;
    let animasyonId = null;

    const animasyonuDurdur = () => {
      if (animasyonId !== null) {
        cancelAnimationFrame(animasyonId);
        animasyonId = null;
      }
    };

    const merkezeSabitle = () => {
      const kutu = fenerAlani.getBoundingClientRect();
      mevcutX = kutu.width / 2;
      mevcutY = kutu.height / 2;
      hedefX = mevcutX;
      hedefY = mevcutY;
      merkezHazir = true;
      fenerAlani.style.setProperty("--fener-x", "50%");
      fenerAlani.style.setProperty("--fener-y", "50%");
    };

    const konumuUygula = () => {
      if (fenerAlani.classList.contains("fener-isik-acik") || hareketAzaltTercihi() || dokunmatikCihazMi()) {
        animasyonId = null;
        return;
      }

      mevcutX += (hedefX - mevcutX) * 0.14;
      mevcutY += (hedefY - mevcutY) * 0.14;

      fenerAlani.style.setProperty("--fener-x", `${mevcutX.toFixed(1)}px`);
      fenerAlani.style.setProperty("--fener-y", `${mevcutY.toFixed(1)}px`);

      if (Math.abs(hedefX - mevcutX) > 0.25 || Math.abs(hedefY - mevcutY) > 0.25) {
        animasyonId = requestAnimationFrame(konumuUygula);
      } else {
        animasyonId = null;
      }
    };

    const hedefBelirle = (istemciX, istemciY) => {
      if (fenerAlani.classList.contains("fener-isik-acik") || hareketAzaltTercihi() || dokunmatikCihazMi()) {
        return;
      }

      const kutu = fenerAlani.getBoundingClientRect();
      if (!merkezHazir) {
        mevcutX = kutu.width / 2;
        mevcutY = kutu.height / 2;
        merkezHazir = true;
      }

      hedefX = istemciX - kutu.left;
      hedefY = istemciY - kutu.top;
      fenerAlani.classList.add("fener-aktif");

      if (animasyonId === null) {
        animasyonId = requestAnimationFrame(konumuUygula);
      }
    };

    merkezeSabitle();

    if (!hareketAzaltTercihi() && !dokunmatikCihazMi()) {
      fenerAlani.addEventListener("mousemove", (olay) => {
        hedefBelirle(olay.clientX, olay.clientY);
      });

      window.addEventListener("resize", () => {
        if (!fenerAlani.classList.contains("fener-aktif")) {
          merkezeSabitle();
        }
      });
    }

    if (fenerButon) {
      fenerButon.addEventListener("click", (olay) => {
        const acik = fenerAlani.classList.toggle("fener-isik-acik");
        fenerButon.setAttribute("aria-pressed", acik ? "true" : "false");
        const metinEl = fenerButon.querySelector(".fener-isik-metin") || fenerButon;
        metinEl.textContent = acik ? "Işığı Kapat" : "Işığı Aç";
        animasyonuDurdur();
        fenerAlani.classList.remove("fener-aktif");
        merkezeSabitle();
        if (!acik && olay.detail > 0) {
          fenerButon.blur();
        }
      });
    }
  }

  /* 2. SAĞDA KAYDIRDIKÇA YÜZEN MISIR FLOATING ACTION BUTTON */
  const misirFab = document.getElementById("misir-fab");

  if (misirFab) {
    const fabDurumGuncelle = () => {
      misirFab.classList.toggle("gorunur", window.scrollY > 140);
    };

    fabDurumGuncelle();
    window.addEventListener("scroll", fabDurumGuncelle, { passive: true });

    misirFab.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: hareketAzaltTercihi() ? "auto" : "smooth" });
    });
  }

  /* 3. KULLANICI DENEYİM KAYIT FORMU, GÖRSEL ÖNİZLEME VE GÜVENLİK */
  const deneyimFormu = document.getElementById("salon-kayit-formu");
  const sonucKutusu = document.getElementById("form-sonuc-mesaji");
  const temizleButonu = document.querySelector(".buton-temizle");
  const dosyaGirdisi = document.getElementById("salon-fotografi");
  const dosyaOnizlemeKutu = document.getElementById("dosya-onizleme-kutu");
  const dosyaOnizlemeThumb = document.getElementById("dosya-onizleme-thumb");
  const dosyaOnizlemeBilgi = document.getElementById("dosya-onizleme-bilgi");
  const salonFormatiSecim = document.getElementById("salon-formati");

  if (salonFormatiSecim) {
    const parametreler = new URLSearchParams(window.location.search);
    const gelenSalon = parametreler.get("salon");
    if (gelenSalon) {
      const eslesenSecenek = Array.from(salonFormatiSecim.options).find(
        (sec) => sec.value.toUpperCase() === gelenSalon.toUpperCase()
      );
      if (eslesenSecenek) {
        salonFormatiSecim.value = eslesenSecenek.value;
      }
    }
  }

  const IZINLI_GORSEL_TIPLERI = ["image/jpeg", "image/png", "image/webp"];
  const MAKS_DOSYA_BOYUTU = 8 * 1024 * 1024; /* 8 MB */
  let aktifOnizlemeUrl = null;

  const onizlemeTemizle = () => {
    if (aktifOnizlemeUrl) {
      URL.revokeObjectURL(aktifOnizlemeUrl);
      aktifOnizlemeUrl = null;
    }
    if (dosyaOnizlemeThumb) dosyaOnizlemeThumb.removeAttribute("src");
    if (dosyaOnizlemeKutu) dosyaOnizlemeKutu.hidden = true;
  };

  const dosyaGecerliMi = (girdi) => {
    if (!girdi || !girdi.files || girdi.files.length === 0) {
      if (girdi) girdi.setCustomValidity("");
      onizlemeTemizle();
      return true;
    }
    const dosya = girdi.files[0];
    if (!IZINLI_GORSEL_TIPLERI.includes(dosya.type) || dosya.size > MAKS_DOSYA_BOYUTU) {
      girdi.setCustomValidity("Geçersiz dosya formatı veya boyutu.");
      girdi.classList.add("hatali-alan");
      onizlemeTemizle();
      return false;
    }
    girdi.setCustomValidity("");
    girdi.classList.remove("hatali-alan");

    if (dosyaOnizlemeKutu && dosyaOnizlemeBilgi) {
      onizlemeTemizle();
      const boyutMb = (dosya.size / (1024 * 1024)).toFixed(2);
      dosyaOnizlemeBilgi.textContent = `Seçilen görsel: ${dosya.name} (${boyutMb} MB)`;
      if (dosyaOnizlemeThumb) {
        aktifOnizlemeUrl = URL.createObjectURL(dosya);
        dosyaOnizlemeThumb.src = aktifOnizlemeUrl;
      }
      dosyaOnizlemeKutu.hidden = false;
    }
    return true;
  };

  const EPOSTA_DESENI = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const alanGecerliMi = (alan) => {
    if (!alan || !alan.matches || !alan.matches(".form-girdi, .form-secim, .form-metin-alani")) {
      return true;
    }

    alan.setCustomValidity("");
    const deger = String(alan.value || "").trim();

    if (alan.hasAttribute("required") && deger === "") {
      alan.setCustomValidity("Bu alan boş bırakılamaz.");
    } else if (alan.type === "email" && deger !== "" && !EPOSTA_DESENI.test(deger)) {
      alan.setCustomValidity("Lütfen geçerli bir alan adı ve uzantı içeren e-posta adresi girin.");
    }

    const gecersiz = !alan.validity.valid;
    alan.classList.toggle("hatali-alan", gecersiz);
    if (gecersiz) {
      alan.setAttribute("aria-invalid", "true");
    } else {
      alan.removeAttribute("aria-invalid");
    }
    return !gecersiz;
  };

  if (deneyimFormu && sonucKutusu) {
    deneyimFormu.noValidate = true;

    if (dosyaGirdisi) {
      dosyaGirdisi.addEventListener("change", () => {
        dosyaGecerliMi(dosyaGirdisi);
      });
    }

    deneyimFormu.addEventListener(
      "blur",
      (olay) => {
        const alan = olay.target;
        if (alan && alan.matches && alan.matches(".form-girdi, .form-secim, .form-metin-alani")) {
          alanGecerliMi(alan);
        }
      },
      true
    );

    deneyimFormu.addEventListener(
      "invalid",
      (olay) => {
        olay.target.classList.add("hatali-alan");
        olay.target.setAttribute("aria-invalid", "true");
      },
      true
    );

    deneyimFormu.addEventListener("input", (olay) => {
      const alan = olay.target;
      if (alan && alan.matches && alan.matches(".form-girdi, .form-metin-alani")) {
        alan.setCustomValidity("");
        const deger = String(alan.value || "").trim();
        const gecerli =
          (!alan.hasAttribute("required") || deger !== "") &&
          (alan.type !== "email" || EPOSTA_DESENI.test(deger)) &&
          alan.validity.valid;
        if (gecerli) {
          alan.classList.remove("hatali-alan");
          alan.removeAttribute("aria-invalid");
        }
      }
    });

    deneyimFormu.addEventListener("change", (olay) => {
      if (olay.target !== dosyaGirdisi) {
        alanGecerliMi(olay.target);
      }
    });

    deneyimFormu.addEventListener("submit", (olay) => {
      olay.preventDefault();

      const zorunluAlanlar = deneyimFormu.querySelectorAll(".form-girdi, .form-secim, .form-metin-alani");
      let ilkHataliAlan = null;

      zorunluAlanlar.forEach((alan) => {
        const gecerli = alanGecerliMi(alan);
        if (!gecerli && !ilkHataliAlan) {
          ilkHataliAlan = alan;
        }
      });

      if (ilkHataliAlan) {
        sonucKutusu.hidden = true;
        ilkHataliAlan.focus();
        return;
      }

      if (!dosyaGecerliMi(dosyaGirdisi)) {
        sonucKutusu.hidden = true;
        dosyaGirdisi.focus();
        return;
      }

      const veriler = new FormData(deneyimFormu);

      if (veriler.get("website_url")) {
        return;
      }

      const adSoyad = String(veriler.get("ad_soyad") || "").trim();
      const ilce = String(veriler.get("ilce") || "").trim();
      const format = String(veriler.get("salon_formati") || "").trim();
      const sinemaAdi = String(veriler.get("sinema_salon") || "").trim();
      const koltukNo = String(veriler.get("sira_koltuk") || "").trim();

      deneyimFormu.reset();
      sonucKutusu.textContent =
        `Önizleme gönderimi doğrulandı — Teşekkürler ${adSoyad}! ${ilce} / ${sinemaAdi} (${format}, ${koltukNo}) için formunuz istemci tarafında kontrol edildi. (Not: Statik demo sürümünde veriler ve fotoğraflar bir sunucuya kaydedilmez.)`;
      sonucKutusu.hidden = false;
      sonucKutusu.scrollIntoView({ behavior: hareketAzaltTercihi() ? "auto" : "smooth", block: "nearest" });
    });

    deneyimFormu.addEventListener("reset", () => {
      if (dosyaGirdisi) dosyaGirdisi.setCustomValidity("");
      onizlemeTemizle();
      const alanlar = deneyimFormu.querySelectorAll(".form-girdi, .form-secim, .form-metin-alani, .form-dosya-girdi");
      alanlar.forEach((alan) => {
        alan.setCustomValidity("");
        alan.classList.remove("hatali-alan");
        alan.removeAttribute("aria-invalid");
      });
    });

    if (temizleButonu) {
      temizleButonu.addEventListener("click", () => {
        sonucKutusu.hidden = true;
      });
    }
  }

  /* 4. SİNEMALAR SAYFASI — FORMAT, YAKA VE İLÇE FİLTRELEME */
  const formatButonlari = document.querySelectorAll(".sinema-format-buton");
  const ilceSecim = document.getElementById("sinema-ilce-filtre");
  const sinemaRehberKartlari = document.querySelectorAll(".sinema-rehber-kart");
  const sinemaSayac = document.getElementById("sinema-sonuc-sayac");
  const sinemaBosDurum = document.getElementById("sinema-bos-durum");

  if (formatButonlari.length > 0 && sinemaRehberKartlari.length > 0) {
    let aktifFormat = "tumu";

    const gelenParam = new URLSearchParams(window.location.search).get("salon");
    if (gelenParam) {
      const kucuk = gelenParam.trim().toLowerCase();
      const eslesenButon = Array.from(formatButonlari).find(
        (b) => b.dataset.sinemaFormat === kucuk
      );
      if (eslesenButon) {
        aktifFormat = kucuk;
        formatButonlari.forEach((b) => {
          const secili = b === eslesenButon;
          b.classList.toggle("aktif", secili);
          b.setAttribute("aria-pressed", secili ? "true" : "false");
        });
      }
    }

    const sinemalariFiltrele = () => {
      const ilceDeger = ilceSecim ? ilceSecim.value : "tumu";
      let gorunen = 0;

      sinemaRehberKartlari.forEach((kart) => {
        const formatlar = (kart.dataset.formatlar || "").split(" ");
        const formatUygun = aktifFormat === "tumu" || formatlar.includes(aktifFormat);

        let ilceUygun = true;
        if (ilceDeger === "yaka:anadolu") {
          ilceUygun = kart.dataset.yaka === "anadolu";
        } else if (ilceDeger === "yaka:avrupa") {
          ilceUygun = kart.dataset.yaka === "avrupa";
        } else if (ilceDeger !== "tumu") {
          ilceUygun = kart.dataset.ilce === ilceDeger;
        }

        const goster = formatUygun && ilceUygun;
        kart.hidden = !goster;
        if (goster) gorunen++;
      });

      if (sinemaSayac) {
        sinemaSayac.textContent = `${gorunen} sinema listeleniyor`;
      }
      if (sinemaBosDurum) {
        sinemaBosDurum.hidden = gorunen > 0;
      }
    };

    formatButonlari.forEach((buton) => {
      buton.addEventListener("click", () => {
        aktifFormat = buton.dataset.sinemaFormat || "tumu";
        formatButonlari.forEach((b) => {
          const secili = b === buton;
          b.classList.toggle("aktif", secili);
          b.setAttribute("aria-pressed", secili ? "true" : "false");
        });
        sinemalariFiltrele();
      });
    });

    if (ilceSecim) {
      ilceSecim.addEventListener("change", sinemalariFiltrele);
    }

    sinemalariFiltrele();
  }

  /* 5. DETAY SAYFASI — AÇILIR SİNEMA LİSTESİ PANELİ */
  const sinemaAcButonlar = document.querySelectorAll(".detay-sinema-buton[aria-controls]");

  sinemaAcButonlar.forEach((buton) => {
    const panelId = buton.getAttribute("aria-controls");
    const panel = panelId ? document.getElementById(panelId) : null;
    if (!panel) return;

    buton.addEventListener("click", () => {
      const acik = buton.getAttribute("aria-expanded") === "true";
      buton.setAttribute("aria-expanded", acik ? "false" : "true");
      panel.hidden = acik;
    });

    panel.addEventListener("keydown", (olay) => {
      if (olay.key === "Escape") {
        buton.setAttribute("aria-expanded", "false");
        panel.hidden = true;
        buton.focus();
      }
    });
  });

  /* 6. DETAY SAYFASI — EDİTORYAL FOTOĞRAF LIGHTBOX (<dialog>) */
  const galeriOgeleri = Array.from(document.querySelectorAll(".tam-perde-kapsayici, .bento-kare"));

  if (galeriOgeleri.length > 0 && typeof HTMLDialogElement !== "undefined") {
    const fotograflar = galeriOgeleri
      .map((oge) => {
        const img = oge.querySelector("img");
        if (!img) return null;
        const baslikEl = oge.querySelector(".bento-baslik, .tam-perde-altyazi strong");
        return {
          oge,
          src: img.getAttribute("src") || "",
          alt: img.getAttribute("alt") || "",
          baslik: baslikEl ? baslikEl.textContent.trim() : img.getAttribute("alt") || ""
        };
      })
      .filter(Boolean);

    if (fotograflar.length > 0) {
      const dialog = document.createElement("dialog");
      dialog.className = "foto-lightbox";
      dialog.setAttribute("aria-label", "Fotoğraf büyütülmüş görünümü");

      const ic = document.createElement("div");
      ic.className = "lightbox-ic";

      const kapatBtn = document.createElement("button");
      kapatBtn.type = "button";
      kapatBtn.className = "lightbox-kapat";
      kapatBtn.setAttribute("aria-label", "Kapat");
      kapatBtn.textContent = "✕";

      const oncekiBtn = document.createElement("button");
      oncekiBtn.type = "button";
      oncekiBtn.className = "lightbox-yon lightbox-onceki";
      oncekiBtn.setAttribute("aria-label", "Önceki fotoğraf");
      oncekiBtn.textContent = "‹";

      const sonrakiBtn = document.createElement("button");
      sonrakiBtn.type = "button";
      sonrakiBtn.className = "lightbox-yon lightbox-sonraki";
      sonrakiBtn.setAttribute("aria-label", "Sonraki fotoğraf");
      sonrakiBtn.textContent = "›";

      const imgEl = document.createElement("img");
      imgEl.className = "lightbox-gorsel";
      imgEl.alt = "";

      const altBar = document.createElement("div");
      altBar.className = "lightbox-alt-bar";

      const sayacEl = document.createElement("span");
      sayacEl.className = "lightbox-sayac";

      altBar.appendChild(sayacEl);
      ic.appendChild(imgEl);
      ic.appendChild(altBar);
      dialog.appendChild(kapatBtn);
      if (fotograflar.length > 1) {
        dialog.appendChild(oncekiBtn);
        dialog.appendChild(sonrakiBtn);
      }
      dialog.appendChild(ic);
      document.body.appendChild(dialog);

      let aktifIndeks = 0;

      const goster = (indeks) => {
        aktifIndeks = (indeks + fotograflar.length) % fotograflar.length;
        const secili = fotograflar[aktifIndeks];
        imgEl.src = secili.src;
        imgEl.alt = secili.alt;
        const no = String(aktifIndeks + 1).padStart(2, "0");
        const top = String(fotograflar.length).padStart(2, "0");
        sayacEl.textContent = `${no} / ${top}`;
      };

      const ac = (indeks) => {
        goster(indeks);
        if (!dialog.open) {
          dialog.showModal();
        }
      };

      fotograflar.forEach((f, idx) => {
        const tetik = f.oge.classList.contains("tam-perde-kapsayici")
          ? f.oge.querySelector(".tam-perde-gorsel-alan") || f.oge
          : f.oge;
        if (tetik.classList.contains("tam-perde-gorsel-alan")) {
          tetik.classList.add("tam-perde-tiklanabilir");
        }
        tetik.setAttribute("tabindex", "0");
        tetik.setAttribute("role", "button");
        tetik.setAttribute("aria-label", `${f.baslik} — büyüt`);

        tetik.addEventListener("click", () => ac(idx));
        tetik.addEventListener("keydown", (olay) => {
          if (olay.key === "Enter" || olay.key === " ") {
            olay.preventDefault();
            ac(idx);
          }
        });
      });

      kapatBtn.addEventListener("click", () => dialog.close());
      oncekiBtn.addEventListener("click", () => goster(aktifIndeks - 1));
      sonrakiBtn.addEventListener("click", () => goster(aktifIndeks + 1));

      dialog.addEventListener("click", (olay) => {
        if (olay.target === dialog || olay.target === ic) {
          dialog.close();
        }
      });

      dialog.addEventListener("keydown", (olay) => {
        if (olay.key === "ArrowLeft" && fotograflar.length > 1) {
          olay.preventDefault();
          goster(aktifIndeks - 1);
        } else if (olay.key === "ArrowRight" && fotograflar.length > 1) {
          olay.preventDefault();
          goster(aktifIndeks + 1);
        }
      });
    }
  }
});
