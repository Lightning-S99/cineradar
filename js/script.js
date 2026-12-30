// CINEradar ana JavaScript dosyasi
document.addEventListener("DOMContentLoaded", () => {
  // 1. Fener efekti (sadece fare kullanan ekranlarda)
  const fenerAlani = document.getElementById("fener-alani");
  const fenerIsik = document.getElementById("fener-isik-izi");
  const fenerButon = document.getElementById("fener-isik-buton");

  if (fenerAlani && fenerIsik) {
    const dokunmatik = window.matchMedia("(pointer: coarse)").matches;

    if (!dokunmatik) {
      fenerAlani.addEventListener("mousemove", (e) => {
        if (fenerAlani.classList.contains("fener-isik-acik")) return;
        const kutu = fenerAlani.getBoundingClientRect();
        fenerAlani.style.setProperty("--fener-x", `${e.clientX - kutu.left}px`);
        fenerAlani.style.setProperty("--fener-y", `${e.clientY - kutu.top}px`);
        fenerAlani.classList.add("fener-aktif");
      });
    }

    if (fenerButon) {
      fenerButon.addEventListener("click", () => {
        const acik = fenerAlani.classList.toggle("fener-isik-acik");
        fenerButon.setAttribute("aria-pressed", acik ? "true" : "false");
        const metinEl = fenerButon.querySelector(".fener-isik-metin") || fenerButon;
        metinEl.textContent = acik ? "Işığı Kapat" : "Işığı Aç";
        fenerAlani.classList.remove("fener-aktif");
        fenerAlani.style.setProperty("--fener-x", "50%");
        fenerAlani.style.setProperty("--fener-y", "50%");
      });
    }
  }

  // 2. Yukari cik butonu
  const misirFab = document.getElementById("misir-fab");
  if (misirFab) {
    const guncelle = () => misirFab.classList.toggle("gorunur", window.scrollY > 140);
    guncelle();
    window.addEventListener("scroll", guncelle, { passive: true });
    misirFab.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  // 3. Acilir sinema listesi paneli (salon detay sayfalari)
  document.querySelectorAll(".detay-sinema-buton[aria-controls]").forEach((buton) => {
    const panel = document.getElementById(buton.getAttribute("aria-controls"));
    if (!panel) return;

    buton.addEventListener("click", () => {
      const acik = buton.getAttribute("aria-expanded") === "true";
      buton.setAttribute("aria-expanded", acik ? "false" : "true");
      panel.hidden = acik;
    });

    panel.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        buton.setAttribute("aria-expanded", "false");
        panel.hidden = true;
        buton.focus();
      }
    });
  });

  // 4. Fotograf buyutme penceresi (<dialog>)
  const ogeler = Array.from(document.querySelectorAll(".tam-perde-kapsayici, .koltuk-plani-tetik, .bento-kare"));
  if (ogeler.length > 0 && typeof HTMLDialogElement !== "undefined") {
    const fotograflar = ogeler
      .map((oge) => {
        const img = oge.querySelector("img");
        return img ? { oge, src: img.getAttribute("src") || "", alt: img.getAttribute("alt") || "" } : null;
      })
      .filter(Boolean);

    if (fotograflar.length > 0) {
      const coklu = fotograflar.length > 1;
      const dialog = document.createElement("dialog");
      dialog.className = "foto-lightbox";
      dialog.setAttribute("aria-label", "Fotoğraf büyütülmüş görünümü");
      dialog.innerHTML = `
        <button type="button" class="lightbox-kapat" aria-label="Kapat">✕</button>
        ${coklu ? '<button type="button" class="lightbox-yon lightbox-onceki" aria-label="Önceki fotoğraf">‹</button><button type="button" class="lightbox-yon lightbox-sonraki" aria-label="Sonraki fotoğraf">›</button>' : ""}
        <div class="lightbox-ic">
          <img class="lightbox-gorsel" alt="">
          <div class="lightbox-alt-bar"><span class="lightbox-sayac"></span></div>
        </div>`;
      document.body.appendChild(dialog);

      const ic = dialog.querySelector(".lightbox-ic");
      const imgEl = dialog.querySelector(".lightbox-gorsel");
      const sayacEl = dialog.querySelector(".lightbox-sayac");
      let aktif = 0;

      const goster = (i) => {
        aktif = (i + fotograflar.length) % fotograflar.length;
        const secili = fotograflar[aktif];
        imgEl.src = secili.src;
        imgEl.alt = secili.alt;
        sayacEl.textContent = `${String(aktif + 1).padStart(2, "0")} / ${String(fotograflar.length).padStart(2, "0")}`;
      };

      const ac = (i) => {
        goster(i);
        if (!dialog.open) dialog.showModal();
      };

      fotograflar.forEach((f, i) => {
        const tetik = f.oge.querySelector(".tam-perde-gorsel-alan") || f.oge;
        if (tetik.classList.contains("tam-perde-gorsel-alan")) {
          tetik.classList.add("tam-perde-tiklanabilir");
        }
        tetik.setAttribute("tabindex", "0");
        tetik.setAttribute("role", "button");
        tetik.addEventListener("click", () => ac(i));
        tetik.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            ac(i);
          }
        });
      });

      dialog.querySelector(".lightbox-kapat").addEventListener("click", () => dialog.close());
      if (coklu) {
        dialog.querySelector(".lightbox-onceki").addEventListener("click", () => goster(aktif - 1));
        dialog.querySelector(".lightbox-sonraki").addEventListener("click", () => goster(aktif + 1));
      }
      dialog.addEventListener("click", (e) => {
        if (e.target === dialog || e.target === ic) dialog.close();
      });
      dialog.addEventListener("keydown", (e) => {
        if (!coklu) return;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          goster(aktif - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          goster(aktif + 1);
        }
      });
    }
  }
});
