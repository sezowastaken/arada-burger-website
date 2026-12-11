"use client";

import { useState } from "react";

export type VariantChoice = { id: string; label: string; icon?: string };
export type VariantOption = { id: string; label: string; choices: VariantChoice[] };

export type ProductVariant = {
  selection: Record<string, string>;
  price: number;
  image: string;
  description: string;
};

export type VariantConfig = {
  options: VariantOption[];
  // Seçilemeyen ama bilinmesi gereken sabit bilgi (ör. sebzeli dönerde yalnızca garlic sos)
  fixedNote?: { icon?: string; label: string };
  variants: ProductVariant[];
};

/**
 * Kartın seçim durumunu tutar ve seçime karşılık gelen varyasyonu döner.
 * Varsayılan seçim, her seçeneğin ilk şıkkıdır (ör. Tavuk + Garlic).
 */
export function useVariantSelection(config?: VariantConfig) {
  const [selection, setSelection] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      (config?.options ?? []).map((option) => [option.id, option.choices[0]?.id ?? ""])
    )
  );

  const matchIndex = config
    ? config.variants.findIndex((variant) =>
        Object.entries(variant.selection).every(([optionId, choiceId]) => selection[optionId] === choiceId)
      )
    : -1;
  const activeIndex = Math.max(0, matchIndex);
  const active = config?.variants[activeIndex];

  const select = (optionId: string, choiceId: string) =>
    setSelection((prev) => ({ ...prev, [optionId]: choiceId }));

  // Görselin alt metni için: "Tavuk, Garlic" gibi
  const selectionLabel = (config?.options ?? [])
    .map((option) => option.choices.find((choice) => choice.id === selection[option.id])?.label)
    .filter(Boolean)
    .join(", ");

  return { selection, select, activeIndex, active, selectionLabel };
}

/**
 * SIZE GUIDE
 * - card:  masaüstü grid kartı (fare ile kullanılır, kart içi alan dar)
 * - touch: mobil kart ve açılır pencere (parmakla rahat dokunulabilir, 44px)
 */
const sizeStyles = {
  card: {
    stack: "gap-1.5",
    track: "p-[2px]",
    // Dar kartta (≈1024px ekran) "🧄 Garlic" kesilmesin diye harf aralığı normal
    button: "h-6 gap-1 px-0.5 text-[0.68rem] tracking-normal",
    // Not satırı, seçim satırıyla aynı yükseklikte (buton + iç boşluk + kenarlık)
    note: "h-8 text-[0.64rem]",
  },
  touch: {
    stack: "gap-2",
    track: "p-[3px]",
    button: "h-11 gap-1.5 px-2 text-[0.95rem] tracking-wide",
    note: "h-[54px] text-[0.85rem]",
  },
};

type VariantSelectorProps = {
  config: VariantConfig;
  selection: Record<string, string>;
  onSelect: (optionId: string, choiceId: string) => void;
  size?: keyof typeof sizeStyles;
  className?: string;
};

export default function VariantSelector({
  config,
  selection,
  onSelect,
  size = "card",
  className = "",
}: VariantSelectorProps) {
  const s = sizeStyles[size];

  return (
    <div className={`flex w-full flex-col ${s.stack} ${className}`}>
      {config.options.map((option) => (
        <div
          key={option.id}
          role="group"
          aria-label={option.label}
          className={`flex w-full rounded-full border-2 border-[#1e1c10] bg-[#fff9e7] shadow-[2px_2px_0px_#1e1c10] ${s.track}`}
        >
          {option.choices.map((choice) => {
            const isSelected = selection[option.id] === choice.id;

            return (
              <button
                key={choice.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelect(option.id, choice.id)}
                className={`flex min-w-0 flex-1 items-center justify-center rounded-full font-display font-black uppercase leading-none transition-colors duration-200 ${s.button} ${
                  isSelected
                    ? "bg-[#a60002] text-[#fff9e7] shadow-[inset_0_-2px_0_rgba(0,0,0,0.25)]"
                    : "text-[#1e1c10]/60 hover:bg-[#f2a11a]/25 hover:text-[#1e1c10]"
                }`}
              >
                {choice.icon && (
                  <span aria-hidden="true" className="text-[1.15em] leading-none">
                    {choice.icon}
                  </span>
                )}
                <span className="truncate">{choice.label}</span>
              </button>
            );
          })}
        </div>
      ))}

      {config.fixedNote && (
        <div
          className={`flex w-full items-center justify-center gap-1.5 rounded-full border-2 border-dashed border-[#1e1c10]/25 font-display font-black uppercase leading-none tracking-wide text-[#1e1c10]/70 ${s.note}`}
        >
          {config.fixedNote.icon && (
            <span aria-hidden="true" className="text-[1.15em] leading-none">
              {config.fixedNote.icon}
            </span>
          )}
          <span className="truncate">{config.fixedNote.label}</span>
        </div>
      )}
    </div>
  );
}
