import { useId } from 'react'
import type { Variant } from '../../data/site'
import { cn } from '../../lib/cn'

type BottleProps = {
  variant: Variant
  className?: string
  decorative?: boolean
  liquid?: number
}

/**
 * The product, drawn as vectors so it can scale, recolour and come apart.
 * Groups carry `data-part` hooks that the anatomy section drives with GSAP.
 */
export function Bottle({ variant, className, decorative = false, liquid = 0.62 }: BottleProps) {
  const rawId = useId()
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '')
  const bodyGradientId = `bottle-body-${uid}`
  const capGradientId = `bottle-cap-${uid}`
  const labelGradientId = `bottle-label-${uid}`
  const coreClipId = `bottle-core-${uid}`
  const titleId = `bottle-title-${uid}`

  const liquidTop = Math.round(656 - 380 * Math.min(Math.max(liquid, 0.1), 0.95))

  return (
    <svg
      viewBox="0 0 300 760"
      className={cn('h-full w-auto', className)}
      role={decorative ? 'presentation' : 'img'}
      aria-hidden={decorative || undefined}
      aria-labelledby={decorative ? undefined : titleId}
    >
      {!decorative && <title id={titleId}>{`HAPI 01 bottle in ${variant.name}`}</title>}

      <defs>
        <linearGradient id={bodyGradientId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={variant.bodyShade} />
          <stop offset="10%" stopColor={variant.bodyShade} />
          <stop offset="22%" stopColor={variant.body} />
          <stop offset="68%" stopColor={variant.body} />
          <stop offset="88%" stopColor={variant.bodyLight} />
          <stop offset="100%" stopColor={variant.bodyShade} />
        </linearGradient>

        <linearGradient id={capGradientId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={variant.capShade} />
          <stop offset="26%" stopColor={variant.cap} />
          <stop offset="78%" stopColor={variant.cap} />
          <stop offset="100%" stopColor={variant.capShade} />
        </linearGradient>

        <linearGradient id={labelGradientId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F1E4CC" />
          <stop offset="14%" stopColor="#FBF4E6" />
          <stop offset="82%" stopColor="#FBF4E6" />
          <stop offset="100%" stopColor="#EFE0C4" />
        </linearGradient>

        <clipPath id={coreClipId}>
          <rect x="84" y="268" width="132" height="384" rx="34" />
        </clipPath>
      </defs>

      {/* floor shadow */}
      <ellipse data-part="shadow" cx="150" cy="724" rx="84" ry="13" fill="#241F2B" opacity="0.16" />

      {/* inner vacuum core — revealed when the shell slides away */}
      <g data-part="core" className="bottle-part">
        <rect
          x="84"
          y="268"
          width="132"
          height="384"
          rx="34"
          fill="#EFFAF7"
          stroke="#241F2B"
          strokeWidth="5"
        />
        <g clipPath={`url(#${coreClipId})`}>
          <path
            d={`M84 ${liquidTop} q 16.5 -10 33 0 t 33 0 t 33 0 t 33 0 V 656 H84 Z`}
            fill="#7ED2C2"
          />
          <path
            d={`M84 ${liquidTop} q 16.5 -10 33 0 t 33 0 t 33 0 t 33 0`}
            fill="none"
            stroke="#B9EFE6"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="112" cy="520" r="6" fill="#F1FBF8" opacity="0.7" className="bubble-rise" />
          <circle
            cx="146"
            cy="452"
            r="4"
            fill="#F1FBF8"
            opacity="0.6"
            className="bubble-rise"
            style={{ animationDelay: '1.4s' }}
          />
          <circle
            cx="171"
            cy="588"
            r="7"
            fill="#F1FBF8"
            opacity="0.55"
            className="bubble-rise"
            style={{ animationDelay: '2.6s' }}
          />
          <rect
            x="94"
            y="280"
            width="112"
            height="360"
            rx="26"
            fill="none"
            stroke="#241F2B"
            strokeWidth="3"
            opacity="0.12"
          />
        </g>
        <rect
          x="84"
          y="268"
          width="132"
          height="384"
          rx="34"
          fill="none"
          stroke="#241F2B"
          strokeWidth="5"
        />
      </g>

      {/* outer shell */}
      <g data-part="body" className="bottle-part">
        <path
          d="M96 128 L96 150 C96 176 86 188 74 202 C62 216 56 232 56 254 L56 646 C56 678 78 698 110 698 L190 698 C222 698 244 678 244 646 L244 254 C244 232 238 216 226 202 C214 188 204 176 204 150 L204 128 Z"
          fill={`url(#${bodyGradientId})`}
          stroke="#241F2B"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path
          d="M224 198 C234 216 236 236 236 256 L236 326"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.32"
        />
        <path
          d="M236 520 L236 626"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="9"
          strokeLinecap="round"
          opacity="0.2"
        />
        <path
          d="M64 268 L64 628"
          fill="none"
          stroke="#241F2B"
          strokeWidth="9"
          strokeLinecap="round"
          opacity="0.07"
        />

        {/* 24h badge */}
        <g>
          <circle cx="214" cy="566" r="26" fill="#FFD166" stroke="#241F2B" strokeWidth="4" />
          <text
            x="214"
            y="566"
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="'Bricolage Grotesque Variable', sans-serif"
            fontSize="16"
            fontWeight="800"
            fill="#241F2B"
          >
            24h
          </text>
          <text
            x="214"
            y="580"
            textAnchor="middle"
            fontFamily="'Plus Jakarta Sans Variable', sans-serif"
            fontSize="5"
            fontWeight="700"
            letterSpacing="1.2"
            fill="#241F2B"
            opacity="0.7"
          >
            COLD
          </text>
        </g>
      </g>

      {/* label */}
      <g data-part="label" className="bottle-part">
        <rect
          x="56"
          y="344"
          width="188"
          height="156"
          rx="6"
          fill={`url(#${labelGradientId})`}
          stroke="#241F2B"
          strokeWidth="5"
        />
        <text
          x="150"
          y="374"
          textAnchor="middle"
          fontFamily="'Plus Jakarta Sans Variable', sans-serif"
          fontSize="7.6"
          fontWeight="700"
          letterSpacing="2.5"
          fill="#241F2B"
          opacity="0.55"
        >
          THE HAPPY BOTTLE
        </text>
        <text
          x="150"
          y="428"
          textAnchor="middle"
          fontFamily="'Bricolage Grotesque Variable', sans-serif"
          fontSize="50"
          fontWeight="800"
          letterSpacing="-3.2"
          fill="#241F2B"
        >
          hapi
        </text>
        <path d="M112 446 L188 446" stroke="#241F2B" strokeWidth="2" opacity="0.18" />
        <text
          x="150"
          y="470"
          textAnchor="middle"
          fontFamily="'Plus Jakarta Sans Variable', sans-serif"
          fontSize="8"
          fontWeight="700"
          letterSpacing="1.4"
          fill="#241F2B"
          opacity="0.62"
        >
          750 ML · 24H COLD
        </text>
      </g>

      {/* base bumper */}
      <g data-part="base" className="bottle-part">
        <path
          d="M56 640 H244 V646 C244 678 222 698 190 698 H110 C78 698 56 678 56 646 Z"
          fill={variant.bodyShade}
          stroke="#241F2B"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d="M68 660 L82 660"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.28"
        />
      </g>

      {/* cap */}
      <g data-part="cap" className="bottle-part">
        <path
          d="M200 64 h16 a18 18 0 0 1 18 18 v10 a18 18 0 0 1 -18 18 h-16"
          fill="none"
          stroke="#241F2B"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          d="M200 64 h16 a18 18 0 0 1 18 18 v10 a18 18 0 0 1 -18 18 h-16"
          fill="none"
          stroke={variant.cap}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <rect
          x="94"
          y="44"
          width="114"
          height="88"
          rx="22"
          fill={`url(#${capGradientId})`}
          stroke="#241F2B"
          strokeWidth="6"
        />
        <path
          d="M120 56 L120 92 M140 54 L140 96 M164 54 L164 96 M184 56 L184 92"
          stroke="#241F2B"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.18"
        />
        <ellipse
          cx="124"
          cy="63"
          rx="17"
          ry="7"
          fill="#FFFFFF"
          opacity="0.3"
          transform="rotate(-14 124 63)"
        />
        <rect
          x="94"
          y="106"
          width="114"
          height="28"
          rx="12"
          fill={variant.capShade}
          stroke="#241F2B"
          strokeWidth="5"
        />
      </g>
    </svg>
  )
}
