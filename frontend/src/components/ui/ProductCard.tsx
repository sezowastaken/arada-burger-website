"use client";

import Image from "next/image";
import VariantSelector, {
  useVariantSelection,
  type VariantConfig,
} from "@/components/ui/VariantSelector";

type ProductCardProps = {
  imageSrc?: string;
  imageAlt: string;
  name: string;
  price: string;
  description: string;
  className?: string;
  variantConfig?: VariantConfig;
};

/**
 * CHECKER DIVIDER
 * ---------------------------------------------------------
 * 10x10 tile kullanıyoruz.
 * Tile içinde iki adet 5x5 kırmızı kare var.
 * Divider yüksekliğini tam 10px verdiğimiz için
 * her kartta tam ve sabit "2 checker row" görünür.
 */
const checkerSvg = `data:image/svg+xml;utf8,<svg width="10" height="10" xmlns="http://www.w3.org/2000/svg"><rect width="5" height="5" fill="%23a60002" /><rect x="5" y="5" width="5" height="5" fill="%23a60002" /></svg>`;

const checkerStyle = {
  backgroundImage: `url('${checkerSvg}')`,
  backgroundSize: "10px 10px",
  backgroundRepeat: "repeat",
};

export default function ProductCard({
  imageSrc = "",
  imageAlt,
  name,
  price,
  description,
  className = "",
  variantConfig,
}: ProductCardProps) {
  if (variantConfig) {
    return (
      <VariantProductCard
        config={variantConfig}
        imageAlt={imageAlt}
        name={name}
        className={className}
      />
    );
  }

  const hasImage = Boolean(imageSrc && imageSrc.trim().length > 0);

  return (
    <article
      className={`group relative flex aspect-[2/3] w-full max-w-[450px] flex-col overflow-hidden rounded-[48px] shadow-[6px_6px_20px_rgba(30,28,16,0.15)] transition-all duration-500 hover:-translate-y-2 hover:shadow-[12px_12px_32px_rgba(30,28,16,0.25)] ${className}`}
    >
      {/* Frame Background */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/vintage_frame_2.png"
          alt="Card Frame Background"
          fill
          className="object-cover"
          priority
        />
      </div>

      {/* Content Layer */}
      <div className="relative z-10 flex h-full flex-col px-10 py-12">
        {/* Visual Area */}
        <div className="relative h-[44%] w-full">
          <div className="absolute inset-0 mx-2 overflow-hidden rounded-[40px] border border-[#1e1c10]/5">
            <div
              className="absolute inset-0 z-0 scale-150 opacity-70"
              style={{
                backgroundImage: `
                  repeating-conic-gradient(
                    from 0deg at 50% 50%,
                    #a60002 0deg 15deg,
                    transparent 15deg 30deg
                  )
                `,
              }}
            />
          </div>

          {hasImage ? (
            <div className="relative z-10 h-full w-full transition-transform duration-500 group-hover:scale-125">
              <Image
                src={imageSrc}
                alt={imageAlt}
                fill
                className="object-contain drop-shadow-[0_25px_40px_rgba(0,0,0,0.35)]"
              />
            </div>
          ) : (
            <div className="relative z-10 flex h-full w-full items-center justify-center">
              <span className="rounded-full border-2 border-[#1e1c10]/10 bg-[#fff9e7]/90 px-8 py-3 font-[family:var(--font-epilogue)] text-lg font-black uppercase tracking-[0.2em] text-[#a60002] shadow-[4px_4px_0px_rgba(30,28,16,0.08)]">
                Arada
              </span>
            </div>
          )}
        </div>

        {/* Checker Divider */}
        <div className="relative z-20 my-4 h-[10px] w-full bg-transparent">
          <div className="h-full w-full opacity-90" style={checkerStyle} />
        </div>

        {/* Text Area */}
        <div className="relative z-20 flex flex-1 flex-col items-center justify-start text-center">
          <h3 className="font-[family:var(--font-epilogue)] text-[clamp(1.35rem,1.55vw,1.85rem)] font-black uppercase leading-[0.92] tracking-tighter text-[#1e1c10]">
            {name}
          </h3>

          <div className="mt-3 rounded-full bg-[#f2a11a] px-5 py-1 font-[family:var(--font-epilogue)] text-[1.1rem] font-black text-[#a60002] shadow-[2px_2px_0px_#1e1c10]">
            {price}
          </div>

          <p className="mt-4 font-[family:var(--font-manrope)] text-[0.8rem] font-bold leading-[1.35] text-[#1e1c10]/80">
            {description}
          </p>
        </div>
      </div>

      {/* Grain Overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-30 opacity-[0.04] mix-blend-multiply"
        style={{
          backgroundImage:
            'url("https://www.transparenttextures.com/patterns/stardust.png")',
        }}
      />
    </article>
  );
}

/**
 * VARYASYONLU KART (ör. dönerler)
 * ---------------------------------------------------------
 * Normal kartla aynı çerçeve, ışınlı görsel alanı, dama ayırıcı ve fiyat etiketi.
 * Seçim değişince görsel, fiyat ve açıklama sayfa yenilenmeden değişir.
 *
 * Farklar:
 * - Seçici butonlara yer açmak için iç boşluk biraz daha dar (çerçeve çizgisinin
 *   içinde kalır).
 * - Dar ekranlarda yer kalmazsa önce açıklama kırpılır, sonra görsel küçülür
 *   (min-h ile tamamen kaybolmaz); seçim butonları ve fiyat her zaman görünür.
 * - Varyasyon görselleri, ürünün etrafında şeffaf boşluk bulunan kare
 *   fotoğraflar; scale ile bu boşluk telafi edilir. object-cover yerine
 *   contain kullanıldı ki görsel alanı çok daraldığında ürün kesik şerit
 *   gibi değil, küçük ama bütün görünsün.
 *   Tüm varyasyon görselleri üst üste durur, seçim değişince anında görünür.
 */
function VariantProductCard({
  config,
  imageAlt,
  name,
  className = "",
}: {
  config: VariantConfig;
  imageAlt: string;
  name: string;
  className?: string;
}) {
  const { selection, select, activeIndex, active, selectionLabel } =
    useVariantSelection(config);
  const variant = active ?? config.variants[0];

  return (
    <article
      className={`group relative flex aspect-[2/3] w-full max-w-[450px] flex-col overflow-hidden rounded-[48px] shadow-[6px_6px_20px_rgba(30,28,16,0.15)] transition-all duration-500 hover:-translate-y-2 hover:shadow-[12px_12px_32px_rgba(30,28,16,0.25)] ${className}`}
    >
      {/* Frame Background */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/vintage_frame_2.png"
          alt="Card Frame Background"
          fill
          className="object-cover"
          priority
        />
      </div>

      {/* Content Layer — tek sütun: yalnızca görsel (flex-shrink) ve açıklama (flex-1) esner */}
      <div className="relative z-10 flex h-full flex-col items-center px-6 py-8 text-center xl:py-10">
        {/* Visual Area — çok daralırsa (≈1024px ekran) ince şerit yerine tamamen gizlenir */}
        <div className="relative min-h-0 w-full flex-[0_1_36%] [container-type:size]">
          <div className="absolute inset-0 mx-2 overflow-hidden rounded-[40px] border border-[#1e1c10]/5 [@container(max-height:56px)]:hidden">
            <div
              className="absolute inset-0 z-0 scale-150 opacity-70"
              style={{
                backgroundImage: `
                  repeating-conic-gradient(
                    from 0deg at 50% 50%,
                    #a60002 0deg 15deg,
                    transparent 15deg 30deg
                  )
                `,
              }}
            />
          </div>

          <div className="relative z-10 h-full w-full transition-transform duration-500 group-hover:scale-125 [@container(max-height:56px)]:hidden">
            {config.variants.map((item, index) => (
              <Image
                key={item.image}
                src={item.image}
                alt={index === activeIndex ? `${imageAlt} (${selectionLabel})` : ""}
                aria-hidden={index !== activeIndex}
                fill
                sizes="(min-width: 1024px) 320px, 100vw"
                className={`scale-[1.55] object-contain drop-shadow-[0_25px_40px_rgba(0,0,0,0.35)] transition-opacity duration-300 ${
                  index === activeIndex ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Checker Divider */}
        <div className="relative z-20 my-2.5 h-[10px] w-full shrink-0 bg-transparent">
          <div className="h-full w-full opacity-90" style={checkerStyle} />
        </div>

        {/* Text Area — isim, seçim ve fiyat hiç küçülmez; görselin üstünde kalsın diye z-20 */}
        <h3 className="relative z-20 shrink-0 font-[family:var(--font-epilogue)] text-[clamp(1.35rem,1.55vw,1.85rem)] font-black uppercase leading-[0.92] tracking-tighter text-[#1e1c10]">
          {name}
        </h3>

        <VariantSelector
          config={config}
          selection={selection}
          onSelect={select}
          className="relative z-20 mt-2 shrink-0"
        />

        <div
          aria-live="polite"
          className="relative z-20 mt-2.5 shrink-0 rounded-full bg-[#f2a11a] px-5 py-1 font-[family:var(--font-epilogue)] text-[1.1rem] font-black text-[#a60002] shadow-[2px_2px_0px_#1e1c10]"
        >
          ₺{variant.price}
        </div>

        <p className="relative z-20 mt-2 min-h-0 flex-[1_1_0%] overflow-hidden font-[family:var(--font-manrope)] text-[0.8rem] font-bold leading-[1.35] text-[#1e1c10]/80 [mask-image:linear-gradient(to_bottom,black_78%,transparent)]">
          {variant.description}
        </p>
      </div>

      {/* Grain Overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-30 opacity-[0.04] mix-blend-multiply"
        style={{
          backgroundImage:
            'url("https://www.transparenttextures.com/patterns/stardust.png")',
        }}
      />
    </article>
  );
}