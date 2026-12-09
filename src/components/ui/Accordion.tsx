import { AnimatePresence, motion } from 'motion/react'
import { useId, useState } from 'react'
import { cn } from '../../lib/cn'
import { Icon } from './Icons'

type AccordionItem = {
  q: string
  a: string
  id?: string
}

type AccordionProps = {
  items: AccordionItem[]
  openIndex?: number
  onOpenChange?: (index: number) => void
}

export function Accordion({ items, openIndex: controlledIndex, onOpenChange }: AccordionProps) {
  const [internalIndex, setInternalIndex] = useState<number>(0)
  const openIndex = controlledIndex ?? internalIndex
  const baseId = useId()

  const toggle = (index: number) => {
    const next = openIndex === index ? -1 : index
    if (controlledIndex === undefined) setInternalIndex(next)
    onOpenChange?.(next)
  }

  return (
    <div className="border-t-2 border-ink/10">
      {items.map((item, index) => {
        const isOpen = openIndex === index
        const buttonId = `${baseId}-button-${index}`
        const panelId = `${baseId}-panel-${index}`

        return (
          <div
            key={item.q}
            id={item.id ? `faq-${item.id}` : undefined}
            className="border-b-2 border-ink/10"
          >
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(index)}
                className="group flex w-full items-center justify-between gap-6 py-5 text-left"
              >
                <span className="font-display text-lg font-bold tracking-tight text-ink sm:text-xl">
                  {item.q}
                </span>
                <span
                  className={cn(
                    'grid size-9 shrink-0 place-items-center rounded-full border-2 border-ink transition-all duration-300',
                    isOpen ? 'rotate-45 bg-butter' : 'bg-cream group-hover:bg-mint-200',
                  )}
                >
                  <Icon name="plus" className="size-4" strokeWidth={2.6} />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="panel"
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="max-w-2xl pr-10 pb-6 text-[0.95rem] leading-relaxed text-ink/70">
                    {item.a}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
