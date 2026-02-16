import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from 'react-query'
import { planAPI } from '../../services/api'
import { motion } from 'framer-motion'
import {
  CheckIcon,
  SparklesIcon,
  StarIcon
} from '@heroicons/react/24/outline'

export default function Pricing() {
  const { data: plansData, isLoading } = useQuery('public-plans', () => planAPI.getAll())
  const plans = plansData?.data?.plans || []

  const faqs = [
    {
      question: 'Comment fonctionne la période d\'essai ?',
      answer: 'Le plan Découverte est gratuit et vous permet de tester toutes les fonctionnalités de base avec jusqu\'à 30 invités.'
    },
    {
      question: 'Comment effectuer le paiement ?',
      answer: 'Nous acceptons les paiements par Mobile Money (Orange Money, MTN, Wave, etc.). Après validation de votre preuve de paiement, votre compte est activé sous 24h.'
    },
    {
      question: 'Puis-je changer de plan à tout moment ?',
      answer: 'Oui, vous pouvez upgrader votre plan à tout moment. La différence sera calculée au prorata du temps restant.'
    },
    {
      question: 'Que se passe-t-il si mon plan expire ?',
      answer: 'Vos données sont conservées pendant 30 jours après expiration. Vous ne pourrez plus créer de nouvelles invitations mais vos invités pourront toujours voir leurs invitations existantes.'
    },
    {
      question: 'Y a-t-il un support technique ?',
      answer: 'Tous les plans incluent un support par email. Les plans Premium et Prestige bénéficient d\'un support prioritaire.'
    }
  ]

  const getFeatures = (plan) => {
    const base = [
      `${plan.maxGuests} invités maximum`,
      `${plan.maxWeddings} mariage(s)`,
      'QR codes personnalisés',
      'Invitations PDF'
    ]

    if (plan.type === 'STANDARD') {
      return [...base, 'Templates standards', 'Support email']
    }
    if (plan.type === 'PREMIUM') {
      return [...base, 'Tous les templates', 'Support prioritaire', 'Statistiques avancées']
    }
    if (plan.type === 'PRESTIGE') {
      return [...base, 'Templates exclusifs', 'Support VIP 24/7', 'Statistiques avancées', 'Design personnalisé']
    }
    return [...base, 'Templates basiques', 'Support email']
  }

  return (
    <div className="bg-gradient-to-br from-rose-50 via-white to-gold-50 min-h-screen">
      {/* Header */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center px-4 py-1 rounded-full bg-primary-100 text-primary-700 text-sm font-medium mb-6">
              <SparklesIcon className="h-4 w-4 mr-2" />
              Tarifs simples et transparents
            </span>
            <h1 className="text-4xl lg:text-5xl font-serif font-bold text-gray-900 mb-6">
              Choisissez votre plan
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Des plans adaptés à tous les budgets, sans frais cachés.
              Commencez gratuitement et évoluez selon vos besoins.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Plans */}
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {plans.map((plan, index) => (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={`relative bg-white rounded-2xl shadow-xl overflow-hidden ${
                    plan.type === 'PREMIUM' ? 'ring-2 ring-gold-400' : ''
                  }`}
                >
                  {plan.type === 'PREMIUM' && (
                    <div className="absolute top-0 right-0 bg-gold-400 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                      POPULAIRE
                    </div>
                  )}

                  <div className="p-8">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-2xl font-serif font-bold text-gray-900">
                        {plan.name}
                      </h3>
                      {plan.type === 'PRESTIGE' && (
                        <StarIcon className="h-6 w-6 text-gold-400" />
                      )}
                    </div>

                    <div className="mb-6">
                      <span className="text-4xl font-bold text-gray-900">
                        {plan.price.toLocaleString()}
                      </span>
                      <span className="text-gray-500 ml-2">FCFA</span>
                      <p className="text-sm text-gray-500 mt-1">
                        pour {plan.duration} jours
                      </p>
                    </div>

                    <ul className="space-y-4 mb-8">
                      {getFeatures(plan).map((feature, i) => (
                        <li key={i} className="flex items-start">
                          <CheckIcon className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-600">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <Link
                      to="/register"
                      className={`block w-full text-center py-3 px-6 rounded-xl font-semibold transition-all ${
                        plan.type === 'PREMIUM'
                          ? 'bg-gold-400 text-white hover:bg-gold-500'
                          : plan.type === 'PRESTIGE'
                          ? 'bg-primary-600 text-white hover:bg-primary-700'
                          : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                      }`}
                    >
                      {plan.price === 0 ? 'Commencer gratuitement' : 'Choisir ce plan'}
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Comparison note */}
          <p className="text-center text-gray-500 mt-12">
            Tous les plans incluent : Export Excel des invités, Notifications temps réel, 
            Archivage des données
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-serif font-bold text-gray-900 mb-4">
              Questions fréquentes
            </h2>
            <p className="text-gray-600">
              Tout ce que vous devez savoir sur nos plans
            </p>
          </motion.div>

          <div className="space-y-6">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-gray-50 rounded-xl p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {faq.question}
                </h3>
                <p className="text-gray-600">{faq.answer}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-serif font-bold text-white mb-6">
              Besoin d'un plan personnalisé ?
            </h2>
            <p className="text-xl text-primary-100 mb-8">
              Pour les événements exceptionnels ou les agences événementielles,
              contactez-nous pour un devis sur mesure.
            </p>
            <a
              href="mailto:contact@weddinginvite.pro"
              className="inline-flex items-center bg-white text-primary-600 font-semibold text-lg px-8 py-4 rounded-full hover:bg-primary-50 transition-colors shadow-lg"
            >
              Nous contacter
            </a>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
