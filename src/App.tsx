import { useEffect, useRef, useState } from 'react';
import { Camera, RotateCw, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import {
  CategoryTab,
  DEFAULT_OUTFIT,
  OutfitState,
  generateRandomOutfit
} from './types/wardrobe';
import { Scene3D, Scene3DHandle } from './components/Scene3D';
import { WardrobeUI } from './components/WardrobeUI';
import { soundPlayer } from './utils/sound';

export function App() {
  const [outfit, setOutfit] = useState<OutfitState>(DEFAULT_OUTFIT);
  const [activeTab, setActiveTab] = useState<CategoryTab>('dress');
  const [celebrateTrigger, setCelebrateTrigger] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  const sceneRef = useRef<Scene3DHandle>(null);

  useEffect(() => {
    if (!photoUrl) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPhotoUrl(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [photoUrl]);

  const handleUpdateOutfit = (
    patch: Partial<OutfitState>,
    celebrate = false
  ) => {
    setOutfit((prev) => ({ ...prev, ...patch }));
    soundPlayer.playPop();
    if (celebrate) {
      setCelebrateTrigger((c) => c + 1);
    }
  };

  const handleMagicRandom = () => {
    setOutfit((prev) => generateRandomOutfit(prev.theme));
    soundPlayer.playMagic();
    setCelebrateTrigger((c) => c + 1);
  };

  const handleTwirl = () => {
    soundPlayer.playTwirl();
    setCelebrateTrigger((c) => c + 1);
  };

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    soundPlayer.enabled = next;
    if (next) soundPlayer.playPop();
  };

  const handleTakePhoto = () => {
    const dataUrl = sceneRef.current?.capturePhoto();
    if (!dataUrl) return;
    soundPlayer.playCamera();
    setPhotoUrl(dataUrl);
  };

  const handleDownloadPhoto = () => {
    if (!photoUrl) return;
    const link = document.createElement('a');
    link.href = photoUrl;
    link.download = `magic-doll-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="app-shell">
      {/* 3D Stage Area */}
      <main className="stage-area">
        <Scene3D
          ref={sceneRef}
          outfit={outfit}
          celebrateTrigger={celebrateTrigger}
          inspectJewelry={activeTab === 'jewelry'}
        />

        {/* Floating Big Action Buttons */}
        <div className="top-actions">
          <div className="action-cluster">
            <button
              type="button"
              className="action-fab magic-fab"
              onClick={handleMagicRandom}
              aria-label="魔法随机换装"
              title="魔法随机换装"
            >
              <Sparkles size={26} strokeWidth={2.5} />
            </button>

            <button
              type="button"
              className="action-fab twirl-fab"
              onClick={handleTwirl}
              aria-label="转圈圈"
              title="转圈圈"
            >
              <RotateCw size={24} strokeWidth={2.5} />
            </button>
          </div>

          <div className="action-cluster">
            <button
              type="button"
              className="action-fab camera-fab"
              onClick={handleTakePhoto}
              aria-label="拍照"
              title="拍照"
            >
              <Camera size={24} strokeWidth={2.5} />
            </button>

            <button
              type="button"
              className="action-fab sound-fab"
              onClick={handleToggleSound}
              aria-label={soundOn ? '关闭声音' : '打开声音'}
              aria-pressed={soundOn}
              title={soundOn ? '关闭声音' : '打开声音'}
            >
              {soundOn ? (
                <Volume2 size={24} strokeWidth={2.5} />
              ) : (
                <VolumeX size={24} strokeWidth={2.5} />
              )}
            </button>
          </div>
        </div>
      </main>

      {/* Kid-Friendly Wardrobe Drawer */}
      <WardrobeUI
        outfit={outfit}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          soundPlayer.playPop();
        }}
        onUpdateOutfit={handleUpdateOutfit}
      />

      {/* Polaroid Photo Preview Modal */}
      {photoUrl && (
        <div className="photo-overlay" onClick={() => setPhotoUrl(null)}>
          <div
            className="polaroid-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="造型照片"
          >
            <button
              type="button"
              className="polaroid-close"
              onClick={() => setPhotoUrl(null)}
              aria-label="关闭"
              autoFocus
            >
              <X size={24} strokeWidth={2.8} />
            </button>
            <img src={photoUrl} alt="造型留念" className="polaroid-img" />
            <div className="polaroid-footer">
              <button
                type="button"
                className="save-photo-btn"
                onClick={handleDownloadPhoto}
              >
                💾 保存照片 ✨
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
