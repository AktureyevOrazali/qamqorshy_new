import LogoutButton from '@/components/auth/logout-button'
import LanguageSwitcher from '@/components/common/language-switcher'
import { getCurrentUser } from '@/lib/auth'
import { getDictionary, getLangFromCookies } from '@/lib/i18n'
import PrimaryButton from '@/shared/ui/buttons/primary-button'
import LandingLink from '@/shared/ui/landing-link'

import Brand from './brand'
import MobileMenu from './mobile-menu'
import NavBar from './navbar'

const Header = async () => {
  const session = await getCurrentUser()
  const lang = await getLangFromCookies()
  const dict = getDictionary(lang)

  return (
    <header className="fixed left-0 top-0 z-50 h-16 w-full border-b border-white/60 bg-white/80 px-4 backdrop-blur-xl md:h-20 md:px-10">
      <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between">
        <LandingLink href="/" className="group flex items-center gap-3">
          <Brand />
        </LandingLink>

        <NavBar session={session} labels={dict.nav} />

        <div className="hidden items-center gap-2 md:flex">
          <LanguageSwitcher currentLang={lang} />
          {session ? (
            <>
              <PrimaryButton href="/dashboard" text={dict.nav.dashboard} variant="outlined" className="min-w-[8.6rem] justify-center text-xs" />
              {session.role !== 'ADMIN' && (
                <PrimaryButton href="/profile" text={dict.nav.profile} variant="outlined" className="min-w-[8.6rem] justify-center text-xs" />
              )}
              <LogoutButton />
            </>
          ) : (
            <>
              <PrimaryButton href="/login" text={dict.nav.login} variant="outlined" className="min-w-[8.2rem] justify-center text-xs" />
              <PrimaryButton href="/register" text={dict.nav.register} className="min-w-[8.2rem] justify-center text-xs" />
            </>
          )}
        </div>

        <MobileMenu
          session={session}
          labels={{ ...dict.nav, quote: dict.nav.register }}
          langSwitcher={<LanguageSwitcher currentLang={lang} />}
          logoutButton={session ? <LogoutButton /> : undefined}
        />
      </div>
    </header>
  )
}

export default Header
