import Link from 'next/link'
import { Instagram, Facebook, Youtube, Mail, Phone, MapPin } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="inline-block mb-4 transition-transform duration-300 hover:scale-105">
              <img src="/logo.png" alt="Dawra'z Collection" 
                className="h-14 w-auto object-contain brightness-0 invert" />
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              Premium fashion and lifestyle collection. Style That's Deeply Rooted.
            </p>
            {/* Social icons */}
            <div className="flex items-center gap-3">
              {[
                { icon: <Facebook size={16} />, href: 'https://www.facebook.com/people/Dawraz-collection/100071583084547/?utm_source=ig&utm_medium=social&utm_content=link_in_bio' },
                { icon: <Instagram size={16} />, href: 'https://www.instagram.com/dawrazcollection/' },
                { icon: <Youtube size={16} />, href: 'https://youtube.com/@dawrazcollection?si=8gdwG5caPqBhqlHV' },
                { icon: <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.16 8.16 0 004.77 1.52V6.76a4.85 4.85 0 01-1-.07z"/></svg>, href: 'https://www.tiktok.com/@dawrazcollection?_r=1&_t=ZS-95QpJyxeqbV' },
                
              ].map((s, i) => (
                <a key={i} href={s.href}
                  className="w-8 h-8 bg-gray-800 hover:bg-dawraz-gold rounded-full flex items-center justify-center
                             transition-all duration-300 hover:scale-110 hover:-translate-y-0.5 active:scale-95">
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-sm uppercase tracking-widest mb-4 text-white">Quick Links</h3>
            <ul className="space-y-2">
              {[
                { name: 'Home',        href: '/' },
                { name: 'Categories',  href: '/categories' },
                { name: 'Track Order', href: '/track-order' },
                { name: 'About',       href: '/about' },
                { name: 'Contact',     href: '/contact' },
                { name: 'FAQ',         href: '/faq' },
              ].map((link, i) => (
                <li key={i}>
                  <Link href={link.href}
                    className="text-gray-400 hover:text-white text-sm transition-all duration-200
                               hover:translate-x-1 inline-block">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className=" font-bold text-sm uppercase tracking-widest mb-4 text-white">Customer Service</h3>
            <ul className="space-y-2">
              {[
{ name: 'Shipping Info', href: '/shipping-info' },
{ name: 'Exchange Policy', href: '/exchange-policy' },
{ name: 'Privacy Policy', href: '/privacy-policy' },
{ name: 'Terms & Conditions', href: '/terms-conditions' },
              ].map((link, i) => (
                <li key={i}>
                  <Link href={link.href}
                    className="text-gray-400 hover:text-white text-sm transition-all duration-200
                               hover:translate-x-1 inline-block">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-sm uppercase tracking-widest mb-4 text-white">Get in Touch</h3>
            <ul className="space-y-3">
  {[
    { icon: <Mail size={14} />,   text: 'dawrazstore@gmail.com',          href: 'mailto:dawrazstore@gmail.com' },
    { icon: <Phone size={14} />,  text: '0322 3971174',             href: 'tel:+923223971174' },
    { icon: <MapPin size={14} />, text: 'Karachi, Sindh, Pakistan', href: null },
  ].map((item, i) => (
    <li key={i} className="flex items-start gap-2 text-gray-400 text-sm group">
      <span className="text-white mt-0.5 group-hover:scale-110 transition-transform duration-200 flex-shrink-0">
        {item.icon}
      </span>
      {item.href ? (
        <a href={item.href} className="hover:text-white transition-colors duration-200">
          {item.text}
        </a>
      ) : (
        item.text
      )}
    </li>
  ))}
</ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-white-500 text-xs">
            © {new Date().getFullYear()} Dawra'z Collection. created by <a href="https://softtechnix.com" target="_blank" rel="noopener noreferrer" className="text-white hover:underline">SoftTechnix</a>
          </p>
        </div>
      </div>
    </footer>
  )
}