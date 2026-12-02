'use client'

import { useState } from 'react'
import Breadcrumb from '@/components/Breadcrumb'
import { Mail, Phone, MapPin, Clock } from 'lucide-react'

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  })
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Form submitted:', formData)
    setSubmitted(true)
    setTimeout(() => {
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' })
      setSubmitted(false)
    }, 3000)
  }

  return (
    <>
      {/* Header */}
      <section
        className="py-12 relative"
        style={{
          backgroundImage: "url('/background.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div className="absolute inset-0 bg-white/85" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'Contact' }]} />
          <h1 className="text-4xl md:text-5xl font-bold text-dawraz-black mt-4 mb-4">
            Get in Touch
          </h1>
          <p className="text-lg text-gray-600">
            We'd love to hear from you. Let's discuss your needs and how we can help.
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section
        className="py-12 md:py-16 relative"
        style={{
          backgroundImage: "url('/background.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div className="absolute inset-0 bg-white/85" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12">

{/* Contact Info */}
<div>
  <h2 className="text-2xl font-bold text-dawraz-black mb-8">Contact Information</h2>

  <div className="space-y-6">

    {/* Email */}
    <div className="flex gap-4">
      <div className="flex-shrink-0">
        <div className="w-12 h-12 rounded-full bg-dawraz-gold/20 flex items-center justify-center">
          <Mail className="text-dawraz-gold" size={24} />
        </div>
      </div>
      <div>
        <h3 className="text-lg font-bold text-dawraz-charcoal mb-1">Email</h3>
        <p className="text-gray-600">
          <a href="mailto:dawrazcollection@gmail.com" className="hover:text-dawraz-gold transition-colors">
           dawrazcollection@gmail.com
          </a>
        </p>
        <p className="text-gray-600 text-sm">Response time: Within 24 hours</p>
      </div>
    </div>

    {/* Phone */}
    <div className="flex gap-4">
      <div className="flex-shrink-0">
        <div className="w-12 h-12 rounded-full bg-dawraz-gold/20 flex items-center justify-center">
          <Phone className="text-dawraz-gold" size={24} />
        </div>
      </div>
      <div>
        <h3 className="text-lg font-bold text-dawraz-charcoal mb-1">Phone / WhatsApp</h3>
        <p className="text-gray-600">
          <a href="tel:+923223971174" className="hover:text-dawraz-gold transition-colors block">
           0322 3971174 (About Online)
          </a>
          <a href="tel:+923002307178" className="hover:text-dawraz-gold transition-colors block">
            0300 2307178 (About Store)
          </a>
        </p>
        <p className="text-gray-600 text-sm">Mon–Sat: 11:45 AM – 10:00 PM</p>
      </div>
    </div>

    {/* Address */}
    <div className="flex gap-4">
      <div className="flex-shrink-0">
        <div className="w-12 h-12 rounded-full bg-dawraz-gold/20 flex items-center justify-center">
          <MapPin className="text-dawraz-gold" size={24} />
        </div>
      </div>
      <div>
        <h3 className="text-lg font-bold text-dawraz-charcoal mb-1">Address</h3>
        <p className="text-gray-600">
          Shop: 603/604, Block 3,<br />
          Karimabad Market, Karachi
        </p>
      </div>
    </div>

    {/* Business Hours */}
    <div className="flex gap-4">
      <div className="flex-shrink-0">
        <div className="w-12 h-12 rounded-full bg-dawraz-gold/20 flex items-center justify-center">
          <Clock className="text-dawraz-gold" size={24} />
        </div>
      </div>
      <div>
        <h3 className="text-lg font-bold text-dawraz-charcoal mb-1">Business Hours</h3>
        <p className="text-gray-600 text-sm">
          Monday – Saturday: 11:45 AM – 10:00 PM<br />
          Sunday: 11:45 PM – 4:00 PM
        </p>
      </div>
    </div>

  </div>
</div>

            {/* Contact Form */}
            <div className="bg-white/90 p-8 rounded-xl shadow-md">
              <h2 className="text-2xl font-bold text-dawraz-black mb-8">Send us a Message</h2>

              {submitted && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-700 font-semibold">
                    Thank you! Your message has been sent successfully.
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-dawraz-charcoal mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-dawraz-gold focus:ring-2 focus:ring-dawraz-gold/20 transition-colors"
                    placeholder="Your name"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-dawraz-charcoal mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-dawraz-gold focus:ring-2 focus:ring-dawraz-gold/20 transition-colors"
                      placeholder="your@email.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-dawraz-charcoal mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-dawraz-gold focus:ring-2 focus:ring-dawraz-gold/20 transition-colors"
                      placeholder="Your phone number"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-dawraz-charcoal mb-2">
                    Subject *
                  </label>
                  <select
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-dawraz-gold focus:ring-2 focus:ring-dawraz-gold/20 transition-colors"
                  >
                    <option value="">Select a subject</option>
                    <option value="inquiry">Product Inquiry</option>
                    <option value="support">Customer Support</option>
                    <option value="feedback">Feedback</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-dawraz-charcoal mb-2">
                    Message *
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={5}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-dawraz-gold focus:ring-2 focus:ring-dawraz-gold/20 transition-colors resize-none"
                    placeholder="Your message here..."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-dawraz-gold hover:bg-dawraz-gold-dark text-white font-bold py-3 px-6 rounded-lg transition-colors"
                >
                  Send Message
                </button>
              </form>
            </div>

          </div>
        </div>
      </section>
    </>
  )
}