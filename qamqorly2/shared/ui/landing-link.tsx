'use client'

import Link from 'next/link'
import type { MouseEvent, ReactNode } from 'react'

type LandingLinkProps = {
  href: string
  children: ReactNode
  className?: string
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void
}

const HEADER_FALLBACK_OFFSET = 104
const ANIMATION_DURATION_MS = 850

let activeScrollFrame: number | null = null

function getHeaderOffset() {
  const header = document.querySelector('header') as HTMLElement | null
  return header ? header.offsetHeight + 16 : HEADER_FALLBACK_OFFSET
}

function isModifiedClick(event: MouseEvent<HTMLAnchorElement>) {
  return event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey
}

function easeInOutCubic(progress: number) {
  return progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2
}

function animateScrollTo(targetTop: number) {
  const startTop = window.scrollY
  const distance = targetTop - startTop
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (activeScrollFrame !== null) {
    window.cancelAnimationFrame(activeScrollFrame)
    activeScrollFrame = null
  }

  if (prefersReducedMotion || Math.abs(distance) < 1) {
    window.scrollTo(0, targetTop)
    return
  }

  const startTime = window.performance.now()

  const scrollStep = (currentTime: number) => {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / ANIMATION_DURATION_MS, 1)
    const nextTop = startTop + distance * easeInOutCubic(progress)

    window.scrollTo(0, nextTop)

    if (progress < 1) {
      activeScrollFrame = window.requestAnimationFrame(scrollStep)
      return
    }

    activeScrollFrame = null
  }

  activeScrollFrame = window.requestAnimationFrame(scrollStep)
}

export default function LandingLink({ href, children, className, onClick }: LandingLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)

    if (event.defaultPrevented || isModifiedClick(event)) {
      return
    }

    const url = new URL(href, window.location.origin)
    const isCurrentLanding = window.location.pathname === '/' && url.origin === window.location.origin && url.pathname === '/'

    if (!isCurrentLanding) {
      return
    }

    let targetTop = 0

    if (url.hash) {
      const target = document.querySelector(url.hash) as HTMLElement | null

      if (!target) {
        return
      }

      targetTop = window.scrollY + target.getBoundingClientRect().top - getHeaderOffset()
    }

    event.preventDefault()

    const nextPath = `${url.pathname}${url.search}${url.hash}`
    window.history.pushState(null, '', nextPath)

    animateScrollTo(Math.max(targetTop, 0))
  }

  return (
    <Link href={href} onClick={handleClick} className={className}>
      {children}
    </Link>
  )
}
