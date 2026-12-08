import { VARIANTS, type VariantKey } from '../../data/site'
import { cn } from '../../lib/cn'
import { Icon } from '../ui/Icons'
import { useId } from 'react'

type VariantPickerProps = {
  value: VariantKey
  onChange: (key: VariantKey) => void
  showNames?: boolean
  size?: 'sm' | 'md'
  className?: string
  legend?: string
}

export function VariantPicker({
  value,
  onChange,
  showNames = true,
  size = 'md',
  className,
  legend = 'Choose your mood',
}: VariantPickerProps) {
  const name = useId()

  return (
    <fieldset className={cn('min-w-0 border-0 p-0', className)}>
      <legend className="sr-only">{legend}</legend>
      <div className="flex flex-wrap gap-2.5">
        {VARIANTS.map((variant) => {
          const checked = value === variant.key
          return (
            <label key={variant.key} className="group relative cursor-pointer">
              <input
                type="radio"
                name={name}
                value={variant.key}
                checked={checked}
                onChange={() => onChange(variant.key)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  'flex items-center rounded-full border-2 border-ink bg-cream font-semibold transition-all duration-200',
                  'peer-checked:bg-butter peer-checked:shadow-[3px_3px_0_0_var(--color-ink)]',
                  'peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-[3px] peer-focus-visible:outline-ink',
                  'group-hover:-translate-y-0.5',
                  showNames ? 'gap-2.5 py-2 pr-4 pl-2' : 'p-1.5',
                  size === 'sm' ? 'text-xs' : 'text-sm',
                )}
              >
                <span
                  className={cn(
                    'relative grid shrink-0 place-items-center rounded-full border-2 border-ink',
                    size === 'sm' ? 'size-6' : 'size-8',
                  )}
                  style={{ backgroundColor: variant.body }}
                >
                  {checked && (
                    <Icon
                      name="check"
                      className={
                        variant.key === 'midnight' ? 'size-3 text-cream' : 'size-3 text-ink'
                      }
                      strokeWidth={3.2}
                    />
                  )}
                </span>
                {showNames && <span className="whitespace-nowrap">{variant.name}</span>}
                {!showNames && <span className="sr-only">{variant.name}</span>}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
