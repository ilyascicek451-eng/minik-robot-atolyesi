import Phaser from 'phaser';
import { phaserConfig } from '@/phaser/config';
import { SaveSystem } from '@/phaser/systems/SaveSystem';
import { AudioSystem } from '@/phaser/systems/AudioSystem';

// Çocuk güvenliği: uzun basış menüsü, çift dokunma yakınlaştırma ve
// metin seçimini kapat.
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('selectstart', (e) => e.preventDefault());

// Kayıt ve ses sistemlerini global olarak başlat.
SaveSystem.init();
AudioSystem.init();

// Phaser oyununu başlat.
const game = new Phaser.Game(phaserConfig);

// Sayfa arka plana atıldığında sesi duraklat (pil dostu).
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    AudioSystem.pauseAll();
  } else {
    AudioSystem.resumeAll();
  }
});

// Hata ayıklama için konsola bırak.
(window as any).__game = game;
