import { ButtonLink } from "@/components/ui/Button";
import { rampTeaser } from "@/data/home";

/**
 * Home promo for The Ramp: copy on the left, a quiet perspective runway on
 * the right whose lines keep travelling towards the viewer.
 */
export function RampTeaser() {
  return (
    <section className="container-x pt-14 md:pt-24">
      <div className="grid overflow-hidden bg-sand md:grid-cols-2">
        <div data-reveal className="flex flex-col justify-center px-6 py-12 md:px-14 md:py-20">
          <p className="eyebrow text-muted">{rampTeaser.kicker}</p>
          <h2 className="mt-3 text-[30px] leading-[1.08] font-semibold tracking-[-0.02em] md:text-[44px]">{rampTeaser.title}</h2>
          <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-muted">{rampTeaser.body}</p>
          <ButtonLink href={rampTeaser.cta.href} className="mt-8 self-start">
            {rampTeaser.cta.label}
          </ButtonLink>
        </div>

        <div aria-hidden="true" className="relative h-64 [perspective:420px] md:h-auto md:min-h-[380px]">
          {/* The ramp: a white strip tilted away, with travelling seams and glowing edges */}
          <div
            className="absolute bottom-0 left-1/2 h-[260%] w-[40%] origin-bottom -translate-x-1/2 [transform:rotateX(72deg)] border-x border-[#fff3df] bg-[#fbf9f6] shadow-[0_0_30px_rgba(255,243,223,0.9)]"
            style={{
              backgroundImage: "repeating-linear-gradient(to bottom, transparent 0 118px, rgba(20,20,20,0.08) 118px 120px)",
              animation: "runway-travel 2.4s linear infinite",
            }}
          />
          {/* Light posts either side */}
          <div className="absolute inset-x-0 bottom-0 flex h-full items-end justify-center gap-[46%] pb-[12%]">
            <span className="h-[46%] w-px bg-[#e9dcc4] shadow-[0_0_12px_#fff3df]" />
            <span className="h-[46%] w-px bg-[#e9dcc4] shadow-[0_0_12px_#fff3df]" />
          </div>
          <span className="eyebrow absolute top-6 right-6 text-ink/40 md:top-8 md:right-8">3D · Scroll to walk</span>
        </div>
      </div>
    </section>
  );
}
