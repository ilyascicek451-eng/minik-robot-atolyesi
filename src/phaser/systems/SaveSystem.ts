/**
 * Cihazda kalıcı ilerleme saklar. İnternet gerekmez, kişisel veri saklamaz.
 * localStorage anahtarları tek bir JSON blob'unda tutulur.
 */

const STORAGE_KEY = 'minik_robot_atolyesi_save_v1';

export interface SaveData {
  version: number;
  stars: number;                    // Toplam yıldız (para birimi)
  completedLevels: string[];        // Örn. ["1-1", "1-2", ...]
  unlockedParts: string[];          // Açılan parça kimlikleri
  selectedParts: Record<string, string>; // slot -> parçaId
  purchasedFull: boolean;           // Tek seferlik tam sürüm satın alındı mı
  isPremiumUnlocked: boolean;       // Ada 3-6 kilidi açık mı
  soundOn: boolean;
  hapticsOn: boolean;
  lastPlayedAt: number;
}

const DEFAULT_DATA: SaveData = {
  version: 1,
  stars: 0,
  completedLevels: [],
  unlockedParts: ['head_basic', 'body_basic', 'arm_basic', 'wheel_basic', 'antenna_basic', 'color_blue'],
  selectedParts: {
    head: 'head_basic',
    body: 'body_basic',
    arm: 'arm_basic',
    wheel: 'wheel_basic',
    antenna: 'antenna_basic',
    color: 'color_blue'
  },
  purchasedFull: false,
  isPremiumUnlocked: false,
  soundOn: true,
  hapticsOn: true,
  lastPlayedAt: Date.now()
};

class SaveSystemImpl {
  private data: SaveData = { ...DEFAULT_DATA };
  private loaded = false;

  init(): void {
    if (this.loaded) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SaveData>;
        this.data = { ...DEFAULT_DATA, ...parsed };
        // Şema sürümü kontrolü (ileri sürümlerde göç noktası)
        if (!Array.isArray(this.data.completedLevels)) this.data.completedLevels = [];
        if (!Array.isArray(this.data.unlockedParts) || this.data.unlockedParts.length === 0) {
          this.data.unlockedParts = [...DEFAULT_DATA.unlockedParts];
        }
      }
    } catch (e) {
      console.warn('[SaveSystem] Okuma hatası, varsayılana dönüldü.', e);
      this.data = { ...DEFAULT_DATA };
    }
    this.loaded = true;
  }

  private persist(): void {
    try {
      this.data.lastPlayedAt = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.warn('[SaveSystem] Yazma hatası.', e);
    }
  }

  // ---- Yıldızlar ----
  getStars(): number { return this.data.stars; }
  addStars(amount: number): void {
    if (amount <= 0) return;
    this.data.stars += amount;
    this.persist();
  }
  spendStars(amount: number): boolean {
    if (amount <= 0) return true;
    if (this.data.stars < amount) return false;
    this.data.stars -= amount;
    this.persist();
    return true;
  }

  // ---- Bölümler ----
  isLevelCompleted(levelId: string): boolean {
    return this.data.completedLevels.includes(levelId);
  }
  markLevelCompleted(levelId: string): void {
    if (!this.data.completedLevels.includes(levelId)) {
      this.data.completedLevels.push(levelId);
      this.persist();
    }
  }
  getCompletedCount(): number { return this.data.completedLevels.length; }

  // ---- Parçalar ----
  isPartUnlocked(partId: string): boolean {
    return this.data.unlockedParts.includes(partId);
  }
  unlockPart(partId: string): void {
    if (!this.data.unlockedParts.includes(partId)) {
      this.data.unlockedParts.push(partId);
      this.persist();
    }
  }

  // ---- Robot seçimi ----
  getSelected(slot: string): string | undefined {
    return this.data.selectedParts[slot];
  }
  setSelected(slot: string, partId: string): void {
    this.data.selectedParts[slot] = partId;
    this.persist();
  }
  getSelectedParts(): Record<string, string> {
    return { ...this.data.selectedParts };
  }

  // ---- Satın alma / premium ----
  isPremium(): boolean { return this.data.isPremiumUnlocked; }
  setPremium(): void {
    this.data.isPremiumUnlocked = true;
    this.data.purchasedFull = true;
    this.persist();
  }

  // ---- Ayar ----
  isSoundOn(): boolean { return this.data.soundOn; }
  setSoundOn(on: boolean): void {
    this.data.soundOn = on;
    this.persist();
  }
  isHapticsOn(): boolean { return this.data.hapticsOn; }
  setHapticsOn(on: boolean): void {
    this.data.hapticsOn = on;
    this.persist();
  }

  // ---- Test / ayarlar için sıfırlama ----
  reset(): void {
    this.data = { ...DEFAULT_DATA };
    this.persist();
  }

  // Okuma için salt veri (ayar ekranlarında gösterebilmek için)
  snapshot(): Readonly<SaveData> {
    return JSON.parse(JSON.stringify(this.data));
  }
}

export const SaveSystem = new SaveSystemImpl();
