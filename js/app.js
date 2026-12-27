// Screens: language -> class -> book -> lesson list -> lesson
(() => {
  const UI = {
    ml: {
      name: 'മലയാളം',
      chooseClass: 'നിങ്ങളുടെ ക്ലാസ് തിരഞ്ഞെടുക്കുക',
      chooseBook: 'ഒരു പുസ്തകം തിരഞ്ഞെടുക്കുക',
      chooseLesson: 'ഒരു പാഠം തിരഞ്ഞെടുക്കുക',
      klass: { 10: 'പത്താം ക്ലാസ്', 11: 'പതിനൊന്നാം ക്ലാസ്', 12: 'പന്ത്രണ്ടാം ക്ലാസ്' },
      kind: { story: 'കഥാപുസ്തകം', poem: 'കവിതാപുസ്തകം' },
      lessons: 'പാഠങ്ങൾ',
      soon: 'കൂടുതൽ പുസ്തകങ്ങൾ ഉടൻ',
      tapWord: 'ഒരു വാക്കിൽ തൊടുക',
      lineMeaning: 'ഈ വരിയുടെ അർത്ഥം',
      play: 'വരി കേൾക്കുക',
      next: 'അടുത്തത്',
      prev: 'മുമ്പത്തേത്',
      summary: 'ഇതിന്റെ അർത്ഥം',
      idea: 'പ്രധാന ആശയം',
      done: 'പാഠം കഴിഞ്ഞു!',
      again: 'വീണ്ടും തുടങ്ങുക',
      back: 'തിരികെ',
    },
    de: {
      name: 'Deutsch',
      chooseClass: 'Wähle deine Klasse',
      chooseBook: 'Wähle ein Buch',
      chooseLesson: 'Wähle eine Lektion',
      klass: { 10: 'Klasse 10', 11: 'Klasse 11', 12: 'Klasse 12' },
      kind: { story: 'Geschichtenbuch', poem: 'Gedichtbuch' },
      lessons: 'Lektionen',
      soon: 'Weitere Bücher folgen',
      tapWord: 'Tippe auf ein Wort',
      lineMeaning: 'Bedeutung dieser Zeile',
      play: 'Zeile anhören',
      next: 'Weiter',
      prev: 'Zurück',
      summary: 'Worum geht es?',
      idea: 'Kernaussage',
      done: 'Lektion geschafft!',
      again: 'Nochmal',
      back: 'Zurück',
    },
  };

  const $app = document.getElementById('app');
  const $badge = document.getElementById('langbadge');
  let lang = null;
  let stage = null;
  let cleanup = null;

  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = () => UI[lang];

  // ---------- speech (English words, read by the browser) ----------
  let voice = null;
  const hasSpeech = 'speechSynthesis' in window;
  function pickVoice() {
    const vs = speechSynthesis.getVoices();
    voice = vs.find((v) => /en[-_]IN/i.test(v.lang)) || vs.find((v) => /en[-_]GB/i.test(v.lang))
      || vs.find((v) => /^en/i.test(v.lang)) || null;
  }
  if (hasSpeech) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function speak(text) {
    return new Promise((res) => {
      if (!hasSpeech || !text) return setTimeout(res, 600);
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (voice) u.voice = voice;
      u.lang = voice ? voice.lang : 'en-IN';
      u.rate = 0.8;
      let done = false;
      const fin = () => { if (!done) { done = true; res(); } };
      u.onend = fin; u.onerror = fin;
      setTimeout(fin, 2500);
      speechSynthesis.speak(u);
    });
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------- routing ----------
  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    if (stage) { stage.destroy(); stage = null; }
    window.scrollTo(0, 0);
    const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    lang = UI[p[0]] ? p[0] : null;
    $badge.innerHTML = lang ? `<a href="#/" title="Change language">${esc(T().name)} ⇄</a>` : '';
    if (!lang) return home();
    if (p[1] === 'lesson') return lessonScreen(p[2]);
    if (!p[1]) return grades();
    if (!p[2]) return books(p[1]);
    return lessonList(p[1], p[2]);
  }
  window.addEventListener('hashchange', route);

  function crumbs(items) {
    return `<nav class="crumbs">${items.map(([label, href]) =>
      href ? `<a href="${href}">${esc(label)}</a>` : `<span>${esc(label)}</span>`).join('<i>›</i>')}</nav>`;
  }
  const heading = (en, native) => `<h2>${esc(en)}</h2><p class="native">${esc(native)}</p>`;
  const lessonCount = (g) => (CATALOG[g] || []).reduce((n, b) => n + b.lessons.length, 0);

  // ---------- screens ----------
  function home() {
    $app.innerHTML = `
      <section class="screen home">
        <h1>Learn English,<br>word by word</h1>
        <p class="sub">Every word gets a picture and a meaning in your own language.<br>Pick the language you speak at home.</p>
        <div class="cards two">
          <a class="card big" href="#/ml"><div class="glyph">അ</div><div class="t">മലയാളം</div><div class="s">I speak Malayalam</div></a>
          <a class="card big" href="#/de"><div class="glyph">Ä</div><div class="t">Deutsch</div><div class="s">I speak German</div></a>
        </div>
      </section>`;
  }

  function grades() {
    const t = T();
    $app.innerHTML = `
      <section class="screen">
        ${crumbs([['Language', '#/'], ['Class']])}
        ${heading('Choose your class', t.chooseClass)}
        <div class="cards three">
          ${[10, 11, 12].map((g) => `
            <a class="card" href="#/${lang}/${g}">
              <div class="num">${g}</div>
              <div class="t">Class ${g}</div>
              <div class="s">${esc(t.klass[g])}</div>
              <div class="tag">${lessonCount(g)} ${lessonCount(g) === 1 ? 'lesson' : 'lessons'}</div>
            </a>`).join('')}
        </div>
      </section>`;
  }

  function books(g) {
    const t = T(), list = CATALOG[g];
    if (!list) return (location.hash = `#/${lang}`);
    $app.innerHTML = `
      <section class="screen">
        ${crumbs([['Language', '#/'], ['Class ' + g, `#/${lang}`], ['Book']])}
        ${heading('Choose a book', t.chooseBook)}
        <div class="cards three">
          ${list.map((b) => `
            <a class="card book ${b.kind}" href="#/${lang}/${g}/${b.id}">
              <div class="cover"><span>${b.kind === 'poem' ? '♪' : '✎'}</span></div>
              <div class="t">${esc(b.title)}</div>
              <div class="s">${esc(t.kind[b.kind])}</div>
              <div class="tag">${b.lessons.length} ${b.lessons.length === 1 ? 'lesson' : 'lessons'}</div>
            </a>`).join('')}
          <div class="card soon"><div class="t">More books coming</div><div class="s">${esc(t.soon)}</div></div>
        </div>
      </section>`;
  }

  function lessonList(g, bookId) {
    const t = T(), book = (CATALOG[g] || []).find((b) => b.id === bookId);
    if (!book) return (location.hash = `#/${lang}/${g}`);
    $app.innerHTML = `
      <section class="screen">
        ${crumbs([['Language', '#/'], ['Class ' + g, `#/${lang}`], [book.title, `#/${lang}/${g}`], ['Lesson']])}
        ${heading('Choose a lesson', t.chooseLesson)}
        <div class="list">
          ${book.lessons.map((id, n) => {
            const L = LESSONS[id];
            return `<a class="row" href="#/${lang}/lesson/${id}">
              <div class="idx">${n + 1}</div>
              <div class="info"><div class="t">${esc(L.title)}</div><div class="s">${esc(L.author)} · ${L.lines.length} lines</div></div>
              <div class="go">▶</div></a>`;
          }).join('')}
        </div>
      </section>`;
  }

  function tokenize(text) {
    return text.split(/\s+/).filter(Boolean).map((raw) => {
      const clean = raw.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, '');
      return { raw, clean, key: clean.toLowerCase() };
    });
  }

  function lessonScreen(id) {
    const L = LESSONS[id], t = T();
    if (!L) return (location.hash = `#/${lang}`);
    const N = L.lines.length;
    const bookHref = `#/${lang}/${L.grade}/${L.book}`;
    const bookTitle = ((CATALOG[L.grade] || []).find((b) => b.id === L.book) || {}).title || '';

    // progress is counted in words across the whole lesson
    const lineTokens = L.lines.map((l) => tokenize(l.text));
    const lineStart = [];
    let total = 0;
    lineTokens.forEach((tk) => { lineStart.push(total); total += tk.length; });

    $app.innerHTML = `
      <section class="screen watch">
        <div class="watch-main">
          ${crumbs([['Class ' + L.grade, `#/${lang}`], [bookTitle, bookHref], [L.title]])}
          <div class="player" id="player">
            <div class="video">
              <div id="stage"></div>
              <button class="bigplay" id="bigplay" aria-label="Play">▶</button>
            </div>
            <div class="captions" id="captions"></div>
            <div class="pbar">
              <div class="seek" id="seek">
                <div class="track"></div>
                <div class="fill" id="fill"></div>
                ${lineStart.slice(1).map((s) => `<div class="tick" style="left:${(s / total) * 100}%"></div>`).join('')}
                <div class="knob" id="knob"></div>
              </div>
              <div class="prow">
                <button class="pbtn" id="playB" aria-label="Play">▶</button>
                <span class="ptime" id="ptime"></span>
                <span class="spacer"></span>
                <button class="pbtn txt" id="linesB">☰ Lines</button>
              </div>
            </div>
            <div class="linesmenu" id="linesmenu" hidden>
              <div class="lmhead">Lines<button id="lmclose" aria-label="Close">✕</button></div>
              <div class="lmlist">
                ${L.lines.map((l, i) => `<button data-i="${i}"><span>${i + 1}</span>${esc(l.text)}</button>`).join('')}
                <button data-i="${N}"><span>★</span>${esc(t.summary)}</button>
              </div>
            </div>
          </div>
          <div class="vinfo">
            <h1 class="vtitle">${esc(L.title)}</h1>
            <div class="vmeta">${esc(L.author)} · Class ${L.grade} · ${esc(bookTitle)}</div>
            <p class="source">${esc(L.source)}</p>
          </div>
        </div>
        <aside class="side">
          <div class="sidebox" id="wordbox"></div>
          <div class="sidebox" id="linebox"></div>
          <div class="sidebox summary" id="sumbox" hidden></div>
        </aside>
      </section>`;

    const $ = (s) => document.getElementById(s);
    const playB = $('playB'), bigplay = $('bigplay'), menu = $('linesmenu');
    let idx = 0, wordPos = 0, tokens = [], token = 0, playing = false;
    stage = LessonStage.start(L, 'stage');

    const glossFor = (line, key) => (line.gloss && line.gloss[key]) || (L.gloss && L.gloss[key]) || DICT[key];
    const linkFor = (line, key) => (line.links && line.links[key]) || '';
    const hint = () => { $('wordbox').innerHTML = `<div class="hint">Press ▶ to play, or tap a word under the picture.<br><span lang="${lang}">${esc(t.tapWord)}</span></div>`; };

    function setPlaying(on) {
      playing = on;
      playB.textContent = on ? '❚❚' : '▶';
      playB.setAttribute('aria-label', on ? 'Pause' : 'Play');
      if (on) bigplay.hidden = true;
    }

    function progress() {
      const done = idx >= N ? total : lineStart[idx] + wordPos;
      const pct = (done / total) * 100;
      $('fill').style.width = pct + '%';
      $('knob').style.left = pct + '%';
      $('ptime').textContent = idx >= N ? `${N} / ${N} lines · ★` : `Line ${idx + 1} / ${N}`;
      menu.querySelectorAll('.lmlist button').forEach((b, k) => b.classList.toggle('on', k === idx));
    }

    function goLine(i) {
      idx = Math.max(0, Math.min(i, N));
      wordPos = 0;
      $('sumbox').hidden = true;
      if (idx >= N) return showEnd();
      const line = L.lines[idx];
      tokens = lineTokens[idx];
      stage.setLine(idx);
      $('captions').innerHTML = tokens.map((tk, j) =>
        `<button class="word ${linkFor(line, tk.key) ? 'pic' : ''}" data-j="${j}">${esc(tk.raw)}</button>`).join('');
      $('captions').querySelectorAll('.word').forEach((b) => b.addEventListener('click', () => {
        pause();
        select(+b.dataset.j, true);
        wordPos = +b.dataset.j + 1;
        progress();
      }));
      $('linebox').innerHTML = `<b>${esc(t.lineMeaning)}</b><p class="en">${esc(line.text)}</p><p lang="${lang}">${esc(line[lang])}</p>`;
      hint();
      progress();
    }

    function select(j, say) {
      const line = L.lines[idx], tk = tokens[j];
      $('captions').querySelectorAll('.word').forEach((b, k) => b.classList.toggle('on', k === j));
      const g = glossFor(line, tk.key);
      $('wordbox').innerHTML = `
        <div class="wcard">
          <div class="en">${esc(tk.clean)}<button class="say" aria-label="Say it">🔊</button></div>
          <div class="nat" lang="${lang}">${esc(g ? g[lang] : '—')}</div>
          ${g && g.en ? `<div class="note">${esc(g.en)}</div>` : ''}
        </div>`;
      $('wordbox').querySelector('.say').addEventListener('click', () => speak(tk.clean));
      stage.focus(linkFor(line, tk.key));
      if (say) speak(tk.clean);
    }

    function showEnd() {
      idx = N;
      stage.setLine(N - 1);
      stage.focus('');
      $('captions').innerHTML = `<span class="theend">★ ${esc(t.done)}</span>`;
      $('linebox').innerHTML = `<b>Whole ${L.kind === 'poem' ? 'poem' : 'story'}</b><div class="whole">${L.lines.map((l) => `<div>${esc(l.text)}</div>`).join('')}</div>`;
      $('wordbox').innerHTML = `<div class="box idea"><b>${esc(t.idea)}</b><p class="en">${esc(L.idea.en)}</p><p lang="${lang}">${esc(L.idea[lang])}</p></div>`;
      $('sumbox').hidden = false;
      $('sumbox').innerHTML = `<b>${esc(t.summary)}</b><p lang="${lang}">${esc(L.summary[lang])}</p>
        <a class="btn primary" href="${bookHref}">More lessons ▶<small>${esc(t.lessons)}</small></a>`;
      bigplay.hidden = false;
      bigplay.textContent = '↺';
      progress();
    }

    function pause() {
      token++;
      if (hasSpeech) speechSynthesis.cancel();
      setPlaying(false);
    }

    async function play() {
      if (idx >= N) goLine(0);
      const my = ++token;
      setPlaying(true);
      while (idx < N) {
        if (wordPos === 0) { await wait(600); if (my !== token) return; }
        while (wordPos < tokens.length) {
          if (my !== token) return;
          select(wordPos, false);
          wordPos++;
          progress();
          await speak(tokens[wordPos - 1].clean);
          await wait(250);
        }
        if (my !== token) return;
        await wait(900);
        if (my !== token) return;
        goLine(idx + 1);
      }
      setPlaying(false);
    }

    // jump somewhere; keep playing if we were playing
    function jump(i) {
      const was = playing;
      pause();
      goLine(i);
      menu.hidden = true;
      if (was && idx < N) play();
    }

    playB.addEventListener('click', () => (playing ? pause() : play()));
    bigplay.addEventListener('click', () => play());
    $('stage').addEventListener('click', () => (playing ? pause() : play()));
    $('linesB').addEventListener('click', () => { menu.hidden = !menu.hidden; });
    $('lmclose').addEventListener('click', () => { menu.hidden = true; });
    menu.querySelector('.lmlist').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) jump(+b.dataset.i);
    });
    $('seek').addEventListener('click', (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      const at = ((e.clientX - r.left) / r.width) * total;
      let i = 0;
      while (i + 1 < N && lineStart[i + 1] <= at) i++;
      jump(i);
    });
    const onKey = (e) => {
      if (e.key === ' ') { e.preventDefault(); playing ? pause() : play(); }
      else if (e.key === 'ArrowRight') jump(idx + 1);
      else if (e.key === 'ArrowLeft') jump(idx - 1);
    };
    document.addEventListener('keydown', onKey);
    cleanup = () => { pause(); document.removeEventListener('keydown', onKey); };

    goLine(0);
  }

  route();
})();
