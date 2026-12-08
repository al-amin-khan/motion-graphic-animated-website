import { Cloud } from '../ui/Decor'

/** Painted sky behind the hero: sun, drifting clouds, suspended bubbles. */
export function HeroSky() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(130%_100%_at_50%_-10%,#E8FAF4_0%,#B9EFE6_38%,#8FDCCF_72%,#6ECABB_100%)]" />

      {/* sun */}
      <div className="absolute -top-28 right-[-6%] size-[22rem] rounded-full bg-[radial-gradient(circle_at_50%_50%,#FFE6A8_0%,#FFD166_55%,rgba(255,209,102,0)_72%)] md:right-[4%] md:size-[30rem]" />

      {/* clouds */}
      <Cloud className="absolute top-[22%] left-[-4%] w-56 text-cream/80 float-slow sm:w-72" />
      <Cloud className="absolute top-[64%] left-[8%] w-40 text-cream/60 float-fast sm:w-52" />
      <Cloud className="absolute top-[16%] right-[16%] w-40 text-cream/55 float-fast sm:w-56" />
      <Cloud className="absolute right-[-6%] bottom-[16%] w-64 text-cream/45 float-slow sm:w-80" />

      {/* bubbles */}
      <div className="absolute top-[30%] left-[46%] size-6 rounded-full border-2 border-white/50 bg-white/10" />
      <div className="absolute top-[52%] right-[38%] size-3 rounded-full border-2 border-white/50 bg-white/20" />
      <div className="absolute bottom-[26%] left-[30%] size-4 rounded-full border-2 border-white/40 bg-white/15" />

      {/* soft paper fade at the base */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-cream" />
    </div>
  )
}
