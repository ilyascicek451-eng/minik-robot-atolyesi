import Phaser from 'phaser';

/**
 * Ebeveyn kilidi: çocukların satın alma ekranına erişmesini engeller.
 * Basit bir matematik sorusu sorar. Doğru cevap verilince onay callback'i çağrılır.
 *
 * Google Play "Families" politikası gereği:
 *  - Reklam yok, takip yok, kişisel veri yok.
 *  - Satın alma öncesi bu geçit zorunlu.
 */

export interface ParentalGateOptions {
  title?: string;
  onSuccess: () => void;
  onCancel?: () => void;
}

const COLORS = {
  overlay: 0x000000,
  panel: 0x2a3b5a,
  panelBorder: 0x4a5f8a,
  button: 0x52b7ff,
  buttonHover: 0x70c8ff,
  cancel: 0x6a7a9a,
  text: '#ffffff',
  textSoft: '#c8d4ea'
};

export class ParentalGate {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private answer: number;
  private question: string;

  constructor(scene: Phaser.Scene, private options: ParentalGateOptions) {
    this.scene = scene;

    const { question, answer } = this.generateQuestion();
    this.question = question;
    this.answer = answer;

    const w = scene.scale.width;
    const h = scene.scale.height;

    this.container = scene.add.container(0, 0).setDepth(9999);

    const overlay = scene.add.rectangle(0, 0, w, h, COLORS.overlay, 0.75)
      .setOrigin(0)
      .setInteractive();
    this.container.add(overlay);

    const panelW = Math.min(w * 0.86, 560);
    const panelH = 560;
    const panelX = (w - panelW) / 2;
    const panelY = (h - panelH) / 2;

    const panel = scene.add.graphics();
    panel.fillStyle(COLORS.panel, 1);
    panel.fillRoundedRect(panelX, panelY, panelW, panelH, 28);
    panel.lineStyle(4, COLORS.panelBorder, 1);
    panel.strokeRoundedRect(panelX, panelY, panelW, panelH, 28);
    this.container.add(panel);

    const title = this.options.title ?? 'Ebeveyn Onayı';
    const titleText = scene.add.text(w / 2, panelY + 48, title, {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '34px',
      fontStyle: 'bold',
      color: COLORS.text
    }).setOrigin(0.5);
    this.container.add(titleText);

    const subtitle = scene.add.text(
      w / 2, panelY + 102,
      'Devam etmek için aşağıdaki soruyu yanıtlayın:',
      {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '22px',
        color: COLORS.textSoft,
        align: 'center',
        wordWrap: { width: panelW - 60 }
      }
    ).setOrigin(0.5);
    this.container.add(subtitle);

    const questionText = scene.add.text(
      w / 2, panelY + 200,
      this.question,
      {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '64px',
        fontStyle: 'bold',
        color: '#ffd166'
      }
    ).setOrigin(0.5);
    this.container.add(questionText);

    // Cevap butonları (4 seçenek)
    const choices = this.buildChoices();
    const cols = 2;
    const bw = (panelW - 90) / cols;
    const bh = 96;
    const gapX = 20;
    const gapY = 20;
    const startX = panelX + 30 + bw / 2;
    const startY = panelY + 300 + bh / 2;

    choices.forEach((value, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = startX + col * (bw + gapX);
      const cy = startY + row * (bh + gapY);
      this.createButton(cx, cy, bw, bh, value.toString(), value === this.answer);
    });

    // İptal butonu (kapatma, createButton içindeki dokunma alanında)
    this.createButton(
      w / 2, panelY + panelH - 72, panelW - 80, 76, 'İptal', false, true
    );

    // Açılış animasyonu
    this.container.setAlpha(0);
    scene.tweens.add({ targets: this.container, alpha: 1, duration: 220, ease: 'Cubic.Out' });
  }

  private buildChoices(): number[] {
    const correct = this.answer;
    const set = new Set<number>([correct]);
    while (set.size < 4) {
      const offset = Phaser.Math.Between(-20, 20);
      if (offset === 0) continue;
      const v = correct + offset;
      if (v <= 0) continue;
      set.add(v);
    }
    return Phaser.Utils.Array.Shuffle(Array.from(set));
  }

  private createButton(
    x: number, y: number, w: number, h: number,
    label: string, isCorrect: boolean, isCancel = false
  ): Phaser.GameObjects.Container {
    const btn = this.scene.add.container(x, y);
    const bg = this.scene.add.graphics();
    const baseColor = isCancel ? COLORS.cancel : COLORS.button;
    bg.fillStyle(baseColor, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 20);
    btn.add(bg);

    const txt = this.scene.add.text(0, 0, label, {
      fontFamily: 'system-ui, sans-serif',
      fontSize: isCancel ? '26px' : '40px',
      fontStyle: 'bold',
      color: COLORS.text
    }).setOrigin(0.5);
    btn.add(txt);

    const hit = this.scene.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
    btn.add(hit);

    hit.on('pointerdown', () => {
      this.scene.tweens.add({ targets: btn, scale: 0.96, duration: 80, yoyo: true });
    });
    hit.on('pointerup', () => {
      if (isCancel) {
        this.close(false);
        return;
      }
      if (isCorrect) {
        this.close(true);
      } else {
        // Yanlış cevap: butonu hafifçe salla
        this.scene.tweens.add({
          targets: btn,
          x: btn.x + 10,
          duration: 60,
          yoyo: true,
          repeat: 2,
          onComplete: () => { btn.x = x; }
        });
      }
    });

    this.container.add(btn);
    return btn;
  }

  private close(success: boolean): void {
    this.scene.tweens.add({
      targets: this.container,
      alpha: 0,
      duration: 200,
      onComplete: () => {
        this.container.destroy(true);
        if (success) {
          this.options.onSuccess();
        } else if (this.options.onCancel) {
          this.options.onCancel();
        }
      }
    });
  }

  private generateQuestion(): { question: string; answer: number } {
    // Çocuklar için zor ama yetişkin için kolay — Google önerisi: iki basamaklı çarpma
    // Sabit örneklerle dönüşümlü, her zaman aynı soru olmasın diye 3 varyant.
    const variants = [
      { a: 12, b: 3 },
      { a: 14, b: 2 },
      { a: 15, b: 3 }
    ];
    const v = variants[Phaser.Math.Between(0, variants.length - 1)];
    return { question: `${v.a} × ${v.b} = ?`, answer: v.a * v.b };
  }

  /** Statik yardımcı: kısa kullanım. */
  static show(scene: Phaser.Scene, options: ParentalGateOptions): ParentalGate {
    return new ParentalGate(scene, options);
  }
}
