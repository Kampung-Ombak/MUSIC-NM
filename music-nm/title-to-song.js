/* MUSIC NM — production inline title-to-song composer with 23 locale profiles.
 * Uses the active provider bridge and API keys already configured in MUSIC NM Settings.
 */
(() => {
  "use strict";
  const LANGUAGES = [
    ["id-ID", "🇮🇩 Indonesia — Bahasa Indonesia", "Bahasa Indonesia"],
    ["en-AU", "🇦🇺 Australia — English (Australia)", "Australian English"],
    ["nb-NO", "🇳🇴 Norway — Norwegian Bokmål", "Norwegian Bokmål"],
    ["en-CA", "🇨🇦 Canada — English (Canada)", "Canadian English"],
    ["en-US", "🇺🇸 United States — English (United States)", "American English"],
    ["en-SG", "🇸🇬 Singapore — Standard Singapore English", "Standard Singapore English"],
    ["en-NZ", "🇳🇿 New Zealand — English (New Zealand)", "New Zealand English"],
    ["da-DK", "🇩🇰 Denmark — Danish", "Danish"],
    ["de-CH", "🇨🇭 Switzerland — Swiss Standard German", "Swiss Standard German"],
    ["fi-FI", "🇫🇮 Finland — Finnish", "Finnish"],
    ["en-IE", "🇮🇪 Ireland — English (Ireland)", "Irish English"],
    ["en-GB", "🇬🇧 United Kingdom — British English", "British English"],
    ["ja-JP", "🇯🇵 Japan — Japanese", "Japanese"],
    ["ko-KR", "🇰🇷 South Korea — Korean", "Korean"],
    ["sv-SE", "🇸🇪 Sweden — Swedish", "Swedish"],
    ["ar-AE", "🇦🇪 United Arab Emirates — Arabic (Gulf-compatible) ", "Arabic for a UAE/Gulf audience"],
    ["fr-BE", "🇧🇪 Belgium — Belgian French", "Belgian French"],
    ["nl-NL", "🇳🇱 Netherlands — Dutch (Netherlands)", "Dutch (Netherlands)"],
    ["de-AT", "🇦🇹 Austria — Austrian Standard German", "Austrian Standard German"],
    ["es-ES", "🇪🇸 Spain — Spanish (Spain)", "Spanish (Spain)"],
    ["de-DE", "🇩🇪 Germany — German (Germany)", "German (Germany)"],
    ["fr-FR", "🇫🇷 France — French (France)", "French (France)"],
    ["it-IT", "🇮🇹 Italy — Italian", "Italian", 0.82]
  ];

  const GENRES = [
    ["Acoustic", "Acoustic"],
    ["Dance", "Dance"],
    ["Dangdut Koplo", "Dangdut Koplo"],
    ["DJ Breakbeat", "DJ Breakbeat"],
    ["DJ House", "DJ House"],
    ["DJ Remix", "DJ Remix"],
    ["EDM", "EDM"],
    ["HipHop", "HipHop"],
    ["Jazz", "Jazz"],
    ["JPop", "JPop"],
    ["Koplo", "Koplo"],
    ["KPop", "KPop"],
    ["Pop", "Pop"],
    ["R&B", "R&B"],
    ["Reggae", "Reggae"],
    ["Rock", "Rock"],
    ["Slow Rock", "Slow Rock"]
  ];

  const $ = (selector, root = document) => root.querySelector(selector);
  const bridge = () => window.MUSIC_NM_TITLE_WIZARD_BRIDGE || null;
  const matcher = () => window.MUSIC_NM_LANGUAGE_MATCH || null;
  let currentTitle = "";
  let currentGeneratedTitle = "";
  let busy = false;
  let lastPrompt = "";
  let activeDownwardDropdown = null;

  function settingsInfo() {
    try {
      const settings = JSON.parse(localStorage.getItem("MUSIC_NM_settings") || "{}");
      const route = String(settings.apiRoute || "kie").toLowerCase();
      const keys = settings.apiKeysByRoute && Array.isArray(settings.apiKeysByRoute[route])
        ? settings.apiKeysByRoute[route]
        : (Array.isArray(settings.apiKeys) ? settings.apiKeys : []);
      const names = { kie: "Kie.ai", sunoapi: "SunoAPI.org", apiframe: "Apiframe" };
      const usableKeys = keys.filter(Boolean);
      const demoOnly = usableKeys.length > 0 && usableKeys.every(key => String(key).startsWith("DEMO_ONLY_"));
      return { route, label: names[route] || route, keyCount: demoOnly ? 0 : usableKeys.length, demoOnly };
    } catch {
      return { route: "", label: "Provider aktif", keyCount: 0, demoOnly: false };
    }
  }

  function selectedLanguage() {
    const code = $("#sn-title-song-language")?.value || "id-ID";
    return LANGUAGES.find(item => item[0] === code) || LANGUAGES[0];
  }

  function currentStyle() {
    const genre = String($("#sn-title-song-genre")?.value || "Pop").trim();
    let fromForm = String($("#style")?.value || "").trim();
    if (!fromForm) {
      try { fromForm = String(bridge()?.current?.().style || "").trim(); }
      catch { fromForm = ""; }
    }
    return [genre, fromForm].filter(Boolean).join(", ");
  }

  function buildPrompt() {
    const engine = matcher();
    const title = $("#sn-title-song-title")?.value.trim() || "";
    const [code] = selectedLanguage();
    if (!engine || typeof engine.buildLyricsPrompt !== "function" || !title) return null;
    try {
      return engine.buildLyricsPrompt({ title, language: code, style: currentStyle(), rhymePattern: $("#sn-title-song-rhyme")?.value || "DEFAULT" });
    } catch (error) {
      return { error: error instanceof Error ? error.message : String(error) };
    }
  }

  function setStatus(message, kind = "info") {
    const status = $("#sn-title-song-status");
    if (!status) return;
    status.textContent = message;
    status.className = `sn-title-song-status is-${kind}`;
    status.hidden = !message;
  }

  function updateProviderInfo() {
    const info = settingsInfo();
    const target = $("#sn-title-song-provider");
    if (target) {
      const next = info.demoOnly
        ? `Mode informasi: ${info.label} dipilih. Kunci yang terlihat di aplikasi adalah data contoh dan tidak digunakan.`
        : `Provider aktif: ${info.label} · ${info.keyCount} API Key tersimpan. Menu ini menggunakan jalur yang sedang dipilih; nilai API Key tidak ditampilkan.`;
      if (target.textContent !== next) target.textContent = next;
    }
  }

  function updateLanguageGuidance() {
    const [code, label, languageName] = selectedLanguage();
    const engine = matcher();
    const profile = engine?.getProfile(code);
    const summary = $("#sn-title-song-language-guidance");
    const hint = $("#sn-title-song-market-hint");
    if (summary) {
      summary.textContent = profile
        ? `Standar: ${profile.variant}. ${profile.summary} Lirik ditulis sebagai adaptasi makna, bukan terjemahan kata demi kata.`
        : `Target: ${languageName}. Profil kecocokan bahasa belum tersedia.`;
    }
    if (hint) {
      hint.textContent = "Pilihan negara mengatur bahasa dan varian lirik, bukan lokasi penonton atau jaminan RPM YouTube. Periksa hasil dengan penutur yang fasih sebelum publikasi.";
    }
    updatePromptPreview();
  }

  function updatePromptPreview() {
    const result = buildPrompt();
    const pre = $("#sn-title-song-prompt-text");
    const copy = $("#sn-title-song-copy-prompt");
    if (!pre) return;
    if (!result) {
      pre.textContent = "Masukkan judul untuk melihat instruksi bahasa yang akan dikirim kepada provider.";
      lastPrompt = "";
      if (copy) copy.disabled = true;
      return;
    }
    if (result.error) {
      pre.textContent = result.error;
      lastPrompt = "";
      if (copy) copy.disabled = true;
      return;
    }
    const actualPrompt = settingsInfo().route === "sunoapi" ? result.compactPrompt : result.prompt;
    lastPrompt = actualPrompt || result.prompt;
    pre.textContent = lastPrompt;
    if (copy) copy.disabled = false;
  }

  async function copyPrompt() {
    if (!lastPrompt) return;
    try {
      await navigator.clipboard.writeText(lastPrompt);
      setStatus("Instruksi kecocokan bahasa berhasil disalin.", "success");
    } catch {
      const temp = document.createElement("textarea");
      temp.value = lastPrompt;
      temp.style.position = "fixed";
      temp.style.opacity = "0";
      document.body.appendChild(temp);
      temp.select();
      const ok = document.execCommand("copy");
      temp.remove();
      setStatus(ok ? "Instruksi kecocokan bahasa berhasil disalin." : "Browser tidak mengizinkan penyalinan otomatis.", ok ? "success" : "error");
    }
  }

  function updateCount() {
    const lyrics = $("#sn-title-song-lyrics");
    const count = $("#sn-title-song-count");
    if (lyrics && count) count.textContent = `${lyrics.value.length.toLocaleString("id-ID")} karakter`;
  }

  function setBusy(value) {
    busy = value;
    const generate = $("#sn-title-song-generate");
    const title = $("#sn-title-song-title");
    const language = $("#sn-title-song-language");
    const rhyme = $("#sn-title-song-rhyme");
    const genre = $("#sn-title-song-genre");
    if (generate) {
      generate.disabled = value;
      generate.textContent = value ? "Menyiapkan instruksi…" : "✦ Buat Lirik Otomatis";
    }
    if (title) title.disabled = value;
    if (language) language.disabled = value;
    if (rhyme) rhyme.disabled = value;
    if (genre) genre.disabled = value;
    [language, genre].forEach(select => {
      const wrapper = select?.nextElementSibling;
      const trigger = wrapper?.querySelector(".sn-title-song-dropdown-trigger");
      if (trigger) trigger.disabled = value;
      if (value && activeDownwardDropdown?.wrapper === wrapper) activeDownwardDropdown.close();
    });
  }

  // Native select popups can open upward when the browser detects limited space.
  // These two custom menus are rendered below their controls while retaining the
  // original select elements as the source of truth for all existing change logic.
  function installDownwardDropdown(select, label) {
    if (!select || select.dataset.downwardDropdown === "1") return;
    select.dataset.downwardDropdown = "1";
    select.classList.add("sn-title-song-native-select");
    select.setAttribute("aria-hidden", "true");
    select.tabIndex = -1;

    const wrapper = document.createElement("div");
    wrapper.className = "sn-title-song-dropdown";
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "sn-title-song-dropdown-trigger";
    trigger.setAttribute("aria-label", label);
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    const triggerText = document.createElement("span");
    triggerText.className = "sn-title-song-dropdown-value";
    const arrow = document.createElement("span");
    arrow.className = "sn-title-song-dropdown-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "▾";
    trigger.append(triggerText, arrow);

    const menu = document.createElement("div");
    menu.className = "sn-title-song-dropdown-menu";
    menu.setAttribute("role", "listbox");
    menu.setAttribute("aria-label", label);
    menu.id = `${select.id}-downward-options`;
    trigger.setAttribute("aria-controls", menu.id);
    menu.hidden = true;

    const items = Array.from(select.options).map(option => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "sn-title-song-dropdown-option";
      item.setAttribute("role", "option");
      item.dataset.value = option.value;
      item.textContent = option.textContent;
      item.addEventListener("click", () => {
        if (select.disabled) return;
        select.value = option.value;
        select.dispatchEvent(new Event("change", { bubbles: true }));
        close();
        trigger.focus();
      });
      menu.appendChild(item);
      return item;
    });

    function syncValue() {
      const selected = select.options[select.selectedIndex];
      triggerText.textContent = selected ? selected.textContent : "Pilih…";
      items.forEach(item => {
        const isSelected = item.dataset.value === select.value;
        item.setAttribute("aria-selected", String(isSelected));
        item.classList.toggle("is-selected", isSelected);
      });
    }

    function close() {
      menu.hidden = true;
      menu.remove();
      trigger.setAttribute("aria-expanded", "false");
      wrapper.classList.remove("is-open");
      if (activeDownwardDropdown === controller) activeDownwardDropdown = null;
    }

    function open() {
      if (select.disabled) return;
      if (activeDownwardDropdown && activeDownwardDropdown !== controller) activeDownwardDropdown.close();
      const rect = trigger.getBoundingClientRect();
      menu.style.position = "fixed";
      menu.style.left = `${Math.max(8, rect.left)}px`;
      menu.style.top = `${rect.bottom + 4}px`;
      // Expand to the longest complete option label, while staying inside the viewport.
      menu.style.width = "max-content";
      menu.style.minWidth = `${rect.width}px`;
      menu.style.maxWidth = `${Math.max(180, window.innerWidth - 16)}px`;
      menu.style.maxHeight = `${Math.max(88, window.innerHeight - rect.bottom - 12)}px`;
      menu.hidden = false;
      document.body.appendChild(menu);
      const menuWidth = menu.getBoundingClientRect().width;
      menu.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - menuWidth - 8))}px`;
      trigger.setAttribute("aria-expanded", "true");
      wrapper.classList.add("is-open");
      activeDownwardDropdown = controller;
      const selectedItem = items.find(item => item.dataset.value === select.value);
      if (selectedItem) menu.scrollTop = Math.max(0, selectedItem.offsetTop - Math.floor(menu.clientHeight / 2));
    }

    const controller = { close, wrapper, trigger, menu };
    trigger.addEventListener("click", () => {
      if (menu.hidden) open();
      else close();
    });
    trigger.addEventListener("keydown", event => {
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (menu.hidden) open();
        (items.find(item => item.dataset.value === select.value) || items[0])?.focus();
      }
    });
    menu.addEventListener("keydown", event => {
      const currentIndex = items.indexOf(document.activeElement);
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        trigger.focus();
      } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const direction = event.key === "ArrowDown" ? 1 : -1;
        items[Math.max(0, Math.min(items.length - 1, currentIndex + direction))]?.focus();
      }
    });
    document.addEventListener("pointerdown", event => {
      if (!menu.hidden && !wrapper.contains(event.target) && !menu.contains(event.target)) close();
    });
    select.addEventListener("change", syncValue);
    select.closest("label")?.removeAttribute("for");
    select.after(wrapper);
    wrapper.appendChild(trigger);
    syncValue();
  }

  function createPanel() {
    const panel = document.createElement("section");
    panel.id = "sn-title-song-inline";
    panel.className = "sn-title-song-inline";
    const options = LANGUAGES.map(([code, label]) => `<option value="${code}">${label}</option>`).join("");
    const genreOptions = GENRES.map(([value, label]) => `<option value="${value}"${value === "Pop" ? " selected" : ""}>${label}</option>`).join("");
    const rhymeOptions = (matcher()?.rhymePatterns || [
      { id: "DEFAULT", label: "DEFAULT — Natural Flexible Rhyme (AI Recommended)" },
      { id: "AABB", label: "AABB — Berpasangan" },
      { id: "ABAB", label: "ABAB — Silang" },
      { id: "AAAA", label: "AAAA — Satu rima" },
      { id: "ABCB", label: "ABCB — Baris 2 dan 4" },
      { id: "ABBA", label: "ABBA — Peluk" }
    ]).map(item => `<option value="${item.id}"${item.id === "DEFAULT" ? " selected" : ""}>${item.label}</option>`).join("");
    panel.innerHTML = `
      <div class="sn-title-song-inline-head">
        <div class="sn-title-song-heading-wrap">
          <span class="sn-title-song-kicker">MUSIC NM SMART COMPOSER · LANGUAGE MATCH</span>
          <h3>Buat Lagu dari Judul</h3>
          <p>Masukkan judul dalam Bahasa Indonesia. Lirik dibuat sederhana, mudah diingat, dan enak dinyanyikan. Pilihan pola rima diterapkan; DEFAULT meminta AI memilih rima yang paling alami tanpa memaksakan kata.</p>
        </div>
        <span class="sn-title-song-inline-icon" aria-hidden="true">✦</span>
      </div>
      <div class="sn-title-song-inline-fields">
        <label class="sn-title-song-field sn-title-song-field--title" for="sn-title-song-title">
          <span>Judul lagu (masukkan Bahasa Indonesia)</span>
          <input id="sn-title-song-title" type="text" maxlength="80" autocomplete="off" placeholder="Contoh: Rindu yang Tak Kunjung Pulang" />
        </label>
        <label class="sn-title-song-field" for="sn-title-song-language">
          <span>Negara target &amp; bahasa/varian lokal (23 pilihan)</span>
          <select id="sn-title-song-language">${options.replace('<option value="id-ID">', '<option value="id-ID" selected>')}</select>
        </label>
        <label class="sn-title-song-field" for="sn-title-song-genre">
          <span>Genre musik</span>
          <select id="sn-title-song-genre" aria-label="Genre musik">${genreOptions}</select>
        </label>
        <label class="sn-title-song-field" for="sn-title-song-rhyme">
          <span>Pola rima akhir</span>
          <select id="sn-title-song-rhyme" aria-label="Pola rima akhir">${rhymeOptions}</select>
        </label>
      </div>
      <details class="sn-title-song-prompt-details" id="sn-title-song-prompt-details">
        <summary>Lihat instruksi kecocokan bahasa yang disiapkan untuk AI</summary>
        <pre id="sn-title-song-prompt-text">Masukkan judul untuk melihat instruksi bahasa.</pre>
        <button class="sn-title-song-secondary sn-title-song-copy-prompt" id="sn-title-song-copy-prompt" type="button" disabled>Salin instruksi bahasa dan rima</button>
      </details>
      <div class="sn-title-song-inline-fields sn-title-song-inline-fields--action">
        <button class="sn-title-song-primary sn-title-song-generate-button" id="sn-title-song-generate" type="button">✦ Buat Lirik Otomatis</button>
      </div>
      <div class="sn-title-song-status" id="sn-title-song-status" role="status" aria-live="polite" hidden></div>
      <section class="sn-title-song-preview" id="sn-title-song-preview" hidden>
        <div class="sn-title-song-preview-head">
          <div><strong>Pratinjau hasil</strong><span>Judul dan lirik disiapkan dalam bahasa target. Periksa sebelum membuat musik.</span></div>
          <span class="sn-title-song-count" id="sn-title-song-count">0 karakter</span>
        </div>
        <label class="sn-title-song-field sn-title-song-output-title" for="sn-title-song-output-title">
          <span>Judul lagu sesuai bahasa target</span>
          <input id="sn-title-song-output-title" type="text" maxlength="100" autocomplete="off" aria-label="Judul lagu dalam bahasa target" />
        </label>
        <textarea id="sn-title-song-lyrics" rows="12" spellcheck="true" aria-label="Lirik hasil otomatis"></textarea>
        <div class="sn-title-song-actions sn-title-song-actions--split">
          <button class="sn-title-song-secondary" id="sn-title-song-use" type="button">Pakai di Form Buat Lagu</button>
          <button class="sn-title-song-primary" id="sn-title-song-create" type="button">Pakai &amp; Generate Musik</button>
        </div>
        <p class="sn-title-song-footnote">Generate lirik dan musik adalah dua proses berbeda. Periksa bahasa dan makna sebelum audio dibuat; setiap permintaan dapat memakai kredit provider.</p>
      </section>`;

    $("#sn-title-song-generate", panel).addEventListener("click", generateLyrics);
    $("#sn-title-song-language", panel).addEventListener("change", () => {
      currentGeneratedTitle = "";
      const outputTitle = $("#sn-title-song-output-title", panel);
      const preview = $("#sn-title-song-preview", panel);
      if (outputTitle) outputTitle.value = "";
      if (preview) preview.hidden = true;
      updateLanguageGuidance();
    });
    $("#sn-title-song-genre", panel).addEventListener("change", () => {
      currentGeneratedTitle = "";
      const outputTitle = $("#sn-title-song-output-title", panel);
      const preview = $("#sn-title-song-preview", panel);
      if (outputTitle) outputTitle.value = "";
      if (preview) preview.hidden = true;
      updatePromptPreview();
      setStatus("Genre diperbarui. Buat lirik baru agar genre tersebut diterapkan.", "info");
    });
    installDownwardDropdown($("#sn-title-song-language", panel), "Negara target dan bahasa atau varian lokal");
    installDownwardDropdown($("#sn-title-song-genre", panel), "Genre musik");
    $("#sn-title-song-rhyme", panel).addEventListener("change", () => {
      currentGeneratedTitle = "";
      const outputTitle = $("#sn-title-song-output-title", panel);
      const preview = $("#sn-title-song-preview", panel);
      if (outputTitle) outputTitle.value = "";
      if (preview) preview.hidden = true;
      updatePromptPreview();
      setStatus("Pola rima diperbarui. Buat lirik baru agar pola tersebut diterapkan.", "info");
    });
    $("#sn-title-song-title", panel).addEventListener("input", () => {
      currentGeneratedTitle = "";
      const outputTitle = $("#sn-title-song-output-title", panel);
      if (outputTitle) outputTitle.value = "";
      const preview = $("#sn-title-song-preview", panel);
      if (preview) preview.hidden = true;
      updatePromptPreview();
    });
    $("#sn-title-song-copy-prompt", panel).addEventListener("click", copyPrompt);
    $("#sn-title-song-use", panel).addEventListener("click", () => applyLyrics(false));
    $("#sn-title-song-create", panel).addEventListener("click", () => applyLyrics(true));
    $("#sn-title-song-output-title", panel).addEventListener("input", event => { currentGeneratedTitle = event.target.value.trim(); });
    $("#sn-title-song-lyrics", panel).addEventListener("input", updateCount);
    $("#sn-title-song-title", panel).addEventListener("keydown", event => {
      if (event.key === "Enter") { event.preventDefault(); generateLyrics(); }
    });
    return panel;
  }

  function findInsertionPoint() {
    const titleField = $("#title")?.closest(".field");
    return titleField || $(".zu-vocal-controls-row") || $(".zu-vocal-gender-compact") || $(".zu-instrumental-import-row");
  }

  function attachInlinePanel() {
    const insertionPoint = findInsertionPoint();
    if (!insertionPoint || !insertionPoint.parentNode) return;
    let panel = $("#sn-title-song-inline");
    if (!panel) panel = createPanel();
    if (panel.parentNode !== insertionPoint.parentNode || panel.nextElementSibling !== insertionPoint) {
      insertionPoint.parentNode.insertBefore(panel, insertionPoint);
    }
    updateProviderInfo();
    updateLanguageGuidance();
    const mainTitle = $("#title");
    const titleInput = $("#sn-title-song-title");
    if (mainTitle && titleInput && !titleInput.dataset.initialized) {
      titleInput.value = mainTitle.value || "";
      titleInput.dataset.initialized = "1";
      updatePromptPreview();
    }
  }

  function parseGeneratedSong(rawResult, sourceTitle) {
    let raw = typeof rawResult === "string" ? rawResult : String(rawResult?.lyrics || rawResult?.text || "");
    let generatedTitle = String(rawResult?.title || rawResult?.songTitle || "").trim();
    if (!raw && rawResult && typeof rawResult === "object" && typeof rawResult.result === "string") raw = rawResult.result;
    // Accept a compact JSON response if the provider happens to return one.
    if (!generatedTitle && raw.trim().startsWith("{")) {
      try {
        const parsed = JSON.parse(raw);
        generatedTitle = String(parsed.title || parsed.song_title || parsed.songTitle || "").trim();
        raw = String(parsed.lyrics || parsed.text || "");
      } catch { /* Continue with plain text parsing. */ }
    }
    const lines = raw.replace(/^\uFEFF/, "").split(/\r?\n/);
    if (!generatedTitle) {
      const titleLine = lines.findIndex(line => /^\s*(?:SONG_TITLE|TARGET_TITLE|JUDUL_TARGET|JUDUL_LAGU)\s*:/i.test(line));
      if (titleLine >= 0) {
        generatedTitle = lines[titleLine].replace(/^\s*(?:SONG_TITLE|TARGET_TITLE|JUDUL_TARGET|JUDUL_LAGU)\s*:\s*/i, "").trim();
        lines.splice(titleLine, 1);
      }
    } else {
      const titleLine = lines.findIndex(line => /^\s*(?:SONG_TITLE|TARGET_TITLE|JUDUL_TARGET|JUDUL_LAGU)\s*:/i.test(line));
      if (titleLine >= 0) lines.splice(titleLine, 1);
    }
    const lyrics = lines.join("\n").trim();
    return { title: generatedTitle || String(sourceTitle || "").trim(), lyrics, titleWasAdapted: Boolean(generatedTitle) };
  }

  async function generateLyrics() {
    if (busy) return;
    const title = $("#sn-title-song-title")?.value.trim() || "";
    const [languageCode, label, languageName] = selectedLanguage();
    const api = bridge();
    const engine = matcher();
    if (!title) {
      setStatus("Masukkan judul lagu terlebih dahulu.", "error");
      $("#sn-title-song-title")?.focus();
      return;
    }
    if (!engine || typeof engine.buildLyricsPrompt !== "function") {
      setStatus("Modul kecocokan bahasa belum dimuat. Muat ulang pratinjau.", "error");
      return;
    }
    if (!api || typeof api.generate !== "function") {
      setStatus("Generator belum terhubung. Instruksi bahasa sudah dapat dilihat di bagian atas.", "error");
      return;
    }
    const info = settingsInfo();
    if (!api.previewOnly && !info.keyCount) {
      setStatus(`Belum ada API Key untuk ${info.label}. Tambahkan melalui Pengaturan.`, "error");
      return;
    }
    const rhymePattern = $("#sn-title-song-rhyme")?.value || "DEFAULT";
    const promptData = engine.buildLyricsPrompt({ title, language: languageCode, style: currentStyle(), rhymePattern });
    currentTitle = title;
    setBusy(true);
    setStatus(`Menyiapkan judul dan lirik dalam ${languageName} (${languageCode})…`, "info");
    const preview = $("#sn-title-song-preview");
    if (preview) preview.hidden = true;
    try {
      const result = await api.generate({
        title,
        language: languageCode,
        languageName: promptData.profile.language,
        localeVariant: promptData.profile.variant,
        localeInstructions: promptData.profile.native,
        avoidInstructions: promptData.profile.avoid,
        localePrompt: promptData.prompt,
        compactPrompt: promptData.compactPrompt,
        rhymePattern: promptData.rhyme.id,
        rhymePatternLabel: promptData.rhyme.label,
        rhymeInstruction: promptData.rhymeInstruction,
        style: currentStyle(),
        qualityMode: "locale-aware-transcreation-phonetic-rhyme-v2"
      });
      if (result && typeof result === "object" && result.previewOnly) {
        const details = $("#sn-title-song-prompt-details");
        if (details) details.open = true;
        setStatus("Mode informasi: instruksi kecocokan bahasa sudah disiapkan. Generator API sungguhan belum diaktifkan pada paket lokal ini, jadi belum ada lirik hasil provider.", "info");
        return;
      }
      const parsed = parseGeneratedSong(result, title);
      if (!String(parsed.lyrics || "").trim()) throw new Error("Provider tidak mengembalikan lirik.");
      currentGeneratedTitle = parsed.title;
      const titleOutput = $("#sn-title-song-output-title");
      const textarea = $("#sn-title-song-lyrics");
      if (titleOutput) titleOutput.value = parsed.title;
      if (textarea) textarea.value = parsed.lyrics;
      if (preview) preview.hidden = false;
      updateCount();
      if (parsed.titleWasAdapted) {
        setStatus(`Lirik diterima dalam bahasa ${label} dengan instruksi pola rima ${promptData.rhyme.id}. Periksa bunyi akhir setiap bait sebelum membuat musik.`, "success");
      } else {
        setStatus(`Lirik diterima untuk ${label}, tetapi provider tidak mengembalikan judul target dengan format yang diminta. Judul sumber sementara dipertahankan; kamu dapat mengedit judul di kolom hasil.`, "info");
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error), "error");
    } finally {
      setBusy(false);
      updateProviderInfo();
    }
  }

  function applyLyrics(autoGenerate) {
    const api = bridge();
    const sourceTitle = $("#sn-title-song-title")?.value.trim() || currentTitle;
    const title = $("#sn-title-song-output-title")?.value.trim() || currentGeneratedTitle || sourceTitle;
    const lyrics = $("#sn-title-song-lyrics")?.value.trim() || "";
    if (!api || typeof api.apply !== "function") {
      setStatus("Koneksi ke form Create belum siap. Muat ulang pratinjau.", "error");
      return;
    }
    if (!title || !lyrics) {
      setStatus("Belum ada lirik hasil provider yang bisa dimasukkan. Mode pratinjau hanya menyiapkan instruksi bahasa.", "error");
      return;
    }
    const info = settingsInfo();
    if (autoGenerate && !window.confirm(`Judul dan lirik akan dimasukkan ke form Create. Generate audio dapat memakai kredit ${info.label}. Lanjutkan?`)) return;
    try {
      api.apply({ title, lyrics, style: currentStyle(), autoGenerate, language: selectedLanguage()[0] });
      setStatus(autoGenerate ? "Judul dan lirik dimasukkan ke form Create." : "Judul dan lirik dimasukkan ke form Create. Anda dapat mengedit pengaturan musik.", "success");
      const mainForm = $(".zu-compose-panel");
      if (mainForm) mainForm.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error), "error");
    }
  }

  const INSERTION_SELECTORS = ".zu-vocal-controls-row, .zu-vocal-gender-compact, .zu-instrumental-import-row, .zu-cover-field, #title, .zu-compose-panel";
  let attachScheduled = false;
  function scheduleAttach() {
    if (attachScheduled) return;
    attachScheduled = true;
    requestAnimationFrame(() => { attachScheduled = false; attachInlinePanel(); });
  }
  function nodeContainsInsertionPoint(node) {
    if (!node || node.nodeType !== Node.ELEMENT_NODE) return false;
    try { return node.matches(INSERTION_SELECTORS) || Boolean(node.querySelector(INSERTION_SELECTORS)); }
    catch { return false; }
  }
  const appRoot = document.getElementById("root") || document.body;
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type !== "childList") continue;
      for (const node of [...record.addedNodes, ...record.removedNodes]) {
        if (nodeContainsInsertionPoint(node)) { scheduleAttach(); return; }
      }
    }
  });
  observer.observe(appRoot, { childList: true, subtree: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scheduleAttach, { once: true });
  else scheduleAttach();
  document.addEventListener("change", event => {
    if (event.target && event.target.id === "zu-route-select") updateProviderInfo();
  });
})();
