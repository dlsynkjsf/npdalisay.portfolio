import { useEffect, useState, type RefObject } from 'react'

export function useInView(
  ref: RefObject<Element | null>,
  { root, rootMargin, threshold }: IntersectionObserverInit = {},
): boolean {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting)
    }, { root, rootMargin, threshold })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, root, rootMargin, threshold])

  return inView
}
