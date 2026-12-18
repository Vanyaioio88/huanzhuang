import {
  ACCESSORY_COLORS,
  BackStyle,
  CategoryTab,
  DRESS_COLORS,
  DressStyle,
  HAIR_COLORS,
  HairStyle,
  HeadwearStyle,
  OutfitState,
  PatternStyle,
  ShoeStyle,
  THEME_CONFIGS,
  ThemeStyle
} from '../types/wardrobe';

interface WardrobeUIProps {
  outfit: OutfitState;
  activeTab: CategoryTab;
  onSelectTab: (tab: CategoryTab) => void;
  onUpdateOutfit: (patch: Partial<OutfitState>, celebrate?: boolean) => void;
}

const TABS: { id: CategoryTab; emoji: string; label: string; color: string }[] = [
  { id: 'dress', emoji: '👗', label: '裙子', color: '#ff85c0' },
  { id: 'hair', emoji: '🎀', label: '发型', color: '#ffb84d' },
  { id: 'headwear', emoji: '👑', label: '头饰', color: '#ffd43b' },
  { id: 'back', emoji: '🦋', label: '翅膀', color: '#b388ff' },
  { id: 'shoes', emoji: '👠', label: '鞋子', color: '#6ecbff' },
  { id: 'theme', emoji: '🌈', label: '舞台', color: '#63e6be' }
];

const DRESS_ITEMS: { id: DressStyle; emoji: string; label: string }[] = [
  { id: 'ballgown', emoji: '👸', label: '公主裙' },
  { id: 'cake', emoji: '🎂', label: '蛋糕裙' },
  { id: 'pinafore', emoji: '🧸', label: '背带裙' },
  { id: 'tutu', emoji: '🩰', label: '芭蕾裙' },
  { id: 'sailor', emoji: '⚓', label: '水手裙' }
];

const PATTERN_ITEMS: { id: PatternStyle; emoji: string; label: string }[] = [
  { id: 'solid', emoji: '⬜', label: '纯色' },
  { id: 'dots', emoji: '⚪', label: '波点' },
  { id: 'stripes', emoji: '🦓', label: '条纹' },
  { id: 'stars', emoji: '⭐', label: '星星' },
  { id: 'hearts', emoji: '💖', label: '爱心' }
];

const HAIR_ITEMS: { id: HairStyle; emoji: string; label: string }[] = [
  { id: 'pigtails', emoji: '👧', label: '双马尾' },
  { id: 'buns', emoji: '🍡', label: '丸子头' },
  { id: 'long', emoji: '🧜‍♀️', label: '长卷发' },
  { id: 'bob', emoji: '🍄', label: '波波头' },
  { id: 'princess', emoji: '👑', label: '公主发' }
];

const HEADWEAR_ITEMS: { id: HeadwearStyle; emoji: string; label: string }[] = [
  { id: 'none', emoji: '🚫', label: '不戴' },
  { id: 'tiara', emoji: '👑', label: '皇冠' },
  { id: 'bow', emoji: '🎀', label: '蝴蝶结' },
  { id: 'bunny', emoji: '🐰', label: '兔耳朵' },
  { id: 'cat', emoji: '🐱', label: '猫耳朵' },
  { id: 'witch', emoji: '🧙‍♀️', label: '魔法帽' }
];

const BACK_ITEMS: { id: BackStyle; emoji: string; label: string }[] = [
  { id: 'none', emoji: '🚫', label: '不背' },
  { id: 'butterfly', emoji: '🦋', label: '蝴蝶翼' },
  { id: 'angel', emoji: '🪽', label: '天使翼' },
  { id: 'backpack', emoji: '🧸', label: '小熊包' },
  { id: 'cape', emoji: '🦸‍♀️', label: '魔法披风' }
];

const SHOE_ITEMS: { id: ShoeStyle; emoji: string; label: string }[] = [
  { id: 'maryjane', emoji: '🥿', label: '小皮鞋' },
  { id: 'ballet', emoji: '🩰', label: '芭蕾鞋' },
  { id: 'boots', emoji: '👢', label: '小雨靴' },
  { id: 'sneakers', emoji: '👟', label: '运动鞋' }
];

const THEME_ITEMS: ThemeStyle[] = ['sakura', 'frozen', 'starry', 'meadow'];

export function WardrobeUI({
  outfit,
  activeTab,
  onSelectTab,
  onUpdateOutfit
}: WardrobeUIProps) {
  return (
    <aside className="wardrobe-panel" aria-label="服装搭配面板">
      {/* Category Icon Tabs */}
      <div className="category-tabs" role="group" aria-label="衣橱分类">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className={`tab-btn ${isActive ? 'active' : ''}`}
              style={
                isActive
                  ? { backgroundColor: tab.color, borderColor: '#ffffff' }
                  : undefined
              }
              onClick={() => onSelectTab(tab.id)}
              aria-label={tab.label}
              aria-pressed={isActive}
              title={tab.label}
            >
              <span className="tab-emoji">{tab.emoji}</span>
            </button>
          );
        })}
      </div>

      {/* Category Options */}
      <div className="wardrobe-content">
        {activeTab === 'dress' && (
          <>
            <div className="item-grid">
              {DRESS_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`item-card ${
                    outfit.dressStyle === item.id ? 'selected' : ''
                  }`}
                  onClick={() => onUpdateOutfit({ dressStyle: item.id }, true)}
                  aria-label={item.label}
                  aria-pressed={outfit.dressStyle === item.id}
                  title={item.label}
                >
                  <span className="item-emoji">{item.emoji}</span>
                </button>
              ))}
            </div>

            <div className="sub-section">
              <div className="swatch-row">
                {DRESS_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`color-dot ${
                      outfit.dressColor === c.hex ? 'selected' : ''
                    }`}
                    style={{ backgroundColor: c.hex }}
                    onClick={() =>
                      onUpdateOutfit({
                        dressColor: c.hex,
                        accentColor: c.accent
                      })
                    }
                    aria-label={c.name}
                    title={c.name}
                  />
                ))}
              </div>
            </div>

            <div className="sub-section">
              <div className="pattern-row">
                {PATTERN_ITEMS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`pattern-btn ${
                      outfit.pattern === p.id ? 'selected' : ''
                    }`}
                    onClick={() => onUpdateOutfit({ pattern: p.id })}
                    aria-label={p.label}
                    aria-pressed={outfit.pattern === p.id}
                    title={p.label}
                  >
                    <span>{p.emoji}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === 'hair' && (
          <>
            <div className="item-grid">
              {HAIR_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`item-card ${
                    outfit.hairStyle === item.id ? 'selected' : ''
                  }`}
                  onClick={() => onUpdateOutfit({ hairStyle: item.id }, true)}
                  aria-label={item.label}
                  aria-pressed={outfit.hairStyle === item.id}
                  title={item.label}
                >
                  <span className="item-emoji">{item.emoji}</span>
                </button>
              ))}
            </div>

            <div className="sub-section">
              <div className="swatch-row">
                {HAIR_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`color-dot ${
                      outfit.hairColor === c.hex ? 'selected' : ''
                    }`}
                    style={{ backgroundColor: c.hex }}
                    onClick={() => onUpdateOutfit({ hairColor: c.hex })}
                    aria-label={c.name}
                    title={c.name}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === 'headwear' && (
          <>
            <div className="item-grid">
              {HEADWEAR_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`item-card ${
                    outfit.headwear === item.id ? 'selected' : ''
                  }`}
                  onClick={() => onUpdateOutfit({ headwear: item.id }, true)}
                  aria-label={item.label}
                  aria-pressed={outfit.headwear === item.id}
                  title={item.label}
                >
                  <span className="item-emoji">{item.emoji}</span>
                </button>
              ))}
            </div>

            {outfit.headwear !== 'none' && (
              <div className="sub-section">
                <div className="swatch-row">
                  {ACCESSORY_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`color-dot ${
                        outfit.headwearColor === c.hex ? 'selected' : ''
                      }`}
                      style={{ backgroundColor: c.hex }}
                      onClick={() => onUpdateOutfit({ headwearColor: c.hex })}
                      aria-label={c.name}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === 'back' && (
          <>
            <div className="item-grid">
              {BACK_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`item-card ${
                    outfit.backItem === item.id ? 'selected' : ''
                  }`}
                  onClick={() => onUpdateOutfit({ backItem: item.id }, true)}
                  aria-label={item.label}
                  aria-pressed={outfit.backItem === item.id}
                  title={item.label}
                >
                  <span className="item-emoji">{item.emoji}</span>
                </button>
              ))}
            </div>

            {outfit.backItem !== 'none' &&
              outfit.backItem !== 'backpack' &&
              outfit.backItem !== 'angel' && (
                <div className="sub-section">
                  <div className="swatch-row">
                    {ACCESSORY_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        className={`color-dot ${
                          outfit.backColor === c.hex ? 'selected' : ''
                        }`}
                        style={{ backgroundColor: c.hex }}
                        onClick={() => onUpdateOutfit({ backColor: c.hex })}
                        aria-label={c.name}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>
              )}
          </>
        )}

        {activeTab === 'shoes' && (
          <>
            <div className="item-grid">
              {SHOE_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`item-card ${
                    outfit.shoeStyle === item.id ? 'selected' : ''
                  }`}
                  onClick={() => onUpdateOutfit({ shoeStyle: item.id }, true)}
                  aria-label={item.label}
                  aria-pressed={outfit.shoeStyle === item.id}
                  title={item.label}
                >
                  <span className="item-emoji">{item.emoji}</span>
                </button>
              ))}
            </div>

            <div className="sub-section">
              <div className="swatch-row">
                {DRESS_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`color-dot ${
                      outfit.shoeColor === c.hex ? 'selected' : ''
                    }`}
                    style={{ backgroundColor: c.hex }}
                    onClick={() => onUpdateOutfit({ shoeColor: c.hex })}
                      aria-label={c.name}
                      title={c.name}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === 'theme' && (
          <div className="item-grid theme-grid">
            {THEME_ITEMS.map((themeKey) => {
              const cfg = THEME_CONFIGS[themeKey];
              return (
                <button
                  key={themeKey}
                  type="button"
                  className={`item-card theme-card ${
                    outfit.theme === themeKey ? 'selected' : ''
                  }`}
                  style={{
                    background: `linear-gradient(135deg, ${cfg.bgTop}, ${cfg.bgBottom})`
                  }}
                  onClick={() => onUpdateOutfit({ theme: themeKey }, true)}
                  aria-label={cfg.name}
                  aria-pressed={outfit.theme === themeKey}
                  title={cfg.name}
                >
                  <span className="item-emoji">{cfg.emoji}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
