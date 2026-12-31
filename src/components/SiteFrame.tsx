import { useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import TruckLogo from './TruckLogo'
import { smsLink } from '../lib/format'
import LangSwitch from './LangSwitch'
import { mailLink, siteText, telLink, type SiteContent } from '../lib/site'
import { t } from '../lib/lang'
import SiteIcon from './SiteIcon'
import { JUNK_ON } from '../lib/prices'

// Header and footer shared by the public website pages (home, prices, junk removal)
export default function SiteFrame({ site, children }: { site: SiteContent; children: ReactNode }) {
  const licenses = [
    site.usdot && `USDOT ${site.usdot}`,
    site.md_license && `${t('MD license', 'Licencia de MD')} ${site.md_license}`,
    site.insurance && site.insurance,
  ].filter(Boolean)
  const [menu, setMenu] = useState(false)

  return (
    <div className="site" style={{ '--site-main': site.main_color, '--site-accent': site.accent_color } as CSSProperties}>
      <header className="site-bar">
        <div className="site-wrap site-bar-in">
          <Link to="/" className="site-name brand plain"><TruckLogo size={24} />DMV Trusted Movers</Link>
          <nav className="site-nav">
            <Link to="/#services" className="site-nav-wide">{t('Services', 'Servicios')}</Link>
            <Link to="/pricing" className="site-nav-mid">{t('Prices', 'Precios')}</Link>
            {JUNK_ON && <Link to="/junk-removal" className="site-nav-wide">{t('Junk removal', 'Retiro de basura')}</Link>}
            <Link to="/#faq" className="site-nav-wide">{t('FAQ', 'Preguntas')}</Link>
            <Link to="/#contact" className="site-nav-wide">{t('Contact', 'Contacto')}</Link>
            <Link to="/join" className="site-nav-wide">{t('Jobs', 'Empleo')}</Link>
            <Link to="/login" className="site-nav-wide">{t('Sign in', 'Entrar')}</Link>
            <LangSwitch />
            <Link to="/book" className="site-nav-book">{t('Book now', 'Reservar ahora')}</Link>
            <button type="button" className="site-menu-btn" aria-expanded={menu} onClick={() => setMenu(!menu)}>
              <SiteIcon name={menu ? 'close' : 'menu'} size={18} /><span>{t('Menu', 'Menú')}</span>
            </button>
          </nav>
        </div>
        {menu && (
          <div className="site-menu" onClick={() => setMenu(false)}>
            <div className="site-wrap">
              <Link to="/book" className="site-btn gold">{t('Book now', 'Reservar ahora')}</Link>
              <Link to="/pricing">{t('Prices', 'Precios')}</Link>
              {JUNK_ON && <Link to="/junk-removal">{t('Junk removal', 'Retiro de basura')}</Link>}
              <Link to="/#services">{t('Services', 'Servicios')}</Link>
              <Link to="/#faq">{t('Questions', 'Preguntas')}</Link>
              <Link to="/#contact">{t('Contact', 'Contacto')}</Link>
              <Link to="/join">{t('Work with us', 'Trabaje con nosotros')}</Link>
              <Link to="/login">{t('Sign in', 'Entrar')}</Link>
              {site.phone && <a href={telLink(site.phone)}><SiteIcon name="phone" size={16} /> {site.phone}</a>}
            </div>
          </div>
        )}
      </header>

      {children}

      <footer className="site-foot">
        <div className="site-wrap">
          <div className="site-foot-cols">
            <div>
              <p className="site-foot-name"><TruckLogo size={22} />DMV Trusted Movers</p>
              <p>{t('Local movers for homes and offices in', 'Mudanzas locales de casas y oficinas en')} {siteText(site.area)}.</p>
              {site.phone && <p><a href={telLink(site.phone)}>{site.phone}</a> · <a href={smsLink(site.phone, t('Hi, I have a question about a move.', 'Hola, tengo una pregunta sobre una mudanza.'))}>{t('Text', 'Mensaje')}</a></p>}
              {site.email && <p><a href={`mailto:${site.email}`}>{site.email}</a></p>}
            </div>
            <div>
              <h3>{t('Services', 'Servicios')}</h3>
              {site.services.filter((s) => JUNK_ON || !/junk/i.test(s.title)).map((s) => <p key={s.title}><Link to={/junk/i.test(s.title) ? '/junk-removal' : '/#services'}>{siteText(s.title)}</Link></p>)}
            </div>
            <div>
              <h3>{t('Where we work', 'Dónde trabajamos')}</h3>
              <p>Washington DC</p>
              <p>Maryland</p>
              <p>{t('Northern Virginia', 'Norte de Virginia')}</p>
            </div>
            <div>
              <h3>{t('Company', 'Compañía')}</h3>
              <p><Link to="/book">{t('Book now', 'Reservar ahora')}</Link></p>
              <p><Link to="/pricing">{t('Prices', 'Precios')}</Link></p>
              <p><Link to="/#faq">{t('Questions', 'Preguntas')}</Link></p>
              <p><Link to="/join">{t('Work with us', 'Trabaje con nosotros')}</Link></p>
              <p><Link to="/login">{t('Crew and customer sign in', 'Entrar (equipo y clientes)')}</Link></p>
            </div>
          </div>
          {licenses.length > 0 && <p className="site-foot-lic">{licenses.join(' · ')}</p>}
          <div className="site-foot-bottom">
            <span>© {new Date().getFullYear()} DMV Trusted Movers</span>
            <nav>
              <Link to="/policies#terms">{t('Terms', 'Términos')}</Link>
              <Link to="/policies#cancellation">{t('Cancellation', 'Cancelación')}</Link>
              <Link to="/policies#privacy">{t('Privacy', 'Privacidad')}</Link>
            </nav>
          </div>
        </div>
      </footer>

      {/* Always in reach on phones, where most ad clicks land */}
      <div className="site-sticky">
        {site.phone && <a href={telLink(site.phone)} className="site-btn ghost">{t('Call', 'Llamar')}</a>}
        {site.phone && <a href={smsLink(site.phone, t('Hi, I have a question about a move.', 'Hola, tengo una pregunta sobre una mudanza.'))} className="site-btn ghost">{t('Text', 'SMS')}</a>}
        {site.email && <a href={mailLink(site.email, t('Question about a move', 'Pregunta sobre una mudanza'))} className="site-btn ghost">{t('Email', 'Correo')}</a>}
        <Link to="/book" className="site-btn gold">{t('Book now', 'Reservar ahora')}</Link>
      </div>
    </div>
  )
}
