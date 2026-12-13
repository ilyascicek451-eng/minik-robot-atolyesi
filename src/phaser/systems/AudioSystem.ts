import Phaser from 'phaser';
import { SaveSystem } from '@/phaser/systems/SaveSystem';

/**
 * Ses efektleri yönetimi. Dosyalar public/assets/audio/ altında aranır.
 * Dosya yoksa sessizce çalışır (geliştirme kolaylığı için hata vermez).
 */

interface SoundEntry {
  key: string;
  path: string;         // public/ altına göreli
  volume?: number;
}

// Kenney UI Audio / "Interface Sounds" örnekleri.
// Kullanıcı kendi CC0 seslerini public/assets/audio/ altına bırakır.
const SFX_LIST: SoundEntry[] = [
  { key: 'sfx_tap',       path: 'assets/audio/tap.ogg',        volume: 0.6 },
  { key: 'sfx_drop',      path: 'assets/audio/drop.ogg',       volume: 0.7 },
  { key: 'sfx_star',      path: 'assets/audio/star.ogg',       volume: 0.8 },
  { key: 'sfx_success',   path: 'assets/audio/success.ogg',    volume: 0.9 },
  { key: 'sfx_confetti',  path: 'assets/audio/confetti.ogg',   volume: 0.8 },
  { key: 'sfx_error',     path: 'assets/audio/error_soft.ogg', volume: 0.5 },
  { key: 'sfx_robot',     path: 'assets/audio/robot_happy.ogg',volume: 0.8 },
  { key: 'sfx_unlock',    path: 'assets/audio/unlock.ogg',     volume: 0.9 }
];

class AudioSystemImpl {
  private game: Phaser.Game | null = null;
  private ready = false;
  private paused = false;

  init(): void {
    // Phaser sahnesi hazır olduğunda preload tarafında yüklenecek.
  }

  /** BootScene içinden çağrılır; ses dosyalarını yükler. */
  preload(scene: Phaser.Scene): void {
    this.game = scene.game;
    for (const s of SFX_LIST) {
      // Varlık yoksa sessizce geç.
      if (scene.cache.audio.exists(s.key)) continue;
      try {
        scene.load.audio(s.key, s.path);
      } catch {
        /* yoksay */
      }
    }
    scene.load.once(Phaser.Loader.Events.COMPLETE, () => {
      this.ready = true;
    });
  }

  play(key: string, config: Phaser.Types.Sound.SoundConfig = {}): void {
    if (!this.ready || this.paused) return;
    if (!SaveSystem.isSoundOn()) return;
    const scene = this.game?.scene.getScenes(true)[0];
    if (!scene || !scene.sound) return;
    if (!scene.cache.audio.exists(key)) return;

    const vol = SFX_LIST.find((s) => s.key === key)?.volume ?? 0.7;
    try {
      scene.sound.play(key, { volume: vol, ...config });
    } catch {
      /* yoksay */
    }
  }

  // Yumuşak tekrar çalan müzik/ambiyans (opsiyonel)
  private backgroundMusic: Phaser.Sound.BaseSound | null = null;
  playMusic(key: string, volume = 0.35): void {
    if (!SaveSystem.isSoundOn()) return;
    const scene = this.game?.scene.getScenes(true)[0];
    if (!scene || !scene.cache.audio.exists(key)) return;
    if (this.backgroundMusic) return;
    try {
      this.backgroundMusic = scene.sound.add(key, { loop: true, volume });
      this.backgroundMusic.play();
    } catch {
      this.backgroundMusic = null;
    }
  }
  stopMusic(): void {
    if (this.backgroundMusic) {
      try { this.backgroundMusic.stop(); } catch { /* yoksay */ }
      this.backgroundMusic = null;
    }
  }

  pauseAll(): void {
    this.paused = true;
    this.stopMusic();
  }
  resumeAll(): void {
    this.paused = false;
  }
}

export const AudioSystem = new AudioSystemImpl();
