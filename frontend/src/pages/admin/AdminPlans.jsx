import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { adminAPI } from '../../services/api'
import toast from 'react-hot-toast'
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline'

export default function AdminPlans() {
  const queryClient = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    type: 'STANDARD',
    price: 0,
    duration: 30,
    maxGuests: 100,
    maxWeddings: 1,
    features: ''
  })

  const { data: plansData, isLoading } = useQuery('admin-plans', () =>
    adminAPI.getPlans()
  )
  const plans = plansData?.data?.plans || []

  const createMutation = useMutation((data) => adminAPI.createPlan(data), {
    onSuccess: () => {
      queryClient.invalidateQueries('admin-plans')
      toast.success('Plan créé')
      resetForm()
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Erreur')
  })

  const updateMutation = useMutation(
    ({ id, data }) => adminAPI.updatePlan(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('admin-plans')
        toast.success('Plan mis à jour')
        resetForm()
      },
      onError: (err) => toast.error(err.response?.data?.message || 'Erreur')
    }
  )

  const deleteMutation = useMutation((id) => adminAPI.deletePlan(id), {
    onSuccess: () => {
      queryClient.invalidateQueries('admin-plans')
      toast.success('Plan supprimé')
      setShowDeleteModal(false)
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Erreur')
  })

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'STANDARD',
      price: 0,
      duration: 30,
      maxGuests: 100,
      maxWeddings: 1,
      features: ''
    })
    setSelectedPlan(null)
    setShowModal(false)
  }

  const handleEdit = (plan) => {
    setSelectedPlan(plan)
    setFormData({
      name: plan.name,
      type: plan.type,
      price: plan.price,
      duration: plan.duration,
      maxGuests: plan.maxGuests,
      maxWeddings: plan.maxWeddings,
      features: plan.features || ''
    })
    setShowModal(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const data = {
      ...formData,
      price: parseInt(formData.price),
      duration: parseInt(formData.duration),
      maxGuests: parseInt(formData.maxGuests),
      maxWeddings: parseInt(formData.maxWeddings)
    }
    if (selectedPlan) {
      updateMutation.mutate({ id: selectedPlan.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  const planTypes = [
    { value: 'FREE', label: 'Gratuit' },
    { value: 'STANDARD', label: 'Standard' },
    { value: 'PREMIUM', label: 'Premium' },
    { value: 'PRESTIGE', label: 'Prestige' }
  ]

  const getTypeBadge = (type) => {
    const colors = {
      FREE: 'bg-gray-100 text-gray-700',
      STANDARD: 'bg-blue-100 text-blue-700',
      PREMIUM: 'bg-gold-100 text-gold-700',
      PRESTIGE: 'bg-purple-100 text-purple-700'
    }
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors[type] || colors.STANDARD}`}>
        {type}
      </span>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-900">Plans</h1>
          <p className="text-gray-600 mt-1">Gérez les plans d'abonnement</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <PlusIcon className="h-5 w-5 mr-2" />
          Nouveau plan
        </button>
      </div>

      {/* Plans Grid */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : plans.length === 0 ? (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <CurrencyDollarIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Aucun plan créé</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <div key={plan.id} className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                {getTypeBadge(plan.type)}
                <div className="flex space-x-1">
                  <button
                    onClick={() => handleEdit(plan)}
                    className="p-2 text-gray-400 hover:text-primary-600 rounded-lg"
                  >
                    <PencilIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedPlan(plan)
                      setShowDeleteModal(true)
                    }}
                    className="p-2 text-gray-400 hover:text-red-600 rounded-lg"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <h3 className="text-xl font-serif font-bold text-gray-900 mb-2">
                {plan.name}
              </h3>

              <div className="mb-4">
                <span className="text-3xl font-bold text-gray-900">
                  {plan.price.toLocaleString()}
                </span>
                <span className="text-gray-500 ml-1">FCFA</span>
                <p className="text-sm text-gray-500">/ {plan.duration} jours</p>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center text-gray-600">
                  <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2" />
                  {plan.maxGuests} invités maximum
                </div>
                <div className="flex items-center text-gray-600">
                  <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2" />
                  {plan.maxWeddings} mariage(s)
                </div>
              </div>

              <div className="mt-4 pt-4 border-t">
                <p className="text-xs text-gray-500">
                  {plan._count?.users || 0} utilisateurs
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-xl font-serif font-bold text-gray-900">
                {selectedPlan ? 'Modifier le plan' : 'Nouveau plan'}
              </h3>
              <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom du plan
                </label>
                <input
                  type="text"
                  className="input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type
                </label>
                <select
                  className="input"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  {planTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Prix (FCFA)
                  </label>
                  <input
                    type="number"
                    className="input"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Durée (jours)
                  </label>
                  <input
                    type="number"
                    className="input"
                    min="1"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Invités max
                  </label>
                  <input
                    type="number"
                    className="input"
                    min="1"
                    value={formData.maxGuests}
                    onChange={(e) => setFormData({ ...formData, maxGuests: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mariages max
                  </label>
                  <input
                    type="number"
                    className="input"
                    min="1"
                    value={formData.maxWeddings}
                    onChange={(e) => setFormData({ ...formData, maxWeddings: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fonctionnalités (JSON)
                </label>
                <textarea
                  className="input font-mono text-sm"
                  rows="3"
                  placeholder='["Feature 1", "Feature 2"]'
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                />
              </div>
              <div className="flex space-x-4 pt-4">
                <button type="button" onClick={resetForm} className="flex-1 btn-secondary">
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isLoading || updateMutation.isLoading}
                  className="flex-1 btn-primary"
                >
                  {createMutation.isLoading || updateMutation.isLoading
                    ? 'Enregistrement...'
                    : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && selectedPlan && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center">
              <ExclamationTriangleIcon className="h-16 w-16 text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Supprimer le plan</h3>
              <p className="text-gray-600 mb-6">
                Êtes-vous sûr de vouloir supprimer le plan <strong>{selectedPlan.name}</strong> ?
                Les utilisateurs actuels ne seront pas affectés.
              </p>
              <div className="flex space-x-4">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Annuler
                </button>
                <button
                  onClick={() => deleteMutation.mutate(selectedPlan.id)}
                  disabled={deleteMutation.isLoading}
                  className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                >
                  {deleteMutation.isLoading ? 'Suppression...' : 'Supprimer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
