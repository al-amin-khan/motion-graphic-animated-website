import { useState } from 'react'
import miloBlur from '../../assets/milo-blur.jpg'
import miloSquare from '../../assets/milo-square.jpg'
import miloWide from '../../assets/milo.jpg'
import { cn } from '../../lib/cn'

type MiloPortraitProps = {
  className?: string
  imgClassName?: string
}

const ALT =
  'Milo, a bearded cartoon founder in glasses and a peach shirt, smiling up at a mint-green sky with cream clouds.'

/** Progressive, responsive portrait of the mascot. Blur-up placeholder, square crop on mobile. */
export function MiloPortrait({ className, imgClassName }: MiloPortraitProps) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div
      className={cn('relative overflow-hidden bg-mint-400', className)}
      style={{
        backgroundImage: `url(${miloBlur})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <picture>
        <source media="(max-width: 767px)" srcSet={miloSquare} width={900} height={900} />
        <img
          src={miloWide}
          alt={ALT}
          width={1600}
          height={897}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={cn(
            'h-full w-full object-cover object-[28%_center] transition-[opacity,transform] duration-700 ease-out',
            loaded ? 'opacity-100' : 'opacity-0',
            imgClassName,
          )}
        />
      </picture>
    </div>
  )
}

/** Small round sticker version for the hero. */
export function MiloSticker({ className }: { className?: string }) {
  return (
    <figure
      aria-hidden="true"
      className={cn(
        'relative shrink-0 overflow-hidden rounded-full border-[3px] border-ink bg-mint-400 shadow-[4px_4px_0_0_var(--color-ink)]',
        className,
      )}
      style={{
        backgroundImage: `url(${miloSquare})`,
        backgroundSize: '155%',
        backgroundPosition: '36% 7%',
        backgroundRepeat: 'no-repeat',
      }}
    />
  )
}
