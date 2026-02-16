import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { adminAPI } from '../../services/api'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import toast from 'react-hot-toast'
import {
  MagnifyingGlassIcon,
  CurrencyDollarIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  XMarkIcon,
  DocumentIcon
} from '@heroicons/react/24/outline'

export default function AdminPayments() {
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('PENDING')
  const [selectedPayment, setSelectedPayment] = useState(null)
  const [showViewModal, setShowViewModal] = useState(false)

  const { data: paymentsData, isLoading } = useQuery(
    ['admin-payments', statusFilter],
    () => adminAPI.getPayments({ status: statusFilter })
  )
  const payments = paymentsData?.data?.payments || []

  const updatePaymentMutation = useMutation(
    ({ id, status }) => adminAPI.updatePayment(id, { status }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('admin-payments')
        queryClient.invalidateQueries('admin-stats')
        toast.success('Paiement mis à jour')
        setShowViewModal(false)
      },
      onError: (err) => toast.error(err.response?.data?.message || 'Erreur')
    }
  )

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

  const pendingCount = payments.filter(p => p.status === 'PENDING').length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-900">Paiements</h1>
          <p className="text-gray-600 mt-1">Validez les paiements des utilisateurs</p>
        </div>
        {statusFilter === 'PENDING' && pendingCount > 0 && (
          <span className="bg-yellow-100 text-yellow-700 px-4 py-2 rounded-lg font-medium">
            {pendingCount} paiement(s) en attente
          </span>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex flex-wrap gap-2">
          {[
            { value: '', label: 'Tous' },
            { value: 'PENDING', label: 'En attente' },
            { value: 'APPROVED', label: 'Approuvés' },
            { value: 'REJECTED', label: 'Rejetés' }
          ].map((filter) => (
            <button
              key={filter.value}
              onClick={() => setStatusFilter(filter.value)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                statusFilter === filter.value
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : payments.length === 0 ? (
          <div className="p-12 text-center">
            <CurrencyDollarIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Aucun paiement trouvé</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Utilisateur</th>
                  <th>Plan</th>
                  <th>Montant</th>
                  <th>Méthode</th>
                  <th>Date</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {payments.map((payment) => (
                  <tr key={payment.id} className={payment.status === 'PENDING' ? 'bg-yellow-50' : ''}>
                    <td>
                      <div>
                        <p className="font-medium text-gray-900">
                          {payment.user?.firstName} {payment.user?.lastName}
                        </p>
                        <p className="text-sm text-gray-500">{payment.user?.email}</p>
                      </div>
                    </td>
                    <td>
                      <span className="badge-gold">{payment.plan?.name}</span>
                    </td>
                    <td className="font-semibold text-gray-900">
                      {payment.amount?.toLocaleString()} FCFA
                    </td>
                    <td className="text-sm text-gray-600">
                      {payment.paymentMethod || 'Mobile Money'}
                    </td>
                    <td className="text-sm text-gray-500">
                      {format(new Date(payment.createdAt), 'd MMM yyyy HH:mm', { locale: fr })}
                    </td>
                    <td>{getStatusBadge(payment.status)}</td>
                    <td>
                      <button
                        onClick={() => {
                          setSelectedPayment(payment)
                          setShowViewModal(true)
                        }}
                        className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                      >
                        <EyeIcon className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View/Validate Modal */}
      {showViewModal && selectedPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-xl font-serif font-bold text-gray-900">
                Détails du paiement
              </h3>
              <button onClick={() => setShowViewModal(false)} className="text-gray-500 hover:text-gray-700">
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              {/* User Info */}
              <div className="flex items-center p-4 bg-gray-50 rounded-xl">
                <div className="h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center">
                  <span className="text-primary-600 font-bold">
                    {selectedPayment.user?.firstName?.charAt(0)}{selectedPayment.user?.lastName?.charAt(0)}
                  </span>
                </div>
                <div className="ml-4">
                  <p className="font-medium text-gray-900">
                    {selectedPayment.user?.firstName} {selectedPayment.user?.lastName}
                  </p>
                  <p className="text-sm text-gray-500">{selectedPayment.user?.email}</p>
                </div>
              </div>

              {/* Payment Details */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500">Plan</p>
                  <p className="font-semibold text-gray-900">{selectedPayment.plan?.name}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500">Montant</p>
                  <p className="font-semibold text-gray-900">{selectedPayment.amount?.toLocaleString()} FCFA</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500">Méthode</p>
                  <p className="font-semibold text-gray-900">{selectedPayment.paymentMethod || 'Mobile Money'}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500">Date</p>
                  <p className="font-semibold text-gray-900">
                    {format(new Date(selectedPayment.createdAt), 'd MMMM yyyy', { locale: fr })}
                  </p>
                </div>
              </div>

              {/* Transaction Reference */}
              {selectedPayment.transactionRef && (
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500">Référence transaction</p>
                  <p className="font-mono font-semibold text-gray-900">{selectedPayment.transactionRef}</p>
                </div>
              )}

              {/* Proof of Payment */}
              {selectedPayment.proofUrl && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Preuve de paiement</p>
                  <a
                    href={selectedPayment.proofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center p-4 bg-blue-50 rounded-xl text-blue-600 hover:bg-blue-100 transition-colors"
                  >
                    <DocumentIcon className="h-6 w-6 mr-3" />
                    Voir la preuve de paiement
                  </a>
                </div>
              )}

              {/* Current Status */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <span className="text-gray-600">Statut actuel</span>
                {getStatusBadge(selectedPayment.status)}
              </div>

              {/* Actions */}
              {selectedPayment.status === 'PENDING' && (
                <div className="flex space-x-4 pt-4 border-t">
                  <button
                    onClick={() => updatePaymentMutation.mutate({ id: selectedPayment.id, status: 'REJECTED' })}
                    disabled={updatePaymentMutation.isLoading}
                    className="flex-1 bg-red-100 text-red-700 px-4 py-3 rounded-xl font-medium hover:bg-red-200 transition-colors flex items-center justify-center"
                  >
                    <XCircleIcon className="h-5 w-5 mr-2" />
                    Rejeter
                  </button>
                  <button
                    onClick={() => updatePaymentMutation.mutate({ id: selectedPayment.id, status: 'APPROVED' })}
                    disabled={updatePaymentMutation.isLoading}
                    className="flex-1 bg-green-600 text-white px-4 py-3 rounded-xl font-medium hover:bg-green-700 transition-colors flex items-center justify-center"
                  >
                    <CheckCircleIcon className="h-5 w-5 mr-2" />
                    Approuver
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
