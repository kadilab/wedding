import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { paymentAPI, planAPI, couponAPI } from '../../services/api'
import { useAuthStore } from '../../stores/authStore'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import {
  CreditCardIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  ArrowUpTrayIcon
} from '@heroicons/react/24/outline'

export default function Payments() {
  const { user } = useAuthStore()
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)
  const queryClient = useQueryClient()

  const { data: plansData } = useQuery('plans', () => planAPI.getAll())
  const plans = plansData?.data?.plans || []

  const { data: paymentsData, isLoading } = useQuery('payments', () => paymentAPI.getAll())
  const payments = paymentsData?.data?.payments || []

  const getStatusBadge = (status) => {
    switch (status) {
      case 'APPROVED':
        return <span className="badge-success flex items-center"><CheckCircleIcon className="h-4 w-4 mr-1" />Approuvé</span>
      case 'PENDING':
        return <span className="badge-warning flex items-center"><ClockIcon className="h-4 w-4 mr-1" />En attente</span>
      case 'REJECTED':
        return <span className="badge-danger flex items-center"><XCircleIcon className="h-4 w-4 mr-1" />Rejeté</span>
      default:
        return <span className="badge">{status}</span>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-900">Paiements</h1>
          <p className="text-gray-600 mt-1">Gérez votre abonnement et vos paiements</p>
        </div>
        <button onClick={() => setShowUpgradeModal(true)} className="btn-primary">
          <CreditCardIcon className="h-5 w-5 mr-2" />
          Changer de plan
        </button>
      </div>

      {/* Current Plan */}
      <div className="bg-gradient-to-r from-gold-50 to-gold-100 rounded-xl p-6 border border-gold-200">
        <div className="flex items-center justify-between">
          <div>
            <span className="badge-gold text-lg px-4 py-1">
              Plan {user?.plan?.name || 'Gratuit'}
            </span>
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-600">Invités max</p>
                <p className="text-2xl font-bold text-gray-900">{user?.plan?.maxGuests || 0}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Mariages max</p>
                <p className="text-2xl font-bold text-gray-900">{user?.plan?.maxWeddings || 0}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Expire le</p>
                <p className="text-lg font-bold text-gray-900">
                  {user?.planExpiresAt
                    ? format(new Date(user.planExpiresAt), 'd MMM yyyy', { locale: fr })
                    : '-'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`bg-white rounded-xl shadow-lg p-6 border-2 ${
              user?.planId === plan.id ? 'border-primary-500' : 'border-transparent'
            }`}
          >
            {user?.planId === plan.id && (
              <span className="badge-success mb-4">Plan actuel</span>
            )}
            <h3 className="text-xl font-serif font-bold text-gray-900">{plan.name}</h3>
            <p className="text-3xl font-bold mt-4">
              {plan.price.toLocaleString()} FCFA
              <span className="text-sm font-normal text-gray-500">
                /{plan.duration} jours
              </span>
            </p>
            <ul className="mt-6 space-y-3">
              <li className="flex items-center text-sm text-gray-600">
                <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2" />
                {plan.maxGuests} invités
              </li>
              <li className="flex items-center text-sm text-gray-600">
                <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2" />
                {plan.maxWeddings} mariage(s)
              </li>
              <li className="flex items-center text-sm text-gray-600">
                <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2" />
                QR codes illimités
              </li>
              <li className="flex items-center text-sm text-gray-600">
                <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2" />
                Support email
              </li>
            </ul>
            <button
              className={`w-full mt-6 ${
                user?.planId === plan.id ? 'btn-secondary' : 'btn-primary'
              }`}
              disabled={user?.planId === plan.id}
            >
              {user?.planId === plan.id ? 'Plan actuel' : 'Choisir ce plan'}
            </button>
          </div>
        ))}
      </div>

      {/* Payment History */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-serif font-bold text-gray-900">
            Historique des paiements
          </h2>
        </div>

        {isLoading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : payments.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            Aucun paiement effectué
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Plan</th>
                  <th>Montant</th>
                  <th>Méthode</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td>{format(new Date(payment.createdAt), 'd MMM yyyy', { locale: fr })}</td>
                    <td>{payment.plan?.name}</td>
                    <td className="font-medium">{payment.amount.toLocaleString()} FCFA</td>
                    <td>{payment.paymentMethod || 'Mobile Money'}</td>
                    <td>{getStatusBadge(payment.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
