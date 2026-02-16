import { useQuery } from 'react-query'
import { adminAPI } from '../../services/api'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import {
  UsersIcon,
  HeartIcon,
  CurrencyDollarIcon,
  TicketIcon,
  ArrowTrendingUpIcon,
  CheckCircleIcon,
  ClockIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline'

export default function AdminDashboard() {
  const { data: statsData, isLoading } = useQuery('admin-stats', () => adminAPI.getStats())
  const dashData = statsData?.data || {}
  const stats = dashData.stats || {}

  const mainStats = [
    {
      label: 'Utilisateurs',
      value: stats.totalUsers || 0,
      icon: UsersIcon,
      color: 'bg-blue-500',
      change: '+12%'
    },
    {
      label: 'Mariages',
      value: stats.totalWeddings || 0,
      icon: HeartIcon,
      color: 'bg-rose-500',
      change: '+8%'
    },
    {
      label: 'Revenus',
      value: `${(stats.totalRevenue || 0).toLocaleString()} FCFA`,
      icon: CurrencyDollarIcon,
      color: 'bg-green-500',
      change: '+23%'
    },
    {
      label: 'Paiements en attente',
      value: stats.pendingPayments || 0,
      icon: ClockIcon,
      color: 'bg-yellow-500',
      change: null
    }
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
        <h1 className="text-3xl font-serif font-bold text-gray-900">Tableau de bord Admin</h1>
        <p className="text-gray-600 mt-1">Vue d'ensemble de la plateforme</p>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {mainStats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div className={`${stat.color} p-3 rounded-xl`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              {stat.change && (
                <span className="flex items-center text-sm text-green-600">
                  <ArrowTrendingUpIcon className="h-4 w-4 mr-1" />
                  {stat.change}
                </span>
              )}
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-4">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Répartition par plan</h3>
          <div className="space-y-3">
            {stats.usersByPlan?.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-gray-600">{item.planName || 'Gratuit'}</span>
                <span className="font-semibold text-gray-900">{item._count}</span>
              </div>
            )) || (
              <p className="text-gray-500 text-sm">Aucune donnée</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Statistiques globales</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Total invités</span>
              <span className="font-semibold text-gray-900">{stats.totalGuests || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Invitations générées</span>
              <span className="font-semibold text-gray-900">{stats.totalInvitations || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Check-ins effectués</span>
              <span className="font-semibold text-gray-900">{stats.totalCheckins || 0}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Actions rapides</h3>
          <div className="space-y-3">
            <a
              href="/admin/payments"
              className="flex items-center p-3 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors"
            >
              <ClockIcon className="h-5 w-5 text-yellow-600 mr-3" />
              <span className="text-yellow-700">
                {stats.pendingPayments || 0} paiements à valider
              </span>
            </a>
            <a
              href="/admin/users"
              className="flex items-center p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <UsersIcon className="h-5 w-5 text-blue-600 mr-3" />
              <span className="text-blue-700">Gérer les utilisateurs</span>
            </a>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="p-6 border-b">
            <h3 className="font-semibold text-gray-900">Derniers utilisateurs</h3>
          </div>
          <div className="divide-y">
            {dashData.recentUsers?.slice(0, 5).map((user) => (
              <div key={user.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                    <span className="text-primary-600 font-semibold">
                      {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                    </span>
                  </div>
                  <div className="ml-3">
                    <p className="font-medium text-gray-900">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-sm text-gray-500">{user.email}</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">
                  {format(new Date(user.createdAt), 'd MMM', { locale: fr })}
                </span>
              </div>
            )) || (
              <p className="p-4 text-gray-500 text-sm">Aucun utilisateur récent</p>
            )}
          </div>
        </div>

        {/* Recent Payments */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="p-6 border-b">
            <h3 className="font-semibold text-gray-900">Derniers paiements</h3>
          </div>
          <div className="divide-y">
            {dashData.recentPayments?.slice(0, 5).map((payment) => (
              <div key={payment.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">
                    {payment.user?.firstName} {payment.user?.lastName}
                  </p>
                  <p className="text-sm text-gray-500">{payment.plan?.name}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    {payment.amount?.toLocaleString()} FCFA
                  </p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    payment.status === 'APPROVED'
                      ? 'bg-green-100 text-green-700'
                      : payment.status === 'PENDING'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {payment.status}
                  </span>
                </div>
              </div>
            )) || (
              <p className="p-4 text-gray-500 text-sm">Aucun paiement récent</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
