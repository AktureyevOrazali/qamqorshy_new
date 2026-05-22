'use client'

import { useEffect } from 'react'

export default function LandingReveal() {
  useEffect(() => {
    const root = document.documentElement
    const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))

    if (targets.length === 0) {
      return
    }

    root.classList.add('reveal-ready')

    const showAll = () => {
      targets.forEach((target) => target.classList.add('is-visible'))
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion || !('IntersectionObserver' in window)) {
      showAll()
      return () => {
        root.classList.remove('reveal-ready')
        targets.forEach((target) => target.classList.remove('is-visible'))
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return
          }

          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        })
      },
      {
        threshold: 0.18,
        rootMargin: '0px 0px -8% 0px',
      }
    )

    targets.forEach((target, index) => {
      target.style.setProperty('--reveal-delay', `${Math.min(index * 80, 240)}ms`)
      observer.observe(target)
    })

    return () => {
      observer.disconnect()
      root.classList.remove('reveal-ready')
      targets.forEach((target) => {
        target.classList.remove('is-visible')
        target.style.removeProperty('--reveal-delay')
      })
    }
  }, [])

  return null
}
