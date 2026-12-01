import { useState, type ComponentType, type ReactNode, type Ref } from 'react'
import { motion, type MotionProps, type MotionStyle } from 'motion/react'

export type RevealEffect = 'pop' | 'type' | 'fade' | 'slots' | 'checkpoint' | 'trail'

type RevealElement = keyof HTMLElementTagNameMap & keyof typeof motion

type RevealProps = {
  children: ReactNode
  className?: string
  delay?: number
  elementRef?: Ref<HTMLElement>
  effect?: RevealEffect
  as?: RevealElement
}

export function Reveal({
  children,
  className,
  delay = 0,
  elementRef,
  effect,
  as: Element = 'div',
}: RevealProps) {
  const [entered, setEntered] = useState(false)

  const MotionElement = motion[Element] as ComponentType<MotionProps & {
    children: ReactNode
    className?: string
    ref?: Ref<HTMLElement>
  }>

  if (!effect) return <MotionElement ref={elementRef} className={className}>{children}</MotionElement>

  return (
    <MotionElement
      ref={elementRef}
      className={[className, `reveal-${effect}`].filter(Boolean).join(' ')}
      data-reveal=""
      data-entered={entered || undefined}
      onViewportEnter={() => setEntered(true)}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      style={{ '--reveal-delay': `${Math.min(delay, 0.36)}s` } as MotionStyle}
    >
      {children}
    </MotionElement>
  )
}
