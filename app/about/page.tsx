import Breadcrumb from '@/components/Breadcrumb'
import { Users, Target, Heart } from 'lucide-react'

export const metadata = {
  title: "About Us | Dawra'z Collection",
  description: "Learn about Dawra'z Collection and our luxury fashion heritage",
}

export default function AboutPage() {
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
          <Breadcrumb items={[{ label: 'About' }]} />
          <h1 className="text-4xl md:text-5xl font-bold text-dawraz-black mt-4 mb-4">
            About Dawra'z Collection
          </h1>
        </div>
      </section>

      {/* Brand Story */}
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
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-3xl font-bold text-dawraz-black mb-4">Our Story</h2>
              <p className="text-gray-600 text-lg leading-relaxed mb-4">
                Founded with a vision to bring luxury and elegance to fashion enthusiasts worldwide,
                Dawra'z Collection represents the pinnacle of craftsmanship and sophistication.
              </p>
              <p className="text-gray-600 text-lg leading-relaxed mb-4">
                Each piece in our collection is meticulously selected and curated to ensure that our
                customers receive nothing but the finest quality. We believe that luxury is not just
                about price, but about the experience, quality, and uniqueness of every item.
              </p>
              <p className="text-gray-600 text-lg leading-relaxed">
                Our commitment to excellence has made us a trusted name in the luxury fashion
                industry. We continue to evolve, innovate, and bring the best of world fashion to
                your doorstep.
              </p>
            </div>

            <div className="h-96 rounded-lg overflow-hidden shadow-lg">
              <img
                src="/about.jpeg"
                alt="About Dawra'z Collection"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission and Values */}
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
          <h2 className="text-3xl md:text-4xl font-bold text-dawraz-black text-center mb-12">
            Our Mission & Values
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Target,
                title: 'Our Mission',
                description:
                  'To deliver exceptional luxury fashion experiences that inspire confidence, elegance, and individuality in every customer.',
              },
              {
                icon: Heart,
                title: 'Quality First',
                description:
                  'We are committed to providing only the highest quality products crafted with attention to detail and using premium materials.',
              },
              {
                icon: Users,
                title: 'Customer Focus',
                description:
                  'Your satisfaction is our priority. We provide exceptional customer service and support at every step of your journey.',
              },
            ].map((item, i) => {
              const Icon = item.icon
              return (
                <div key={i} className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                  <div className="w-16 h-16 bg-gradient-to-br from-dawraz-gold to-dawraz-gold-dark rounded-lg flex items-center justify-center mb-4">
                    <Icon size={32} className="text--white" />
                  </div>
                  <h3 className="text-xl font-bold text-dawraz-charcoal mb-3">{item.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{item.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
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
          <h2 className="text-3xl md:text-4xl font-bold text-dawraz-black mb-12 text-center">
            Why Choose Dawra'z Collection
          </h2>

          <div className="grid md:grid-cols-2 gap-8">
            {[
              { title: 'Curated Selection', description: 'Every product is hand-selected by our team of experts to ensure quality and style.' },
              { title: 'Premium Materials', description: 'We source only the finest materials from trusted suppliers around the world.' },
              { title: 'Exclusive Designs', description: "Access unique and limited edition designs you won't find anywhere else." },
              { title: 'Expert Craftsmanship', description: 'Traditional techniques combined with modern innovation for timeless elegance.' },
              { title: 'Personalized Service', description: 'Our dedicated team is ready to assist you with personalized recommendations.' },
              { title: 'Secure Shopping', description: 'Shop with confidence with our secure payment and authentic product guarantee.' },
            ].map((item, i) => (
              <div key={i} className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-dawraz-gold/20 flex items-center justify-center">
                    <span className="text-dawraz-gold font-bold">✓</span>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-dawraz-charcoal mb-2">{item.title}</h3>
                  <p className="text-gray-600">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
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
          <h2 className="text-3xl md:text-4xl font-bold text-dawraz-black mb-12 text-center">
            What Our Customers Say
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: 'Fatima Khan', text: "The quality and elegance of products from Dawra'z Collection is unmatched. Highly recommended!" },
              { name: 'Ahmed Hassan', text: 'Exceptional customer service and premium products. This is my go-to place for luxury fashion.' },
              { name: 'Sara Ali', text: "Every purchase from Dawra'z Collection has exceeded my expectations. Simply amazing!" },
            ].map((testimonial, i) => (
              <div key={i} className="bg-white p-6 rounded-lg shadow-md">
                <p className="text-gray-600 mb-4 italic">"{testimonial.text}"</p>
                <p className="font-bold text-dawraz-charcoal">— {testimonial.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
