'use client'

import { useState } from 'react'
import Breadcrumb from '@/components/Breadcrumb'
import SearchBar from '@/components/SearchBar'
import { ChevronDown } from 'lucide-react'

const faqs = [
  {
    category: 'Order Delivery',
    items: [
      {
        question: 'What is the delivery time?',
        answer:
          'Order delivery takes 3-5 days, depending on the size and availability of the product. Orders are processed all day on a working day and are generally scheduled for delivery the following working day.'
      },
      {
        question: 'What are the delivery charges?',
        answer:
          'In Pakistan: A flat PKR 300 will be charged on all orders. For international orders, shipping charges depend on the delivery location and package weight. Please see our Shipping Policy for international shipping rates.'
      },
      {
        question: 'Can my order be split if some items are unavailable?',
        answer:
          'We generally ship all items in the same order. We notify customers of any exceptions and adjust payments accordingly.'
      },
      {
        question: 'How do I check my delivery status?',
        answer:
          'All items sold on dawrazcollection.com are delivered through our courier workers/riders. You may check the status of your order on our website using the [Track Order] feature with the Order ID provided at the time of order placement.'
      }
    ]
  },
  {
    category: 'Payment',
    items: [
      {
        question: 'What payment methods are available?',
        answer:
          'We offer the following payment options for your convenience: Cash on Delivery (COD), and Cards (Visa Debit/Credit, Master Debit/Credit).'
      },
      {
        question: 'Is the pricing the same as retail stores?',
        answer:
          'Please note that the pricing policy varies for each delivery destination and country. The prices listed on the website are final for online transactions. There may be differences in prices between dawrazcollection.com and Dawraz retail stores — the prices at the given location will be considered final.'
      },
      {
        question: 'Are prices negotiable?',
        answer:
          'All prices on the website — whether discounted or not — are final and non-negotiable.'
      }
    ]
  },
  {
    category: 'Cash on Delivery (COD)',
    items: [
      {
        question: 'What are the conditions for Cash on Delivery (COD)?',
        answer:
          'COD is available for transactions up to Rs. 25,000. To pay with COD: add items to your cart, click "Proceed to Checkout", fill in Billing Information and Shipping Method, then select "Cash on Delivery" in the Payment Information form. Click "Confirm Now" and note your Order Number. Your package will be delivered via courier and you will be asked for the required amount in cash at delivery, along with a receipt.'
      },
      {
        question: 'Are there any extra charges for COD?',
        answer:
          'There are no additional charges for Cash on Delivery orders except for standard courier charges.'
      },
      {
        question: 'Is COD available everywhere?',
        answer:
          'The COD service is available all over Pakistan. COD is not available for international orders.'
      },
      {
        question: 'If I order multiple items, will they be delivered together?',
        answer:
          'Typically, all items in one order are shipped in a single package and payment is made in full at the time of delivery. Customers will be notified in case of any exceptions, and payments will be adjusted accordingly.'
      },
      {
        question: 'How many delivery attempts will be made if I am unavailable?',
        answer:
          'Our delivery agents make two attempts to deliver a parcel. Please ensure your mobile number, shipping address, postal code, and country are clearly mentioned while placing an order. On the second failed attempt, the item will be returned to us.'
      }
    ]
  },
  {
    category: 'Order Placing',
    items: [
      {
        question: 'Can I cancel my order?',
        answer:
          'You can cancel your order within 24 hours of placing it. We typically ship orders by 1 PM on the next working day after the order is placed.'
      },
      {
        question: 'Can I add items to an existing order?',
        answer:
          'Unfortunately, it is not possible to combine orders or add items to an existing order once it has been processed.'
      },
      {
        question: 'Can I make changes to an existing order?',
        answer:
          'We do not accommodate changes to orders. We recommend cancelling the order within 24 hours of placement and placing a new order with the desired changes.'
      },
      {
        question: 'Can I pre-order an item?',
        answer:
          'You can only order items that show as "Available" on our website. Pre-orders are not currently supported.'
      }
    ]
  },
  {
    category: 'Products & Technical',
    items: [
      {
        question: 'Will the product look exactly like the pictures on the website?',
        answer:
          'Yes, the product will be identical to the pictures shown. However, there may be slight color variances depending on your screen resolution. We have made every effort to display colors as accurately as possible, but we cannot guarantee that your screen\'s display will perfectly reflect the actual product color.'
      },
      {
        question: 'Do you provide technical support for order issues?',
        answer:
          'We don\'t provide direct technical support, but please reach out to our customer service team at info@dawrazstore@gmail.com or call us at 0000-0000000 and we\'ll be happy to assist.'
      }
    ]
  }
]

export default function FAQPage() {
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  const toggleItem = (id: string) => {
    setExpandedItems(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }

  const filteredFaqs = faqs
    .map(category => ({
      ...category,
      items: category.items.filter(
        item =>
          item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.answer.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }))
    .filter(category => category.items.length > 0)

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
          <Breadcrumb items={[{ label: 'FAQ' }]} />
          <h1 className="text-4xl md:text-5xl font-bold text-dawraz-black mt-4 mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-lg text-gray-600">
            Find answers to common questions about our products and services
          </p>
        </div>
      </section>

      {/* Content */}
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
        <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search Bar */}
          <div className="mb-12">
            <SearchBar onSearch={setSearchQuery} placeholder="Search FAQs..." />
          </div>

          {/* FAQs */}
          {filteredFaqs.length > 0 ? (
            <div className="space-y-8">
              {filteredFaqs.map((category, categoryIndex) => (
                <div key={categoryIndex}>
                  <h2 className="text-2xl font-bold text-dawraz-black mb-4 pb-2 border-b-2 border-dawraz-gold">
                    {category.category}
                  </h2>

                  <div className="space-y-2">
                    {category.items.map((item, itemIndex) => {
                      const itemId = `${categoryIndex}-${itemIndex}`
                      const isExpanded = expandedItems.includes(itemId)

                      return (
                        <div
                          key={itemId}
                          className="border border-gray-200 rounded-lg overflow-hidden hover:border-dawraz-gold transition-colors bg-white"
                        >
                          <button
                            onClick={() => toggleItem(itemId)}
                            className="w-full px-6 py-4 flex items-center justify-between bg-white hover:bg-gray-50 transition-colors text-left"
                          >
                            <h3 className="font-semibold text-dawraz-charcoal">
                              {item.question}
                            </h3>
                            <ChevronDown
                              size={20}
                              className={`text-dawraz-gold flex-shrink-0 transition-transform ${
                                isExpanded ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          {isExpanded && (
                            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                              <p className="text-gray-600 leading-relaxed">
                                {item.answer}
                              </p>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-xl text-gray-500 mb-4">
                No FAQs found matching your search
              </p>
              <button
                onClick={() => setSearchQuery('')}
                className="text-dawraz-gold hover:text-dawraz-gold-dark font-semibold"
              >
                Clear search
              </button>
            </div>
          )}

          {/* Contact CTA */}
          <div className="mt-12 bg-white/90 border border-dawraz-gold/20 p-8 rounded-lg text-center shadow-md">
            <h3 className="text-2xl font-bold text-dawraz-black mb-2">
              Didn't find your answer?
            </h3>
            <p className="text-gray-600 mb-4">
              Our customer service team is here to help
            </p>
            <a
              href="/contact"
              className="inline-block bg-dawraz-gold hover:bg-dawraz-gold-dark text-white font-bold py-3 px-8 rounded-lg transition-colors"
            >
              Contact Us
            </a>
          </div>
        </div>
      </section>
    </>
  )
}