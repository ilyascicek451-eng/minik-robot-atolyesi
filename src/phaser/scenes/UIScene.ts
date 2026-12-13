import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '@/phaser/config';
import { SaveSystem } from '@/phaser/systems/SaveSystem';
import { AudioSystem } from '@/phaser/systems/AudioSystem';
import { ParentalGate } from '@/phaser/systems/ParentalGate';

/**
 * Her sahnenin üstünde duran UI katmanı:
 *  - Sol üstte toplam yıldız göstergesi
 *  - Sağ üstte ses aç/kapa
 *  - Sağ üstte "ebeveyn" (kilitli mağaza) butonu
 *
 * UIScene her zaman en üstte çalışır; diğer sahneler onu `scene.launch`
 * ile başlatır. Modal açıldığında girişi engellemek için tam ekran
 * bir engelleyici (blocker) kullanılır.
 */

export interface UIStarsPayload {
  stars: number;
}

export const UI_EVENTS = {
  STARS_CHANGED: 'ui:starsChanged',
  OPEN_STORE: 'ui:openStore',
  OPEN_SETTINGS: 'ui:openSettings'
} as const;

export class UIScene extends Phaser.Scene {
  private starsText!: Phaser.GameObjects.Text;
  private starIcon!: Phaser.GameObjects.Graphics;
  private soundBtn!: Phaser.GameObjects.Container;
  private parentBtn!: Phaser.GameObjects.Container;
  private modalRoot?: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'UIScene', active: false });
  }

  create(): void {
    this.buildTopBar();
    this.refreshStars();

    // Diğer sahnelerden gelen sinyalleri dinle
    this.game.events.on(UI_EVENTS.STARS_CHANGED, this.refreshStars, this);
    this.game.events.on(UI_EVENTS.OPEN_STORE, this.openStore, this);
    this.game.events.on(UI_EVENTS.OPEN_SETTINGS, this.openSettings, this);

    // Sahne kapanırken temizle
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(UI_EVENTS.STARS_CHANGED, this.refreshStars, this);
      this.game.events.off(UI_EVENTS.OPEN_STORE, this.openStore, this);
      this.game.events.off(UI_EVENTS.OPEN_SETTINGS, this.openSettings, this);
    });
  }

  // ---------- ÜST BAR ----------

  private buildTopBar(): void {
    const barH = 96;

    // Arka plan
    const bar = this.add.graphics();
    bar.fillStyle(0x1a2b4a, 0.55);
    bar.fillRoundedRect(16, 16, GAME_WIDTH - 32, barH, 24);

    // Yıldız ikonu
    this.starIcon = this.add.graphics();
    this.drawStar(this.starIcon, 70, 64, 22);
    this.starIcon.setDepth(1);

    // Yıldız sayacı
    this.starsText = this.add.text(100, 64, '0', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '36px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0, 0.5);

    // Ses butonu
    this.soundBtn = this.buildIconButton(
      GAME_WIDTH - 160, 64, this.iconSoundOn(), () => this.toggleSound()
    );

    // Ebeveyn / mağaza butonu
    this.parentBtn = this.buildIconButton(
      GAME_WIDTH - 70, 64, this.iconParent(), () => this.openStoreWithGate()
    );
  }

  private drawStar(g: Phaser.GameObjects.Graphics, cx: number, cy: number, r: number): void {
    const pts = 5;
    const step = Math.PI / pts;
    g.fillStyle(0xffd166, 1);
    g.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + i * step;
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fillPath();
    g.lineStyle(3, 0xb98a12, 1);
    g.strokePath();
  }

  private buildIconButton(
    x: number, y: number,
    drawIcon: (container: Phaser.GameObjects.Container) => void,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(0xffffff, 0.15);
    bg.fillCircle(0, 0, 38);
    bg.lineStyle(3, 0xffffff, 0.35);
    bg.strokeCircle(0, 0, 38);
    container.add(bg);

    drawIcon(container);

    const hit = this.add.zone(0, 0, 76, 76)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    container.add(hit);

    hit.on('pointerdown', () => {
      this.tweens.add({ targets: container, scale: 0.92, duration: 80, yoyo: true });
    });
    hit.on('pointerup', onClick);

    return container;
  }

  private iconSoundOn(): (c: Phaser.GameObjects.Container) => void {
    return (c) => {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      // Hoparlör
      g.beginPath();
      g.moveTo(-14, -8);
      g.lineTo(-6, -8);
      g.lineTo(4, -18);
      g.lineTo(4, 18);
      g.lineTo(-6, 8);
      g.lineTo(-14, 8);
      g.closePath();
      g.fillPath();
      // Ses dalgaları
      g.lineStyle(3, 0xffffff, 1);
      g.beginPath();
      g.arc(8, 0, 8, Phaser.Math.DegToRad(-50), Phaser.Math.DegToRad(50), false);
      g.strokePath();
      g.beginPath();
      g.arc(8, 0, 14, Phaser.Math.DegToRad(-50), Phaser.Math.DegToRad(50), false);
      g.strokePath();
      c.add(g);
      (c as any)._iconGraphics = g;
    };
  }

  private iconSoundOff(): (c: Phaser.GameObjects.Container) => void {
    return (c) => {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.7);
      g.beginPath();
      g.moveTo(-14, -8);
      g.lineTo(-6, -8);
      g.lineTo(4, -18);
      g.lineTo(4, 18);
      g.lineTo(-6, 8);
      g.lineTo(-14, 8);
      g.closePath();
      g.fillPath();
      g.lineStyle(4, 0xff7a7a, 1);
      g.beginPath();
      g.moveTo(10, -10);
      g.lineTo(22, 10);
      g.moveTo(22, -10);
      g.lineTo(10, 10);
      g.strokePath();
      c.add(g);
      (c as any)._iconGraphics = g;
    };
  }

  private iconParent(): (c: Phaser.GameObjects.Container) => void {
    return (c) => {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillRoundedRect(-16, -4, 32, 24, 6);
      g.lineStyle(5, 0xffffff, 1);
      g.beginPath();
      g.arc(0, -4, 12, Phaser.Math.DegToRad(180), Phaser.Math.DegToRad(360), false);
      g.strokePath();
      c.add(g);
    };
  }

  private toggleSound(): void {
    const newVal = !SaveSystem.isSoundOn();
    SaveSystem.setSoundOn(newVal);
    if (newVal) AudioSystem.play('sfx_tap');

    // İkonu yenile
    const g = (this.soundBtn as any)._iconGraphics as Phaser.GameObjects.Graphics;
    g?.destroy();
    if (newVal) this.iconSoundOn()(this.soundBtn);
    else this.iconSoundOff()(this.soundBtn);
  }

  // ---------- YILDIZ GÖSTERGESİ ----------

  private refreshStars(): void {
    const stars = SaveSystem.getStars();
    this.starsText.setText(stars.toString());

    // Kısa bir "pulse" efekti
    this.tweens.add({
      targets: [this.starIcon, this.starsText],
      scale: 1.15,
      duration: 180,
      yoyo: true,
      ease: 'Quad.Out'
    });
  }

  // ---------- EBEVEYN KAPISI + MAĞAZA ----------

  private openStoreWithGate(): void {
    AudioSystem.play('sfx_tap');

    if (SaveSystem.isPremium()) {
      this.openStore();
      return;
    }

    ParentalGate.show(this, {
      title: 'Büyükler İçin',
      onSuccess: () => this.openStore()
    });
  }

  // ---------- MAĞAZA ----------

  private openStore(): void {
    if (this.modalRoot) return;

    const root = this.add.container(0, 0).setDepth(5000);
    this.modalRoot = root;

    // Karartma + girdi engelleyici
    const blocker = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.65)
      .setOrigin(0)
      .setInteractive();
    root.add(blocker);

    const panelW = GAME_WIDTH - 80;
    const panelH = 900;
    const px = 40;
    const py = (GAME_HEIGHT - panelH) / 2;

    const panel = this.add.graphics();
    panel.fillStyle(0x2a3b5a, 1);
    panel.fillRoundedRect(px, py, panelW, panelH, 32);
    panel.lineStyle(4, 0x4a5f8a, 1);
    panel.strokeRoundedRect(px, py, panelW, panelH, 32);
    root.add(panel);

    // Başlık
    const title = this.add.text(GAME_WIDTH / 2, py + 60, 'Mağaza', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '40px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);
    root.add(title);

    // Açıklama
    const desc = this.add.text(
      GAME_WIDTH / 2, py + 130,
      'Tek seferlik satın alma. Abonelik yok, reklam yok.',
      {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '22px',
        color: '#c8d4ea',
        align: 'center',
        wordWrap: { width: panelW - 80 }
      }
    ).setOrigin(0.5);
    root.add(desc);

    if (SaveSystem.isPremium()) {
      // Zaten açık
      const ok = this.add.text(
        GAME_WIDTH / 2, py + panelH / 2,
        '✓ Tüm adalar ve parçalar açık.\nTeşekkürler!',
        {
          fontFamily: 'system-ui, sans-serif',
          fontSize: '28px',
          color: '#9be7c4',
          align: 'center'
        }
      ).setOrigin(0.5);
      root.add(ok);
    } else {
      // Ürün kartı
      const cardW = panelW - 80;
      const cardH = 260;
      const cardX = GAME_WIDTH / 2 - cardW / 2;
      const cardY = py + 200;

      const card = this.add.graphics();
      card.fillStyle(0x3a4b6a, 1);
      card.fillRoundedRect(cardX, cardY, cardW, cardH, 24);
      card.lineStyle(3, 0xffd166, 1);
      card.strokeRoundedRect(cardX, cardY, cardW, cardH, 24);
      root.add(card);

      const prodTitle = this.add.text(cardX + 30, cardY + 30, 'Tam Sürüm', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '32px',
        fontStyle: 'bold',
        color: '#ffd166'
      });
      root.add(prodTitle);

      const bullets = [
        '✓ 4 yeni ada (60 bölümün 40\u2019ı)',
        '✓ 6 özel robot parçası',
        '✓ Sınırsız oynama, reklamsız'
      ];
      bullets.forEach((t, i) => {
        const b = this.add.text(cardX + 30, cardY + 84 + i * 38, t, {
          fontFamily: 'system-ui, sans-serif',
          fontSize: '22px',
          color: '#e6eefc'
        });
        root.add(b);
      });

      // Fiyat / satın alma
      const buyBtn = this.createActionButton(
        GAME_WIDTH / 2, cardY + cardH + 80,
        cardW - 60, 96, 'Satın Al • ₺49,99', 0xffd166, '#1a2b4a'
      );
      buyBtn.on('pointerup', () => this.fakePurchase());
      root.add(buyBtn);
    }

    // Kapat butonu
    const closeBtn = this.createActionButton(
      GAME_WIDTH / 2, py + panelH - 80,
      panelW - 100, 80, 'Kapat', 0x6a7a9a, '#ffffff'
    );
    closeBtn.on('pointerup', () => this.closeModal());
    root.add(closeBtn);

    // Açılış animasyonu
    root.setAlpha(0);
    this.tweens.add({ targets: root, alpha: 1, duration: 220 });
    panel.setScale(1);
  }

  private createActionButton(
    x: number, y: number, w: number, h: number,
    label: string, bgColor: number, textColor: string
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(bgColor, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 22);
    c.add(bg);

    const t = this.add.text(0, 0, label, {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '28px',
      fontStyle: 'bold',
      color: textColor
    }).setOrigin(0.5);
    c.add(t);

    const hit = this.add.zone(0, 0, w, h)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    c.add(hit);

    hit.on('pointerdown', () => {
      this.tweens.add({ targets: c, scale: 0.96, duration: 80, yoyo: true });
    });
    // pointerup eventini dışarıya yönlendirmek için shim
    hit.on('pointerup', () => {
      AudioSystem.play('sfx_tap');
      c.emit('pointerup');
    });

    return c;
  }

  /**
   * Demo amaçlı sahte satın alma. Gerçek uygulamada Capacitor Purchases
   * (veya Google Play Billing) ile değiştirilir; sonuç başarılı olduğunda
   * SaveSystem.setPremium() çağrılır.
   */
  private fakePurchase(): void {
    AudioSystem.play('sfx_unlock');
    SaveSystem.setPremium();
    AudioSystem.play('sfx_success');

    // Kutlama konfeti
    this.emitConfettiBurst();

    this.time.delayedCall(1400, () => this.closeModal());
  }

  private closeModal(): void {
    if (!this.modalRoot) return;
    const root = this.modalRoot;
    this.modalRoot = undefined;
    this.tweens.add({
      targets: root,
      alpha: 0,
      duration: 200,
      onComplete: () => root.destroy(true)
    });
  }

  // ---------- AYARLAR ----------

  private openSettings(): void {
    if (this.modalRoot) return;
    // İleride genişletilebilir. Şimdilik ses aç/kapa ve ilerleme sıfırlama.
    const root = this.add.container(0, 0).setDepth(5000);
    this.modalRoot = root;

    const blocker = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.65)
      .setOrigin(0)
      .setInteractive();
    root.add(blocker);

    const panelW = GAME_WIDTH - 100;
    const panelH = 600;
    const px = 50;
    const py = (GAME_HEIGHT - panelH) / 2;

    const panel = this.add.graphics();
    panel.fillStyle(0x2a3b5a, 1);
    panel.fillRoundedRect(px, py, panelW, panelH, 32);
    panel.lineStyle(4, 0x4a5f8a, 1);
    panel.strokeRoundedRect(px, py, panelW, panelH, 32);
    root.add(panel);

    const title = this.add.text(GAME_WIDTH / 2, py + 60, 'Ayarlar', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '38px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);
    root.add(title);

    // Ses satırı
    const soundRow = this.createToggleRow(
      GAME_WIDTH / 2, py + 180, panelW - 80, 90,
      'Ses', SaveSystem.isSoundOn(), (v) => {
        SaveSystem.setSoundOn(v);
        if (v) AudioSystem.play('sfx_tap');
      }
    );
    root.add(soundRow);

    // Titreşim satırı
    const hapticsRow = this.createToggleRow(
      GAME_WIDTH / 2, py + 290, panelW - 80, 90,
      'Titreşim', SaveSystem.isHapticsOn(), (v) => {
        SaveSystem.setHapticsOn(v);
        if (v) AudioSystem.play('sfx_tap');
      }
    );
    root.add(hapticsRow);

    const closeBtn = this.createActionButton(
      GAME_WIDTH / 2, py + panelH - 80,
      panelW - 100, 80, 'Kapat', 0x6a7a9a, '#ffffff'
    );
    closeBtn.on('pointerup', () => this.closeModal());
    root.add(closeBtn);

    root.setAlpha(0);
    this.tweens.add({ targets: root, alpha: 1, duration: 220 });
  }

  private createToggleRow(
    x: number, y: number, w: number, h: number,
    label: string, initial: boolean, onChange: (v: boolean) => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(0x3a4b6a, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 20);
    c.add(bg);

    const lbl = this.add.text(-w / 2 + 30, 0, label, {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '26px',
      color: '#ffffff'
    }).setOrigin(0, 0.5);
    c.add(lbl);

    const switchRoot = this.add.container(w / 2 - 60, 0);
    const track = this.add.graphics();
    const knob = this.add.graphics();
    switchRoot.add(track);
    switchRoot.add(knob);
    c.add(switchRoot);

    let value = initial;
    const render = () => {
      track.clear();
      track.fillStyle(value ? 0x5adf6e : 0x4a5f8a, 1);
      track.fillRoundedRect(-40, -22, 80, 44, 22);
      knob.clear();
      knob.fillStyle(0xffffff, 1);
      knob.fillCircle(value ? 20 : -20, 0, 18);
    };
    render();

    const hit = this.add.zone(0, 0, w, h)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    c.add(hit);

    hit.on('pointerup', () => {
      value = !value;
      render();
      onChange(value);
    });

    return c;
  }

  // ---------- KONFETİ ----------

  private emitConfettiBurst(): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const colors = [0xffd166, 0xff8ac4, 0x5adf6e, 0x4aa8ff, 0xb57bff];
    for (let i = 0; i < 60; i++) {
      const angle = (i / 60) * Math.PI * 2;
      const dist = Phaser.Math.Between(120, 320);
      const c = this.add.rectangle(
        cx, cy,
        Phaser.Math.Between(8, 16),
        Phaser.Math.Between(8, 16),
        colors[i % colors.length]
      ).setDepth(6000);
      this.tweens.add({
        targets: c,
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist + 200,
        angle: Phaser.Math.Between(-360, 360),
        alpha: 0,
        duration: Phaser.Math.Between(900, 1600),
        ease: 'Cubic.Out',
        onComplete: () => c.destroy()
      });
    }
  }
}
