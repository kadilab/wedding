import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { invitationAPI, guestAPI, weddingAPI } from '../../services/api'
import toast from 'react-hot-toast'
import {
  ArrowLeftIcon,
  EnvelopeIcon,
  DocumentArrowDownIcon,
  QrCodeIcon,
  ArrowPathIcon,
  PhotoIcon,
  DocumentIcon,
  ChevronDownIcon
} from '@heroicons/react/24/outline'

export default function Invitations() {
  const { id: weddingId } = useParams()
  const [selectedGuests, setSelectedGuests] = useState([])
  const [generating, setGenerating] = useState(false)
  const [showDownloadMenu, setShowDownloadMenu] = useState(false)
  const downloadMenuRef = useRef(null)
  const queryClient = useQueryClient()

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(event.target)) {
        setShowDownloadMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const { data: weddingData } = useQuery(['wedding', weddingId], () => weddingAPI.getOne(weddingId))
  const wedding = weddingData?.data?.wedding

  const { data: guestsData } = useQuery(
    ['guests', weddingId],
    () => guestAPI.getAll(weddingId)
  )
  const guests = guestsData?.data?.guests || []

  const { data: invitationsData, isLoading } = useQuery(
    ['invitations', weddingId],
    () => invitationAPI.getAll(weddingId)
  )
  const invitations = invitationsData?.data?.invitations || []

  const generateMutation = useMutation(
    (guestIds) => invitationAPI.generate(weddingId, guestIds),
    {
      onSuccess: (response) => {
        toast.success(`${response.data.count} invitation(s) générée(s)`)
        queryClient.invalidateQueries(['invitations', weddingId])
        setSelectedGuests([])
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Erreur lors de la génération')
      }
    }
  )

  const generatePdfsMutation = useMutation(
    (guestIds) => invitationAPI.generatePDFs(weddingId, guestIds),
    {
      onSuccess: (response) => {
        const { generated, errors } = response.data
        if (generated > 0) {
          toast.success(`${generated} PDF(s) généré(s) avec succès`)
        }
        if (errors > 0) {
          toast.error(`${errors} erreur(s) lors de la génération`)
        }
        queryClient.invalidateQueries(['invitations', weddingId])
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Erreur lors de la génération des PDFs')
      }
    }
  )

  const generateImagesMutation = useMutation(
    (guestIds) => invitationAPI.generateImages(weddingId, guestIds),
    {
      onSuccess: (response) => {
        const { generated, errors } = response.data
        if (generated > 0) {
          toast.success(`${generated} image(s) générée(s) avec succès`)
        }
        if (errors > 0) {
          toast.error(`${errors} erreur(s) lors de la génération`)
        }
        queryClient.invalidateQueries(['invitations', weddingId])
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Erreur lors de la génération des images')
      }
    }
  )

  const downloadAll = async (type) => {
    setShowDownloadMenu(false)
    try {
      const response = await invitationAPI.downloadAll(weddingId, type)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `invitations_${type === 'image' ? 'images' : 'pdfs'}_${weddingId}.zip`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast.success('Téléchargement réussi')
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Erreur lors du téléchargement'
      toast.error(errorMessage)
    }
  }

  const guestsWithoutInvitation = guests.filter(
    (g) => !invitations.find((i) => i.guestId === g.id)
  )

  const toggleSelect = (id) => {
    setSelectedGuests((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const selectAll = () => {
    if (selectedGuests.length === guestsWithoutInvitation.length) {
      setSelectedGuests([])
    } else {
      setSelectedGuests(guestsWithoutInvitation.map((g) => g.id))
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-4">
          <Link to={`/weddings/${weddingId}`} className="p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100">
            <ArrowLeftIcon className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-serif font-bold text-gray-900">Invitations</h1>
            {wedding && (
              <p className="text-gray-600">{wedding.brideName} & {wedding.groomName}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative" ref={downloadMenuRef}>
            <button
              onClick={() => setShowDownloadMenu(!showDownloadMenu)}
              className="btn-secondary"
              disabled={invitations.length === 0}
            >
              <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
              Tout télécharger
              <ChevronDownIcon className="h-4 w-4 ml-2" />
            </button>
            {showDownloadMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border z-50">
                <button
                  onClick={() => downloadAll('image')}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 rounded-t-lg"
                >
                  <PhotoIcon className="h-5 w-5 text-green-600" />
                  <span className="text-gray-700">Images (PNG)</span>
                </button>
                <button
                  onClick={() => downloadAll('pdf')}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 rounded-b-lg border-t"
                >
                  <DocumentIcon className="h-5 w-5 text-primary-600" />
                  <span className="text-gray-700">PDFs</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <p className="text-2xl font-bold text-gray-900">{guests.length}</p>
          <p className="text-sm text-gray-500">Total invités</p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <p className="text-2xl font-bold text-primary-600">{invitations.length}</p>
          <p className="text-sm text-gray-500">Invitations générées</p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <p className="text-2xl font-bold text-green-600">
            {invitations.filter((i) => i.imageUrl).length}
          </p>
          <p className="text-sm text-gray-500">Images générées</p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <p className="text-2xl font-bold text-blue-600">
            {invitations.reduce((acc, i) => acc + (i.viewCount || 0), 0)}
          </p>
          <p className="text-sm text-gray-500">Vues totales</p>
        </div>
      </div>

      {/* Generate Section */}
      {guestsWithoutInvitation.length > 0 && (
        <div className="bg-gold-50 border border-gold-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-serif font-bold text-gray-900">
                Invités sans invitation ({guestsWithoutInvitation.length})
              </h2>
              <p className="text-sm text-gray-600">
                Sélectionnez les invités pour générer leurs invitations
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={selectAll} className="btn-secondary btn-sm">
                {selectedGuests.length === guestsWithoutInvitation.length ? 'Désélectionner' : 'Tout sélectionner'}
              </button>
              <button
                onClick={() => generateMutation.mutate(selectedGuests)}
                disabled={selectedGuests.length === 0 || generateMutation.isLoading}
                className="btn-gold"
              >
                <QrCodeIcon className="h-5 w-5 mr-2" />
                Générer ({selectedGuests.length})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {guestsWithoutInvitation.map((guest) => (
              <label
                key={guest.id}
                className={`flex items-center p-3 bg-white rounded-lg border cursor-pointer transition-all ${
                  selectedGuests.includes(guest.id)
                    ? 'border-gold-500 ring-2 ring-gold-200'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedGuests.includes(guest.id)}
                  onChange={() => toggleSelect(guest.id)}
                  className="rounded border-gray-300 text-gold-600 mr-3"
                />
                <span className="text-sm font-medium text-gray-900">
                  {guest.firstName} {guest.lastName}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Invitations List */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="p-6 border-b flex items-center justify-between">
          <h2 className="text-lg font-serif font-bold text-gray-900">
            Invitations générées ({invitations.length})
          </h2>
          {invitations.length > 0 && (
            <div className="flex items-center gap-2">
              <button                onClick={() => generateImagesMutation.mutate(invitations.map((i) => i.guestId))}
                disabled={generateImagesMutation.isLoading}
                className="btn-gold btn-sm"
              >
                <DocumentArrowDownIcon className="h-4 w-4 mr-1" />
                {generateImagesMutation.isLoading ? 'Génération...' : 'Générer Images'}
              </button>
              <button
                onClick={() => generatePdfsMutation.mutate(invitations.map((i) => i.guestId))}
                disabled={generatePdfsMutation.isLoading}
                className="btn-secondary btn-sm"
              >
                <DocumentArrowDownIcon className="h-4 w-4 mr-1" />
                Générer PDFs
              </button>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : invitations.length === 0 ? (
          <div className="p-12 text-center">
            <EnvelopeIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucune invitation générée
            </h3>
            <p className="text-gray-500">
              Sélectionnez des invités ci-dessus pour générer leurs invitations
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Invité</th>
                  <th>Code unique</th>
                  <th>QR Code</th>
                  <th>Vues</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {invitations.map((invitation) => (
                  <tr key={invitation.id}>
                    <td className="font-medium">
                      {invitation.guest?.firstName} {invitation.guest?.lastName}
                    </td>
                    <td>
                      <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                        {invitation.uniqueCode}
                      </code>
                    </td>
                    <td>
                      {invitation.qrCodeUrl && (
                        <img
                          src={invitation.qrCodeUrl}
                          alt="QR Code"
                          className="h-10 w-10 rounded"
                        />
                      )}
                    </td>
                    <td>{invitation.viewCount || 0}</td>
                    <td>
                      <div className="flex items-center gap-3">
                        {invitation.imageUrl && (
                          <a
                            href={invitation.imageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 hover:text-green-700 transition-colors"
                            title="Télécharger l'image"
                          >
                            <PhotoIcon className="h-5 w-5" />
                          </a>
                        )}
                        {invitation.pdfUrl && (
                          <a
                            href={invitation.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg bg-primary-50 text-primary-600 hover:bg-primary-100 hover:text-primary-700 transition-colors"
                            title="Télécharger le PDF"
                          >
                            <DocumentIcon className="h-5 w-5" />
                          </a>
                        )}
                      </div>
                    </td>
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
