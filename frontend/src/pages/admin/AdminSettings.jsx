import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { adminAPI } from '../../services/api'
import toast from 'react-hot-toast'
import {
  Cog6ToothIcon,
  EnvelopeIcon,
  CurrencyDollarIcon,
  BellIcon,
  ShieldCheckIcon,
  PaintBrushIcon
} from '@heroicons/react/24/outline'

export default function AdminSettings() {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState('general')

  const { data: settingsData, isLoading } = useQuery('admin-settings', () =>
    adminAPI.getSettings()
  )
  const settings = settingsData?.data?.settings || {}

  const [formData, setFormData] = useState({
    siteName: settings.siteName || 'WeddingInvite Pro',
    siteDescription: settings.siteDescription || '',
    contactEmail: settings.contactEmail || '',
    supportPhone: settings.supportPhone || '',
    // Email
    smtpHost: settings.smtpHost || '',
    smtpPort: settings.smtpPort || '587',
    smtpUser: settings.smtpUser || '',
    smtpPassword: settings.smtpPassword || '',
    emailFrom: settings.emailFrom || '',
    // Payment
    mobileMoney: {
      orangeMoney: settings.orangeMoneyNumber || '',
      mtn: settings.mtnNumber || '',
      wave: settings.waveNumber || ''
    },
    // Notifications
    enableEmailNotifications: settings.enableEmailNotifications !== false,
    enableAdminNotifications: settings.enableAdminNotifications !== false
  })

  const updateMutation = useMutation((data) => adminAPI.updateSettings(data), {
    onSuccess: () => {
      queryClient.invalidateQueries('admin-settings')
      toast.success('Paramètres enregistrés')
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Erreur')
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    updateMutation.mutate(formData)
  }

  const tabs = [
    { id: 'general', label: 'Général', icon: Cog6ToothIcon },
    { id: 'email', label: 'Email', icon: EnvelopeIcon },
    { id: 'payment', label: 'Paiement', icon: CurrencyDollarIcon },
    { id: 'notifications', label: 'Notifications', icon: BellIcon }
  ]

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-gray-900">Paramètres</h1>
        <p className="text-gray-600 mt-1">Configuration de la plateforme</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-lg p-4">
            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center px-4 py-3 text-sm rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <tab.icon className="h-5 w-5 mr-3" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-6">
            {/* General Tab */}
            {activeTab === 'general' && (
              <div className="space-y-6">
                <h2 className="text-xl font-serif font-bold text-gray-900 pb-4 border-b">
                  Paramètres généraux
                </h2>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom du site
                  </label>
                  <input
                    type="text"
                    className="input"
                    value={formData.siteName}
                    onChange={(e) => setFormData({ ...formData, siteName: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    className="input"
                    rows="3"
                    value={formData.siteDescription}
                    onChange={(e) =>
                      setFormData({ ...formData, siteDescription: e.target.value })
                    }
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email de contact
                    </label>
                    <input
                      type="email"
                      className="input"
                      value={formData.contactEmail}
                      onChange={(e) =>
                        setFormData({ ...formData, contactEmail: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Téléphone support
                    </label>
                    <input
                      type="tel"
                      className="input"
                      value={formData.supportPhone}
                      onChange={(e) =>
                        setFormData({ ...formData, supportPhone: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Email Tab */}
            {activeTab === 'email' && (
              <div className="space-y-6">
                <h2 className="text-xl font-serif font-bold text-gray-900 pb-4 border-b">
                  Configuration SMTP
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Serveur SMTP
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="smtp.example.com"
                      value={formData.smtpHost}
                      onChange={(e) => setFormData({ ...formData, smtpHost: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Port SMTP
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="587"
                      value={formData.smtpPort}
                      onChange={(e) => setFormData({ ...formData, smtpPort: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Utilisateur SMTP
                    </label>
                    <input
                      type="text"
                      className="input"
                      value={formData.smtpUser}
                      onChange={(e) => setFormData({ ...formData, smtpUser: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mot de passe SMTP
                    </label>
                    <input
                      type="password"
                      className="input"
                      value={formData.smtpPassword}
                      onChange={(e) =>
                        setFormData({ ...formData, smtpPassword: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email d'expéditeur
                  </label>
                  <input
                    type="email"
                    className="input"
                    placeholder="noreply@weddinginvite.pro"
                    value={formData.emailFrom}
                    onChange={(e) => setFormData({ ...formData, emailFrom: e.target.value })}
                  />
                </div>
              </div>
            )}

            {/* Payment Tab */}
            {activeTab === 'payment' && (
              <div className="space-y-6">
                <h2 className="text-xl font-serif font-bold text-gray-900 pb-4 border-b">
                  Numéros Mobile Money
                </h2>
                <p className="text-gray-500 text-sm -mt-4">
                  Ces numéros seront affichés aux utilisateurs pour les paiements
                </p>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Orange Money
                  </label>
                  <input
                    type="tel"
                    className="input"
                    placeholder="+221 77 XXX XX XX"
                    value={formData.mobileMoney.orangeMoney}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        mobileMoney: { ...formData.mobileMoney, orangeMoney: e.target.value }
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    MTN Money
                  </label>
                  <input
                    type="tel"
                    className="input"
                    placeholder="+237 6XX XXX XXX"
                    value={formData.mobileMoney.mtn}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        mobileMoney: { ...formData.mobileMoney, mtn: e.target.value }
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Wave
                  </label>
                  <input
                    type="tel"
                    className="input"
                    placeholder="+221 7X XXX XX XX"
                    value={formData.mobileMoney.wave}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        mobileMoney: { ...formData.mobileMoney, wave: e.target.value }
                      })
                    }
                  />
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <h2 className="text-xl font-serif font-bold text-gray-900 pb-4 border-b">
                  Préférences de notification
                </h2>

                <div className="space-y-4">
                  <div className="flex items-center justify-between py-4 border-b">
                    <div>
                      <p className="font-medium text-gray-900">
                        Notifications par email aux utilisateurs
                      </p>
                      <p className="text-sm text-gray-500">
                        Envoyer des emails de confirmation et de suivi
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={formData.enableEmailNotifications}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            enableEmailNotifications: e.target.checked
                          })
                        }
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between py-4">
                    <div>
                      <p className="font-medium text-gray-900">
                        Notifications admin
                      </p>
                      <p className="text-sm text-gray-500">
                        Recevoir des alertes pour les nouveaux paiements et inscriptions
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={formData.enableAdminNotifications}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            enableAdminNotifications: e.target.checked
                          })
                        }
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Save Button */}
            <div className="flex justify-end pt-6 mt-6 border-t">
              <button
                type="submit"
                disabled={updateMutation.isLoading}
                className="btn-primary"
              >
                {updateMutation.isLoading ? 'Enregistrement...' : 'Enregistrer les paramètres'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
