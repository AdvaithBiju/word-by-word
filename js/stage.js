// The Phaser picture for a lesson.
// app.js calls: LessonStage.start(lesson, elementId) -> { setLine(i), focus(links), destroy() }
(() => {
  const W = 320, H = 180;
  const hex = (c) => Phaser.Display.Color.HexStringToColor(c).color;
  const rand = (a, b) => Phaser.Math.Between(a, b);

  function spriteRows(name) {
    const def = SPRITES[name];
    if (!def) throw new Error('Unknown sprite: ' + name);
    let rows = def.from
      ? spriteRows(def.from)
      : def.rows.map((r) => (def.mirror ? r + [...r].reverse().join('') : r));
    if (def.swap) rows = rows.map((r) => [...r].map((ch) => (ch in def.swap ? def.swap[ch] : ch)).join(''));
    return rows;
  }

  function makeTexture(scene, name) {
    const rows = spriteRows(name);
    const w = Math.max(...rows.map((r) => r.length));
    const tex = scene.textures.createCanvas(name, w, rows.length);
    const ctx = tex.getContext();
    rows.forEach((r, y) => [...r].forEach((ch, x) => {
      const c = PALETTE[ch];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }));
    tex.refresh();
  }

  function parseLinks(str) {
    return String(str || '').trim().split(/\s+/).filter(Boolean).map((tok) => {
      const [id, acts] = tok.split(':');
      return { id, acts: acts ? acts.split('+') : [] };
    });
  }

  class Stage extends Phaser.Scene {
    constructor() { super({ key: 'stage' }); }
    init(data) { this.lesson = data.lesson; this.ctrl = data.ctrl; }

    create() {
      Object.keys(SPRITES).forEach((n) => { if (!this.textures.exists(n)) makeTexture(this, n); });
      const L = this.lesson;
      this.groundY = L.bg.groundY ?? 130;
      this.drawBackground(L.bg);
      this.objs = {};
      for (const [id, o] of Object.entries(L.objects)) {
        const s = this.add.image(o.x, o.y, o.sprite).setOrigin(0.5, 1)
          .setScale(o.scale ?? 2).setDepth(o.depth ?? 1).setVisible(false).setAlpha(0);
        s.level = 1;
        this.objs[id] = s;
      }
      this.arrows = [];
      this.flakes = [];
      if (L.bg.weather === 'snow') this.makeSnow();
      this.ctrl._ready(this);
    }

    drawBackground(bg) {
      const g = this.add.graphics().setDepth(-10);
      const gy = this.groundY, bh = Math.ceil(gy / bg.sky.length);
      bg.sky.forEach((c, i) => { g.fillStyle(hex(c), 1); g.fillRect(0, i * bh, W, bh); });
      if (bg.hills) {
        g.fillStyle(hex(bg.hills), 1);
        for (let x = 0; x < W; x += 4) {
          const hh = Math.max(2, Math.round(10 + 7 * Math.sin(x / 41) + 5 * Math.sin(x / 17 + 1)));
          g.fillRect(x, gy - hh, 4, hh);
        }
      }
      g.fillStyle(hex(bg.ground), 1); g.fillRect(0, gy, W, H - gy);
      if (bg.groundTop) { g.fillStyle(hex(bg.groundTop), 1); g.fillRect(0, gy, W, 2); }
      if (bg.speckle) {
        g.fillStyle(hex(bg.speckle), 1);
        let seed = 7;
        const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
        for (let k = 0; k < 40; k++) g.fillRect(Math.floor(rnd() * W), gy + 4 + Math.floor(rnd() * (H - gy - 6)), 2, 1);
      }
    }

    makeSnow() {
      for (let k = 0; k < 70; k++) {
        const f = this.add.image(rand(0, W), rand(0, H), 'flake').setDepth(50).setAlpha(Math.random() * 0.5 + 0.5);
        f.vy = rand(8, 20); f.ph = Math.random() * 6;
        this.flakes.push(f);
      }
    }

    update(time, dt) {
      const s = dt / 1000;
      for (const f of this.flakes) {
        f.y += f.vy * s;
        f.x += Math.sin(time / 700 + f.ph) * 0.15;
        if (f.y > H) { f.y = -2; f.x = rand(0, W); }
      }
    }

    // Where every object is on line i (poses add up line by line)
    stateFor(i) {
      const L = this.lesson, st = {};
      for (const [id, o] of Object.entries(L.objects)) {
        st[id] = { x: o.x, y: o.y, scale: o.scale ?? 2, flip: !!o.flip, level: o.level ?? 1 };
      }
      let show = [];
      for (let k = 0; k <= i && k < L.lines.length; k++) {
        const ln = L.lines[k];
        if (ln.show) show = ln.show;
        if (ln.pose) for (const [id, p] of Object.entries(ln.pose)) Object.assign(st[id], p);
      }
      for (const id in st) st[id].visible = show.includes(id);
      return st;
    }

    setLevel(s, l) {
      s.level = l;
      if (l >= 1) s.setCrop();
      else s.setCrop(0, s.frame.height * (1 - l), s.frame.width, s.frame.height * l);
    }

    tweenLevel(s, from, to, duration) {
      if (s.levelTween) s.levelTween.stop();
      s.levelTween = this.tweens.addCounter({
        from, to, duration, ease: 'Sine.easeOut',
        onUpdate: (tw) => this.setLevel(s, tw.getValue()),
      });
    }

    setLine(i) {
      this.time.removeAllEvents();
      this.clearArrows();
      const st = this.stateFor(i);
      for (const [id, s] of Object.entries(this.objs)) {
        const b = st[id];
        s.base = b;
        this.tweens.killTweensOf(s);
        s.setFlipX(b.flip).setAngle(0);
        if (b.visible) {
          if (!s.visible) {
            s.setVisible(true).setAlpha(0).setPosition(b.x, b.y).setScale(b.scale);
            this.setLevel(s, b.level);
          }
          this.tweens.add({ targets: s, x: b.x, y: b.y, scale: b.scale, alpha: 1, duration: 600, ease: 'Sine.easeInOut' });
          if (s.level !== b.level) this.tweenLevel(s, s.level, b.level, 700);
        } else if (s.visible) {
          this.tweens.add({ targets: s, alpha: 0, duration: 300, onComplete: () => s.setVisible(false) });
        }
      }
    }

    resetObj(s) {
      this.tweens.killTweensOf(s);
      if (s.levelTween) { s.levelTween.stop(); s.levelTween = null; }
      const b = s.base;
      s.setPosition(b.x, b.y).setScale(b.scale).setAngle(0).setFlipX(b.flip);
      this.setLevel(s, b.level);
    }

    focusLinks(str) {
      this.time.removeAllEvents();
      this.clearArrows();
      const items = parseLinks(str).filter((it) => this.objs[it.id] && this.objs[it.id].base && this.objs[it.id].base.visible);
      const lit = new Set();
      for (const it of items) {
        lit.add(it.id);
        const grp = this.lesson.objects[it.id].group;
        if (grp) for (const [id, o] of Object.entries(this.lesson.objects)) if (o.group === grp) lit.add(id);
      }
      for (const [id, s] of Object.entries(this.objs)) {
        if (!s.base || !s.base.visible) continue;
        this.resetObj(s);
        s.setAlpha(items.length === 0 || lit.has(id) ? 1 : 0.4);
      }
      items.forEach((it, n) => {
        const s = this.objs[it.id];
        this.addArrow(s);
        const acts = it.acts.length ? it.acts : ['pulse'];
        this.time.delayedCall(n * 140, () => acts.forEach((a) => this.act(s, a)));
      });
    }

    addArrow(s) {
      const b = s.base, top = b.y - s.frame.height * b.scale;
      let a;
      if (top < 16) { // too near the top: put the arrow below, pointing up
        a = this.add.image(b.x, b.y + 3, 'arrow').setOrigin(0.5, 0).setFlipY(true);
      } else {
        a = this.add.image(b.x, top - 3, 'arrow').setOrigin(0.5, 1);
      }
      a.setDepth(60);
      this.tweens.add({ targets: a, y: a.y - 4, duration: 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.arrows.push(a);
    }

    clearArrows() {
      this.arrows.forEach((a) => { this.tweens.killTweensOf(a); a.destroy(); });
      this.arrows = [];
    }

    act(s, a) {
      const b = s.base, sc = b.scale;
      switch (a) {
        case 'shake':
          this.tweens.add({ targets: s, x: { from: b.x - 3, to: b.x + 3 }, duration: 60, yoyo: true, repeat: 4, onComplete: () => { s.x = b.x; } });
          break;
        case 'jump':
          this.tweens.add({ targets: s, y: b.y - 28, duration: 260, yoyo: true, repeat: 1, ease: 'Quad.easeOut' });
          break;
        case 'sway':
          this.tweens.add({ targets: s, angle: { from: -6, to: 6 }, duration: 200, yoyo: true, repeat: 3, onComplete: () => { s.angle = 0; } });
          break;
        case 'drink':
          this.tweens.add({ targets: s, angle: b.flip ? -35 : 35, duration: 300, yoyo: true, hold: 500, repeat: 1 });
          break;
        case 'walk': {
          const dir = b.flip ? -1 : 1;
          this.tweens.add({ targets: s, x: b.x + dir * 40, duration: 700, yoyo: true, ease: 'Sine.easeInOut' });
          this.tweens.add({ targets: s, y: b.y - 3, duration: 117, yoyo: true, repeat: 5 });
          break;
        }
        case 'drop':
          s.y = b.y - 50;
          this.tweens.add({ targets: s, y: b.y, duration: 650, ease: 'Bounce.easeOut' });
          break;
        case 'appear':
          s.setScale(sc * 0.2);
          this.tweens.add({ targets: s, scale: sc, duration: 450, ease: 'Back.easeOut' });
          break;
        case 'rise':
          this.tweenLevel(s, Math.max(0.05, b.level - 0.35), b.level, 1000);
          break;
        case 'snow':
          this.snowBurst(s);
          break;
        default: // pulse
          this.tweens.add({ targets: s, scale: sc * 1.2, duration: 180, yoyo: true, repeat: 1, ease: 'Sine.easeOut' });
      }
    }

    snowBurst(s) {
      const b = s.base, h = s.frame.height * b.scale;
      for (let k = 0; k < 26; k++) {
        const p = this.add.image(b.x + rand(-8, 8), b.y - h * 0.5 + rand(-6, 6), 'flake').setScale(2).setDepth(40);
        this.tweens.add({
          targets: p, x: p.x - rand(0, 36), y: this.groundY + rand(4, 20), alpha: { from: 1, to: 0.2 },
          duration: rand(700, 1400), delay: k * 25, ease: 'Sine.easeIn', onComplete: () => p.destroy(),
        });
      }
    }
  }

  window.LessonStage = {
    start(lesson, parent) {
      const ctrl = {
        scene: null, pending: null,
        _ready(sc) { this.scene = sc; if (this.pending !== null) sc.setLine(this.pending); },
        setLine(i) { this.pending = i; if (this.scene) this.scene.setLine(i); },
        focus(str) { if (this.scene) this.scene.focusLinks(str); },
        destroy() { this.scene = null; game.destroy(true); },
      };
      const game = new Phaser.Game({
        type: Phaser.AUTO, parent, width: W, height: H, pixelArt: true, roundPixels: true,
        backgroundColor: '#1a1c2c', banner: false, audio: { noAudio: true },
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_HORIZONTALLY },
      });
      game.scene.add('stage', Stage, true, { lesson, ctrl });
      return ctrl;
    },
  };
})();
