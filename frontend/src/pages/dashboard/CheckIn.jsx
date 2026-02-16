import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { checkinAPI, weddingAPI } from '../../services/api'
import { socketService } from '../../services/socket'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import {
  ArrowLeftIcon,
  QrCodeIcon,
  UserGroupIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline'

export default function CheckIn() {
  const { id: weddingId } = useParams()
  const [code, setCode] = useState('')
  const [lastScan, setLastScan] = useState(null)
  const queryClient = useQueryClient()

  const { data: weddingData } = useQuery(['wedding', weddingId], () => weddingAPI.getOne(weddingId))
  const wedding = weddingData?.data?.wedding

  const { data: statsData, isLoading: statsLoading } = useQuery(
    ['checkinStats', weddingId],
    () => checkinAPI.getStats(weddingId),
    { refetchInterval: 10000 }
  )
  const stats = statsData?.data

  const { data: liveData } = useQuery(
    ['checkinLive', weddingId],
    () => checkinAPI.getLive(weddingId),
    { refetchInterval: 5000 }
  )
  const recentCheckins = liveData?.data?.recentCheckIns || []

  const scanMutation = useMutation(
    (uniqueCode) => checkinAPI.scan({ uniqueCode, weddingId: parseInt(weddingId) }),
    {
      onSuccess: (response) => {
        const { guest, checkIn } = response.data
        setLastScan({
          success: true,
          guest: guest,
          time: checkIn.checkedInAt
        })
        toast.success(`${guest.firstName} ${guest.lastName} enregistré(e) !`)
        queryClient.invalidateQueries(['checkinStats', weddingId])
        queryClient.invalidateQueries(['checkinLive', weddingId])
        setCode('')
      },
      onError: (error) => {
        setLastScan({
          success: false,
          error: error.response?.data?.error || 'Code invalide'
        })
        toast.error(error.response?.data?.error || 'Erreur lors du scan')
      }
    }
  )

  const undoMutation = useMutation(
    (checkInId) => checkinAPI.undo(weddingId, checkInId),
    {
      onSuccess: () => {
        toast.success('Check-in annulé')
        queryClient.invalidateQueries(['checkinStats', weddingId])
        queryClient.invalidateQueries(['checkinLive', weddingId])
      }
    }
  )

  // Socket connection for real-time updates
  useEffect(() => {
    socketService.connect()
    socketService.joinWedding(weddingId)

    socketService.onCheckIn((data) => {
      queryClient.invalidateQueries(['checkinStats', weddingId])
      queryClient.invalidateQueries(['checkinLive', weddingId])
    })

    return () => {
      socketService.leaveWedding(weddingId)
      socketService.offCheckIn()
    }
  }, [weddingId, queryClient])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (code.trim()) {
      scanMutation.mutate(code.trim())
    }
  }

  const checkinRate = stats?.totalGuests > 0
    ? Math.round((stats?.checkedIn / stats?.totalGuests) * 100)
    : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link to={`/weddings/${weddingId}`} className="p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100">
          <ArrowLeftIcon className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-900">Check-in</h1>
          {wedding && (
            <p className="text-gray-600">{wedding.brideName} & {wedding.groomName}</p>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-value">{stats?.totalGuests || 0}</p>
              <p className="stat-label">Invités attendus</p>
            </div>
            <UserGroupIcon className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-value">{stats?.confirmed || 0}</p>
              <p className="stat-label">Confirmés</p>
            </div>
            <CheckCircleIcon className="h-8 w-8 text-green-500" />
          </div>
        </div>
        <div className="stat-card bg-gradient-to-r from-primary-50 to-primary-100 border-primary-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-value text-primary-700">{stats?.checkedIn || 0}</p>
              <p className="stat-label text-primary-600">Arrivés</p>
            </div>
            <QrCodeIcon className="h-8 w-8 text-primary-500" />
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-value">{checkinRate}%</p>
              <p className="stat-label">Taux d'arrivée</p>
            </div>
            <div className="w-12 h-12 relative">
              <svg className="w-12 h-12 transform -rotate-90">
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="4"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  fill="none"
                  stroke="#df6746"
                  strokeWidth="4"
                  strokeDasharray={`${checkinRate * 1.26} 126`}
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Scan Form */}
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="max-w-xl mx-auto text-center">
          <QrCodeIcon className="h-16 w-16 text-primary-500 mx-auto mb-4" />
          <h2 className="text-2xl font-serif font-bold text-gray-900 mb-2">
            Scanner un QR Code
          </h2>
          <p className="text-gray-600 mb-6">
            Entrez le code unique de l'invitation ou scannez le QR code
          </p>

          <form onSubmit={handleSubmit} className="flex gap-4">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Code unique (ex: ABC123XY)"
              className="input text-center text-lg uppercase tracking-widest flex-1"
              autoFocus
            />
            <button
              type="submit"
              disabled={!code.trim() || scanMutation.isLoading}
              className="btn-primary btn-lg"
            >
              {scanMutation.isLoading ? (
                <ArrowPathIcon className="h-6 w-6 animate-spin" />
              ) : (
                'Valider'
              )}
            </button>
          </form>

          {/* Last Scan Result */}
          {lastScan && (
            <div className={`mt-6 p-4 rounded-xl ${
              lastScan.success
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
            }`}>
              {lastScan.success ? (
                <div className="flex items-center justify-center space-x-3">
                  <CheckCircleIcon className="h-8 w-8 text-green-500" />
                  <div className="text-left">
                    <p className="font-medium text-green-800">
                      {lastScan.guest.firstName} {lastScan.guest.lastName}
                    </p>
                    <p className="text-sm text-green-600">
                      Enregistré à {format(new Date(lastScan.time), 'HH:mm', { locale: fr })}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-3">
                  <XCircleIcon className="h-8 w-8 text-red-500" />
                  <p className="text-red-800">{lastScan.error}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Recent Check-ins */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="p-6 border-b flex items-center justify-between">
          <h2 className="text-lg font-serif font-bold text-gray-900">
            Arrivées récentes
          </h2>
          <span className="pulse-dot text-sm text-green-600 font-medium bg-green-50 px-3 py-1 rounded-full">
            En direct
          </span>
        </div>

        {recentCheckins.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            Aucune arrivée pour le moment
          </div>
        ) : (
          <div className="divide-y max-h-96 overflow-y-auto">
            {recentCheckins.map((checkIn) => (
              <div key={checkIn.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-600 font-medium">
                      {checkIn.guest?.firstName?.[0]}{checkIn.guest?.lastName?.[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {checkIn.guest?.firstName} {checkIn.guest?.lastName}
                    </p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(checkIn.checkedInAt), 'HH:mm', { locale: fr })}
                      {checkIn.guest?.tableNumber && (
                        <span className="ml-2">• Table {checkIn.guest.tableNumber}</span>
                      )}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => undoMutation.mutate(checkIn.id)}
                  className="text-sm text-gray-500 hover:text-red-600"
                  disabled={undoMutation.isLoading}
                >
                  Annuler
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
