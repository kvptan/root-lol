'use client';

import { motion } from 'framer-motion';

interface PremiumProps {
  user: any;
}

export default function Premium({ user }: PremiumProps) {
  const plans = [
    {
      name: 'Free',
      price: '$0',
      period: 'forever',
      features: [
        'Custom Profile',
        'Discord Integration',
        'Basic Themes',
        'Up to 5 Commands',
        'Up to 5 Social Links',
      ],
      current: !user.isPremium,
      color: 'gray',
    },
    {
      name: 'Premium',
      price: '$5',
      period: 'per month',
      features: [
        'Everything in Free',
        '✅ Verified Badge',
        '🎨 Premium Themes',
        '🌐 Custom Domain',
        '📊 Analytics Dashboard',
        '🚫 Ad-Free Experience',
        'Unlimited Commands',
        'Unlimited Social Links',
        '⚡ Priority Support',
      ],
      current: user.isPremium && user.premiumTier === 'premium',
      color: 'yellow',
      popular: true,
    },
    {
      name: 'Pro',
      price: '$15',
      period: 'per month',
      features: [
        'Everything in Premium',
        '🎨 Custom CSS/JS',
        '🔌 API Access',
        '🏷️ White-Label Option',
        '📧 Email Support',
        '🚀 Early Access to Features',
        '💎 Pro Badge',
      ],
      current: user.isPremium && user.premiumTier === 'pro',
      color: 'purple',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      {/* Current Status */}
      {user.isPremium && (
        <div className="p-6 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg border border-yellow-500/30">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-4xl">⭐</span>
            <div>
              <h3 className="text-xl font-bold text-white">
                You're a {user.premiumTier === 'pro' ? 'Pro' : 'Premium'} Member!
              </h3>
              <p className="text-gray-300">
                Thank you for supporting root.lol
              </p>
            </div>
          </div>
          {user.premiumUntil && (
            <p className="text-sm text-gray-400">
              Valid until: {new Date(user.premiumUntil).toLocaleDateString()}
            </p>
          )}
        </div>
      )}

      {/* Pricing Cards */}
      <div className="grid grid-cols-3 gap-6">
        {plans.map((plan) => (
          <motion.div
            key={plan.name}
            whileHover={{ scale: 1.02 }}
            className={`relative p-6 rounded-lg border-2 ${
              plan.current
                ? 'border-green-500 bg-green-500/10'
                : 'border-gray-700 bg-gray-800'
            }`}
          >
            {/* Popular Badge */}
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-yellow-500 text-black text-xs font-bold rounded-full">
                MOST POPULAR
              </div>
            )}

            {/* Current Badge */}
            {plan.current && (
              <div className="absolute -top-3 right-4 px-4 py-1 bg-green-500 text-black text-xs font-bold rounded-full">
                CURRENT PLAN
              </div>
            )}

            {/* Plan Name */}
            <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>

            {/* Price */}
            <div className="mb-6">
              <span className="text-4xl font-bold text-white">{plan.price}</span>
              <span className="text-gray-400 text-sm ml-2">{plan.period}</span>
            </div>

            {/* Features */}
            <ul className="space-y-3 mb-6">
              {plan.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2 text-sm">
                  <span className="text-green-500 mt-0.5">✓</span>
                  <span className="text-gray-300">{feature}</span>
                </li>
              ))}
            </ul>

            {/* CTA Button */}
            <button
              disabled={plan.current}
              className={`w-full py-3 rounded-lg font-semibold transition-colors ${
                plan.current
                  ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                  : plan.color === 'yellow'
                  ? 'bg-yellow-500 text-black hover:bg-yellow-400'
                  : plan.color === 'purple'
                  ? 'bg-purple-500 text-white hover:bg-purple-400'
                  : 'bg-gray-700 text-white hover:bg-gray-600'
              }`}
            >
              {plan.current ? 'Current Plan' : plan.price === '$0' ? 'Current Plan' : 'Upgrade'}
            </button>
          </motion.div>
        ))}
      </div>

      {/* FAQ */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
        <h3 className="text-xl font-bold text-white mb-4">Frequently Asked Questions</h3>
        
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-white mb-2">How do I get the Verified Badge?</h4>
            <p className="text-gray-400 text-sm">
              The verified badge is automatically granted when you upgrade to Premium or Pro plan.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-2">Can I cancel anytime?</h4>
            <p className="text-gray-400 text-sm">
              Yes! You can cancel your subscription at any time. You'll keep your premium features until the end of your billing period.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-2">What payment methods do you accept?</h4>
            <p className="text-gray-400 text-sm">
              We accept all major credit cards through Stripe. Payment processing is secure and encrypted.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-2">Do you offer refunds?</h4>
            <p className="text-gray-400 text-sm">
              We offer a 7-day money-back guarantee. If you're not satisfied, contact us for a full refund.
            </p>
          </div>
        </div>
      </div>

      {/* Contact Support */}
      <div className="text-center p-6 bg-gray-800 rounded-lg border border-gray-700">
        <p className="text-gray-400 mb-4">
          Have questions about premium features?
        </p>
        <a
          href="mailto:support@root.lol"
          className="inline-block px-6 py-2 bg-green-500 text-black font-semibold rounded-lg hover:bg-green-400 transition-colors"
        >
          Contact Support
        </a>
      </div>
    </motion.div>
  );
}