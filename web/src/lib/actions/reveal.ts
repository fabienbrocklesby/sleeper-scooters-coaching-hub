export interface RevealOptions {
  delay?: number
  threshold?: number
  rootMargin?: string
}

export function reveal(node: HTMLElement, options: RevealOptions = {}) {
  const { delay = 0, threshold = 0.12, rootMargin = '0px 0px -60px 0px' } = options

  node.style.setProperty('--reveal-delay', `${delay}ms`)
  node.classList.add('reveal')

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          node.classList.add('revealed')
          observer.unobserve(node)
        }
      })
    },
    { threshold, rootMargin }
  )

  observer.observe(node)

  return {
    destroy() {
      observer.disconnect()
    }
  }
}
