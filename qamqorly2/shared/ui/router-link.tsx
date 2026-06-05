'use client'

import LandingLink from '@/shared/ui/landing-link'

const RouterLink = ({
  link,
  text,
  className = '',
}: {
  link: string
  text: string
  className?: string
}) => {
  return (
    <LandingLink
      href={link}
      className={`text-xs font-semibold tracking-wide text-slate-500 transition hover:text-[#8d6241] ${className}`}
    >
      {text}
    </LandingLink>
  )
}

export default RouterLink
