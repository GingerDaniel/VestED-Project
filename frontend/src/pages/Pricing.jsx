import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check, X, Star, HelpCircle } from "lucide-react";

const Pricing = () => {
  const [isAnnual, setIsAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const plans = [
    {
      name: "Free",
      description: "Perfect for individual students",
      price: { monthly: 0, annual: 0 },
      features: [
        "Create up to 2 campaigns",
        "Basic campaign customization",
        "Standard support",
        "Blockchain transaction fees apply",
        "Campaign duration: 30 days max"
      ],
      limitations: [
        "No priority support",
        "Limited customization options",
        "Basic analytics"
      ],
      popular: false,
      buttonText: "Get Started",
      color: "gray"
    },
    {
      name: "Basic",
      description: "Great for active fundraisers",
      price: { monthly: 29, annual: 290 }, // $10 discount annually
      features: [
        "Create unlimited campaigns",
        "Advanced campaign customization",
        "Priority email support",
        "Detailed analytics dashboard",
        "Campaign duration: 90 days max",
        "Social media integration",
        "Custom campaign URLs"
      ],
      limitations: [
        "No phone support",
        "Standard feature updates"
      ],
      popular: true,
      buttonText: "Start Free Trial",
      color: "green"
    },
    {
      name: "Custom",
      description: "For schools and institutions",
      price: { monthly: "Contact", annual: "Contact" },
      features: [
        "Everything in Basic",
        "White-label solution",
        "Dedicated account manager",
        "24/7 phone & email support",
        "Custom integrations",
        "Advanced reporting",
        "Bulk campaign management",
        "Custom contract terms"
      ],
      limitations: [],
      popular: false,
      buttonText: "Contact Sales",
      color: "purple"
    }
  ];

  const faqs = [
    {
      question: "How do blockchain transaction fees work?",
      answer: "All plans require users to pay blockchain transaction fees (gas fees) when creating campaigns or making donations. These fees go directly to the Ethereum network, not to VestED. Fees typically range from $5-50 depending on network congestion."
    },
    {
      question: "What happens if I don't reach my funding goal?",
      answer: "This depends on your campaign settings. You can choose 'All or Nothing' (donors get refunded if goal isn't met) or 'Keep What You Raise' (you keep all donations regardless of goal). Both options are available on all plans."
    },
    {
      question: "Can I upgrade or downgrade my plan anytime?",
      answer: "Yes! You can upgrade or downgrade your plan at any time. When upgrading, you'll be charged the prorated amount immediately. When downgrading, the change takes effect at your next billing cycle."
    },
    {
      question: "Is there a free trial for paid plans?",
      answer: "Yes, we offer a 14-day free trial for the Basic plan. No credit card required. You can cancel anytime during the trial period without being charged."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept all major credit cards (Visa, MasterCard, American Express), PayPal, and cryptocurrency payments (ETH, BTC, USDC). All payments are processed securely."
    },
    {
      question: "Do you offer discounts for educational institutions?",
      answer: "Yes! We offer special pricing for verified educational institutions, non-profits, and student organizations. Contact our sales team to learn about available discounts."
    }
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 py-12">
      {/* Header */}
      <section className="px-6 mb-16">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl font-extrabold text-gray-900 dark:text-white mb-6"
          >
            Simple, Transparent Pricing
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl text-gray-600 dark:text-gray-300 mb-8"
          >
            Choose the plan that works best for your fundraising goals.
            All plans include access to our secure blockchain platform.
          </motion.p>
          
          {/* Annual/Monthly Toggle */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <span className={`text-sm font-medium ${!isAnnual ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
              Monthly
            </span>
            <button
              onClick={() => setIsAnnual(!isAnnual)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isAnnual ? 'bg-green-600' : 'bg-gray-200 dark:bg-gray-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isAnnual ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className={`text-sm font-medium ${isAnnual ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
              Annual
              <span className="ml-1 text-xs text-green-600 font-semibold">Save 17%</span>
            </span>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="px-6 mb-20">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className={`relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 ${
                plan.popular ? 'ring-2 ring-green-500 scale-105' : ''
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="flex items-center gap-1 bg-green-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                    <Star size={12} fill="currentColor" />
                    Most Popular
                  </div>
                </div>
              )}
              
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {plan.name}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6">
                  {plan.description}
                </p>
                
                <div className="mb-6">
                  {typeof plan.price.monthly === 'number' ? (
                    <div>
                      <span className="text-4xl font-bold text-gray-900 dark:text-white">
                        ${isAnnual ? Math.floor(plan.price.annual / 12) : plan.price.monthly}
                      </span>
                      <span className="text-gray-600 dark:text-gray-300 ml-1">
                        /month
                      </span>
                      {isAnnual && plan.price.annual > 0 && (
                        <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          Billed annually (${plan.price.annual})
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-4xl font-bold text-gray-900 dark:text-white">
                      {plan.price.monthly}
                    </span>
                  )}
                </div>
                
                <button
                  className={`w-full px-6 py-3 rounded-xl font-semibold transition-colors ${
                    plan.color === 'green'
                      ? 'bg-green-600 text-white hover:bg-green-700'
                      : plan.color === 'purple'
                      ? 'bg-purple-600 text-white hover:bg-purple-700'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600'
                  }`}
                >
                  {plan.buttonText}
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Features included:</h4>
                  <ul className="space-y-2">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <Check className="text-green-600 flex-shrink-0 mt-0.5" size={16} />
                        <span className="text-sm text-gray-600 dark:text-gray-300">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                {plan.limitations.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Not included:</h4>
                    <ul className="space-y-2">
                      {plan.limitations.map((limitation, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <X className="text-gray-400 flex-shrink-0 mt-0.5" size={16} />
                          <span className="text-sm text-gray-500 dark:text-gray-400">{limitation}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="px-6">
        <div className="max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-12"
          >
            Frequently Asked Questions
          </motion.h2>
          
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <span className="font-semibold text-gray-900 dark:text-white pr-4">
                    {faq.question}
                  </span>
                  <HelpCircle 
                    className={`text-gray-500 dark:text-gray-400 flex-shrink-0 transform transition-transform ${
                      openFaq === index ? 'rotate-180' : ''
                    }`} 
                    size={20} 
                  />
                </button>
                
                {openFaq === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="px-6 pb-4"
                  >
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                      {faq.answer}
                    </p>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
              Still Have Questions?
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
              Our team is here to help you choose the right plan for your needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="px-8 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-semibold">
                Contact Support
              </button>
              <button className="px-8 py-3 border border-green-600 text-green-600 rounded-xl hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors font-semibold">
                Schedule Demo
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Pricing;
