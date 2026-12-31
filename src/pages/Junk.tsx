import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import SiteFrame from '../components/SiteFrame'
import SiteIcon, { type IconName } from '../components/SiteIcon'
import { smsLink } from '../lib/format'
import { mailLink, telLink, usePageTitle, useSite } from '../lib/site'
import { usePageView, useScrollDepth } from '../lib/track'
import { JUNK_ADDONS, JUNK_FROM, JUNK_LOADS, JUNK_WEEKEND_FEE, depositFor } from '../lib/prices'
import { sizeName, t, useLang } from '../lib/lang'
import { es, junkAbout } from './Book'

const dollars = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })

const steps = () => [
  { icon: 'file' as IconName, title: t('Tell us what goes', 'Díganos qué se va'), text: t('Pick about how much junk you have and add photos if you like. Your price shows right away.', 'Escoja más o menos cuánta basura tiene y agregue fotos si quiere. Su precio aparece al instante.') },
  { icon: 'calendar' as IconName, title: t('Pick a day', 'Escoja un día'), text: t('Book as soon as tomorrow, with a 25% deposit. Free cancellation up to 72 hours before.', 'Reserve desde mañana, con un depósito del 25%. Cancelación gratis hasta 72 horas antes.') },
  { icon: 'users' as IconName, title: t('We load it', 'Nosotros cargamos'), text: t('Two of our crew carry it out from anywhere: basement, attic, garage or curb.', 'Dos de nuestro equipo lo sacan de donde esté: sótano, ático, garaje o la calle.') },
  { icon: 'truck' as IconName, title: t('Gone for good', 'Se va para siempre'), text: t('We haul it away and pay the dump fees. Good furniture gets donated when we can.', 'Lo llevamos y pagamos el basurero. Los muebles en buen estado se donan cuando se puede.') },
]

const takes = () => [
  t('Couches, chairs, tables, beds and dressers', 'Sofás, sillas, mesas, camas y cómodas'),
  t('Mattresses and box springs', 'Colchones y bases de cama'),
  t('Fridges, washers, dryers, stoves and ACs', 'Refrigeradores, lavadoras, secadoras, estufas y aires acondicionados'),
  t('TVs, computers and electronics', 'Televisores, computadoras y aparatos electrónicos'),
  t('Office desks, chairs and file cabinets', 'Escritorios, sillas y archiveros de oficina'),
  t('Garage, basement and attic cleanouts', 'Limpieza de garajes, sótanos y áticos'),
  t('Boxes, bags and clutter', 'Cajas, bolsas y cosas acumuladas'),
  t('Bagged yard waste', 'Basura de jardín en bolsas'),
]

const refuses = () => [
  t('Wet paint, paint thinner, oil, gasoline and chemicals', 'Pintura húmeda, diluyente, aceite, gasolina y químicos'),
  t('Propane tanks and gas cylinders', 'Tanques de propano y cilindros de gas'),
  t('Car batteries', 'Baterías de carro'),
  t('Tires', 'Llantas'),
  t('Asbestos, medical waste and needles', 'Asbesto, desechos médicos y agujas'),
  t('Fluorescent bulbs and tubes', 'Focos y tubos fluorescentes'),
  t('Ammunition and fireworks', 'Municiones y fuegos artificiales'),
  t('Food waste', 'Restos de comida'),
]

// The junk removal page, open to anyone at /junk-removal
export default function Junk() {
  const { site } = useSite()
  useLang()
  usePageTitle(t('Junk removal in DC, Maryland and Virginia | DMV Trusted Movers', 'Retiro de basura en DC, Maryland y Virginia | DMV Trusted Movers'))
  usePageView()
  useScrollDepth()
  useEffect(() => { window.scrollTo(0, 0) }, [])

  return (
    <SiteFrame site={site}>
      <section className="site-hero short">
        <div className="site-wrap">
          <h1>{t('Junk removal', 'Retiro de basura')}</h1>
          <p>{t(`We load it, haul it away and pay the dump fees. Flat prices from ${dollars(JUNK_FROM)}, shown before you book.`, `Nosotros lo cargamos, lo llevamos y pagamos el basurero. Precios fijos desde ${dollars(JUNK_FROM)}, que ve antes de reservar.`)}</p>
          <div className="site-cta">
            <Link to="/book?type=junk_haul" className="site-btn gold">{t('Book a pickup', 'Reservar una recogida')} <SiteIcon name="arrow" size={18} /></Link>
            {site.phone && <a href={smsLink(site.phone, t('Hi, I have junk to get rid of. Can you send me a price?', 'Hola, tengo cosas para botar. ¿Me puede dar un precio?'))} className="site-btn ghost">{t('Text us a photo', 'Mándenos una foto')}</a>}
          </div>
        </div>
      </section>

      <section className="site-sec" id="junk-prices">
        <div className="site-wrap">
          <div className="site-sec-head">
            <h2>{t('Priced by how much space it takes', 'El precio depende de cuánto espacio ocupa')}</h2>
            <p>{t('Every price includes 2 people, loading, hauling and dump fees. We check the size with you before loading.', 'Cada precio incluye 2 personas, la carga, el transporte y el basurero. Revisamos el tamaño con usted antes de cargar.')}</p>
          </div>
          <div className="site-sizes junk-sizes">
            {JUNK_LOADS.map((l) => (
              <div className="site-size" key={l.size}>
                <div className="site-size-top">
                  <span className="site-size-icon"><SiteIcon name="trash" size={30} /></span>
                  <span className="site-size-tag">{t('Junk', 'Basura')}</span>
                </div>
                <span className="site-kicker">{t('Flat price', 'Precio fijo')}</span>
                <h3>{sizeName(l.label)}</h3>
                <strong>{dollars(l.price)}</strong>
                <ul>
                  <li><SiteIcon name="box" size={16} />{junkAbout(l.about)}</li>
                  <li><SiteIcon name="users" size={16} />{t('2 people, loading included', '2 personas, carga incluida')}</li>
                  <li><SiteIcon name="tag" size={16} />{t(`${dollars(depositFor(l.price))} to book`, `${dollars(depositFor(l.price))} para reservar`)}</li>
                </ul>
                <Link to={`/book?type=junk_haul&size=${encodeURIComponent(l.size)}`} className="site-btn dark">{t('Book', 'Reservar')} <SiteIcon name="chevron" size={16} /></Link>
              </div>
            ))}
          </div>
          <div className="site-sec-head">
            <h3>{t('A few things cost extra to get rid of', 'Algunas cosas cuestan más para desechar')}</h3>
          </div>
          <ul className="junk-addons">
            {JUNK_ADDONS.map((a) => <li key={a.name}><span>{es(a.name)}</span><strong>+{dollars(a.price)} {t('each', 'c/u')}</strong></li>)}
            <li><span>{t('Saturday or Sunday pickup', 'Recogida en sábado o domingo')}</span><strong>+{dollars(JUNK_WEEKEND_FEE)}</strong></li>
          </ul>
          <p className="site-center muted">{t('No extra charge for stairs. Dirt, concrete or bricks? Text us photos and we\'ll price it.', 'Sin cargo extra por escaleras. ¿Tierra, concreto o ladrillos? Mándenos fotos y le damos el precio.')}</p>
        </div>
      </section>

      <section className="site-sec alt">
        <div className="site-wrap">
          <div className="site-sec-head"><h2>{t('How it works', 'Cómo funciona')}</h2></div>
          <ol className="site-steps">
            {steps().map((s, i) => (
              <li key={s.title}>
                <div className="site-step-icon"><SiteIcon name={s.icon} size={26} /><b>{i + 1}</b></div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="site-sec">
        <div className="site-wrap junk-lists">
          <div className="site-card">
            <h3>{t('What we take', 'Lo que llevamos')}</h3>
            <ul>{takes().map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div className="site-card">
            <h3>{t("What we can't take", 'Lo que no podemos llevar')}</h3>
            <ul>{refuses().map((x) => <li key={x}>{x}</li>)}</ul>
            <p className="muted">{t('Dried latex paint cans and empty containers are fine.', 'Las latas de pintura de látex seca y los envases vacíos sí se pueden.')}</p>
          </div>
        </div>
      </section>

      <section className="site-band">
        <div className="site-wrap">
          <h2>{t('Ready to clear it out?', '¿Listo para despejar?')}</h2>
          <p>{t('See your price in about 2 minutes. Moving too? We do that as well.', 'Vea su precio en unos 2 minutos. ¿También se muda? También hacemos mudanzas.')}</p>
          <div className="site-cta">
            <Link to="/book?type=junk_haul" className="site-btn gold">{t('Book a pickup', 'Reservar una recogida')} <SiteIcon name="arrow" size={18} /></Link>
            {site.phone && <a href={telLink(site.phone)} className="site-btn ghost">{t('Call', 'Llamar al')} {site.phone}</a>}
            {site.email && <a href={mailLink(site.email, t('Question about junk removal', 'Pregunta sobre retiro de basura'))} className="site-btn ghost">{t('Email us', 'Correo')}</a>}
            <Link to="/" className="site-btn ghost">{t('See moving prices', 'Ver precios de mudanza')}</Link>
          </div>
        </div>
      </section>
    </SiteFrame>
  )
}
