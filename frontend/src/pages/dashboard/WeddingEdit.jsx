import { useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { weddingAPI, templateAPI, backgroundAPI } from '../../services/api'
import toast from 'react-hot-toast'
import TemplatePreview from '../../components/templates/TemplatePreview'
import { 
  ArrowLeftIcon, TrashIcon, BuildingLibraryIcon, MusicalNoteIcon,
  MapPinIcon, ClockIcon, CalendarDaysIcon, HeartIcon,
  PhotoIcon, QrCodeIcon, PrinterIcon, SparklesIcon, LinkIcon,
  ArrowUpTrayIcon, GlobeAltIcon, SwatchIcon, ExclamationTriangleIcon,
  EyeIcon, ArrowPathIcon
} from '@heroicons/react/24/outline'
import { StarIcon as StarSolidIcon } from '@heroicons/react/24/solid'

const ChurchIcon = ({ className }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M18 12.22V9l-5-2.5V5h1V3h-1V1h-2v2h-1v2h1v1.5L6 9v3.22l-2 1V22h8v-3c0-1.1.9-2 2-2s2 .9 2 2v3h8v-8.78l-2-1zM12 13.5c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z" />
  </svg>
)

const QR_STYLES = [
  { id: 'classic', name: 'Classique', desc: 'Standard' },
  { id: 'rounded', name: 'Arrondi', desc: 'Coins arrondis' },
  { id: 'dots', name: 'Points', desc: 'Circulaires' },
  { id: 'elegant', name: 'Élégant', desc: 'Premium' }
]

const PAPER_TYPES = [
  { id: 'standard', name: 'Standard', desc: 'Papier couché 250g', extra: '0€' },
  { id: 'premium', name: 'Premium', desc: 'Papier texturé 300g', extra: '+0,50€/u' },
  { id: 'luxury', name: 'Luxe', desc: 'Papier coton 350g', extra: '+1,50€/u' }
]

const PRINT_FINISHES = [
  { id: 'mat', name: 'Mat', desc: 'Finition mate' },
  { id: 'glossy', name: 'Brillant', desc: 'Brillante' },
  { id: 'satin', name: 'Satiné', desc: 'Satinée' }
]

const PRINT_SIZES = [
  { id: 'A7', name: 'A7 (7.4×10.5cm)', desc: 'Mini carte' },
  { id: 'A6', name: 'A6 (10.5×14.8cm)', desc: 'Carte postale' },
  { id: 'A5', name: 'A5 (14.8×21cm)', desc: 'Standard' },
  { id: 'B6', name: 'B6 (12.5×17.6cm)', desc: 'Intermédiaire' },
  { id: 'B5', name: 'B5 (17.6×25cm)', desc: 'Grand format' },
  { id: '10x15', name: '10×15 cm', desc: 'Photo classique' },
  { id: '13x18', name: '13×18 cm', desc: 'Photo large' },
  { id: 'custom', name: 'Personnalisé', desc: 'Sur mesure' }
]

const BG_CATEGORIES = [
  { id: 'all', name: 'Tous' },
  { id: 'floral', name: 'Floral' },
  { id: 'geometric', name: 'Géométrique' },
  { id: 'watercolor', name: 'Aquarelle' },
  { id: 'minimal', name: 'Minimaliste' },
  { id: 'custom', name: 'Mes images' }
]

const GRADIENT_PRESETS = [
  { name: 'Coucher de soleil', value: 'linear-gradient(135deg, #f5af19 0%, #f12711 100%)' },
  { name: 'Rose doré', value: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
  { name: 'Lavande', value: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)' },
  { name: 'Océan', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { name: 'Forêt', value: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)' },
  { name: 'Crème', value: 'linear-gradient(135deg, #fdfcfb 0%, #e2d1c3 100%)' },
  { name: 'Minuit', value: 'linear-gradient(135deg, #0c3547 0%, #204066 100%)' },
  { name: 'Ivoire', value: 'linear-gradient(135deg, #FFFAF0 0%, #FAF0E6 100%)' }
]

export default function WeddingEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [bgCategory, setBgCategory] = useState('all')
  const [bgUrlInput, setBgUrlInput] = useState('')
  const [showBgUrlForm, setShowBgUrlForm] = useState(false)
  const bgFileRef = useRef(null)
  const bgDirectRef = useRef(null)

  const { data: weddingData, isLoading } = useQuery(['wedding', id], () => weddingAPI.getOne(id))
  const { data: templatesData } = useQuery('templates', () => templateAPI.getAll())
  const { data: bgData, refetch: refetchBgs } = useQuery(
    ['backgrounds', bgCategory],
    () => backgroundAPI.getAll({ category: bgCategory === 'all' ? undefined : bgCategory })
  )
  
  const templates = templatesData?.data?.templates || []
  const backgrounds = bgData?.data?.backgrounds || []
  const wedding = weddingData?.data?.wedding

  const {
    register, handleSubmit, watch, setValue,
    formState: { errors, isDirty }
  } = useForm({
    values: wedding ? {
      brideName: wedding.brideName,
      groomName: wedding.groomName,
      weddingDate: wedding.weddingDate?.split('T')[0],
      ceremonyTime: wedding.ceremonyTime || '',
      venueName: wedding.venueName,
      venueAddress: wedding.venueAddress || '',
      venueCity: wedding.venueCity || '',
      venueCountry: wedding.venueCountry || '',
      venueMapUrl: wedding.venueMapUrl || '',
      customMessage: wedding.customMessage || '',
      templateId: wedding.templateId || '',
      primaryColor: wedding.primaryColor || '#df6746',
      secondaryColor: wedding.secondaryColor || '#f2b5a3',
      textColor: wedding.textColor || '',
      bgColor: wedding.bgColor || '',
      status: wedding.status,
      // Programme
      communeDate: wedding.communeDate?.split('T')[0] || '',
      communeTime: wedding.communeTime || '',
      communeVenue: wedding.communeVenue || '',
      communeAddress: wedding.communeAddress || '',
      egliseDate: wedding.egliseDate?.split('T')[0] || '',
      egliseTime: wedding.egliseTime || '',
      egliseVenue: wedding.egliseVenue || '',
      egliseAddress: wedding.egliseAddress || '',
      receptionDate: wedding.receptionDate?.split('T')[0] || '',
      receptionStartTime: wedding.receptionStartTime || '',
      receptionVenue: wedding.receptionVenue || '',
      receptionAddress: wedding.receptionAddress || '',
      // Background
      backgroundImage: wedding.backgroundImage || '',
      backgroundType: wedding.backgroundType || 'color',
      backgroundGradient: wedding.backgroundGradient || '',
      backgroundOpacity: wedding.backgroundOpacity || 100,
      // QR Code
      qrCodeStyle: wedding.qrCodeStyle || 'classic',
      qrCodeColor: wedding.qrCodeColor || '#000000',
      qrCodeBgColor: wedding.qrCodeBgColor || '#FFFFFF',
      qrCodeSize: wedding.qrCodeSize || 300,
      // Print
      wantsPrintService: wedding.wantsPrintService || false,
      printPaperType: wedding.printPaperType || 'premium',
      printFinish: wedding.printFinish || 'mat',
      printSize: wedding.printSize || 'A5',
      printQuantity: wedding.printQuantity || 50,
      printNotes: wedding.printNotes || '',
      // Extra
      dressCode: wedding.dressCode || '',
      eventTheme: wedding.eventTheme || '',
      rsvpDeadline: wedding.rsvpDeadline?.split('T')[0] || '',
      additionalInfo: wedding.additionalInfo || '',
      instagram: wedding.socialLinks?.instagram || '',
      hashtag: wedding.socialLinks?.hashtag || '',
      website: wedding.socialLinks?.website || ''
    } : undefined
  })

  const backgroundType = watch('backgroundType')
  const wantsPrint = watch('wantsPrintService')
  const watchedPrimaryColor = watch('primaryColor')
  const watchedSecondaryColor = watch('secondaryColor')
  const watchedTextColor = watch('textColor') || '#1f2937'
  const watchedBgColor = watch('bgColor') || '#ffffff'
  const watchedBgImage = watch('backgroundImage')
  const watchedBgOpacity = watch('backgroundOpacity') || 100
  const selectedTemplateId = watch('templateId')
  const selectedTemplate = templates.find(t => t.id === selectedTemplateId)

  const updateMutation = useMutation(
    (data) => weddingAPI.update(id, data),
    {
      onSuccess: () => {
        toast.success('Mariage mis à jour avec succès')
        queryClient.invalidateQueries(['wedding', id])
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Erreur lors de la mise à jour')
      }
    }
  )

  const deleteMutation = useMutation(
    () => weddingAPI.delete(id),
    {
      onSuccess: () => { toast.success('Mariage supprimé'); navigate('/weddings') },
      onError: (error) => { toast.error(error.response?.data?.error || 'Erreur') }
    }
  )

  const uploadBgMutation = useMutation(
    (file) => backgroundAPI.upload(file),
    { 
      onSuccess: (response) => { 
        toast.success('Arrière-plan uploadé')
        if (response.data?.background?.url) {
          setValue('backgroundImage', response.data.background.url)
        }
        refetchBgs() 
      } 
    }
  )

  const addBgUrlMutation = useMutation(
    (data) => backgroundAPI.addFromUrl(data),
    { 
      onSuccess: (response) => { 
        toast.success('Image ajoutée')
        if (response.data?.background?.url) {
          setValue('backgroundImage', response.data.background.url)
        }
        setBgUrlInput('')
        setShowBgUrlForm(false)
        refetchBgs() 
      } 
    }
  )

  // Direct background upload on the wedding itself
  const uploadDirectBgMutation = useMutation(
    (file) => weddingAPI.uploadBackground(id, file),
    {
      onSuccess: (response) => {
        toast.success('Image de fond uploadée')
        const url = response.data?.backgroundImage || response.data?.url
        if (url) {
          setValue('backgroundImage', url)
          setValue('backgroundType', 'image')
        }
        queryClient.invalidateQueries(['wedding', id])
      }
    }
  )

  const cleanValue = (val) => (val === '' || val === undefined) ? null : val

  const onSubmit = (data) => {
    const submitData = {
      brideName: data.brideName,
      groomName: data.groomName,
      weddingDate: new Date(data.weddingDate).toISOString(),
      ceremonyTime: cleanValue(data.ceremonyTime),
      venueName: data.venueName,
      venueAddress: cleanValue(data.venueAddress),
      venueCity: cleanValue(data.venueCity),
      venueCountry: cleanValue(data.venueCountry),
      venueMapUrl: cleanValue(data.venueMapUrl),
      customMessage: cleanValue(data.customMessage),
      templateId: cleanValue(data.templateId),
      primaryColor: data.primaryColor,
      secondaryColor: data.secondaryColor,
      textColor: cleanValue(data.textColor),
      bgColor: cleanValue(data.bgColor),
      status: data.status,
      // Programme
      communeDate: data.communeDate ? new Date(data.communeDate).toISOString() : null,
      communeTime: cleanValue(data.communeTime),
      communeVenue: cleanValue(data.communeVenue),
      communeAddress: cleanValue(data.communeAddress),
      egliseDate: data.egliseDate ? new Date(data.egliseDate).toISOString() : null,
      egliseTime: cleanValue(data.egliseTime),
      egliseVenue: cleanValue(data.egliseVenue),
      egliseAddress: cleanValue(data.egliseAddress),
      receptionDate: data.receptionDate ? new Date(data.receptionDate).toISOString() : null,
      receptionStartTime: cleanValue(data.receptionStartTime),
      receptionVenue: cleanValue(data.receptionVenue),
      receptionAddress: cleanValue(data.receptionAddress),
      // Background
      backgroundImage: cleanValue(data.backgroundImage),
      backgroundType: data.backgroundType || 'color',
      backgroundGradient: cleanValue(data.backgroundGradient),
      backgroundOpacity: parseInt(data.backgroundOpacity) || 100,
      // QR Code
      qrCodeStyle: data.qrCodeStyle || 'classic',
      qrCodeColor: data.qrCodeColor || '#000000',
      qrCodeBgColor: data.qrCodeBgColor || '#FFFFFF',
      qrCodeSize: parseInt(data.qrCodeSize) || 300,
      // Print
      wantsPrintService: data.wantsPrintService === true || data.wantsPrintService === 'true',
      printQuantity: data.wantsPrintService ? parseInt(data.printQuantity) || null : null,
      printPaperType: data.wantsPrintService ? data.printPaperType : null,
      printFinish: data.wantsPrintService ? data.printFinish : null,
      printSize: data.wantsPrintService ? data.printSize : null,
      printNotes: data.wantsPrintService ? cleanValue(data.printNotes) : null,
      // Extra
      dressCode: cleanValue(data.dressCode),
      eventTheme: cleanValue(data.eventTheme),
      rsvpDeadline: data.rsvpDeadline ? new Date(data.rsvpDeadline).toISOString() : null,
      additionalInfo: cleanValue(data.additionalInfo),
      socialLinks: (data.instagram || data.hashtag || data.website) ? {
        instagram: cleanValue(data.instagram),
        hashtag: cleanValue(data.hashtag),
        website: cleanValue(data.website)
      } : null
    }
    updateMutation.mutate(submitData)
  }

  const handleDelete = () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce mariage ? Cette action est irréversible.')) {
      deleteMutation.mutate()
    }
  }

  const handleBgUpload = (e) => {
    const file = e.target.files?.[0]
    if (file) uploadBgMutation.mutate(file)
  }

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <button onClick={() => navigate(`/weddings/${id}`)} className="flex items-center text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeftIcon className="h-5 w-5 mr-1" /> Retour
        </button>
        <h1 className="text-3xl font-serif font-bold text-gray-900">Modifier le mariage</h1>
        <p className="text-gray-600 mt-2">{wedding?.brideName} & {wedding?.groomName}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* ==================== Section 1: Mariés ==================== */}
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-6">
          <h2 className="text-xl font-serif font-bold text-gray-900 flex items-center gap-2">
            <HeartIcon className="h-6 w-6 text-primary-500" />
            Informations des mariés
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label">Prénom de la mariée *</label>
              <input type="text" className={`input ${errors.brideName ? 'input-error' : ''}`} {...register('brideName', { required: 'Requis' })} />
              {errors.brideName && <p className="text-red-500 text-sm mt-1">{errors.brideName.message}</p>}
            </div>
            <div>
              <label className="label">Prénom du marié *</label>
              <input type="text" className={`input ${errors.groomName ? 'input-error' : ''}`} {...register('groomName', { required: 'Requis' })} />
              {errors.groomName && <p className="text-red-500 text-sm mt-1">{errors.groomName.message}</p>}
            </div>
          </div>
          <div>
            <label className="label">Date principale du mariage *</label>
            <input type="date" className={`input ${errors.weddingDate ? 'input-error' : ''}`} {...register('weddingDate', { required: 'Requis' })} />
          </div>
          <div>
            <label className="label">Message personnalisé</label>
            <textarea className="input" rows={3} placeholder="Un message spécial..." {...register('customMessage')} />
          </div>
          
          {/* Extra personalization */}
          <div className="border-t pt-6 space-y-4">
            <h3 className="font-medium text-gray-900 flex items-center">
              <SparklesIcon className="h-5 w-5 mr-2 text-amber-500" />
              Personnalisation avancée
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Code vestimentaire</label>
                <input type="text" className="input" placeholder="Tenue de soirée..." {...register('dressCode')} />
              </div>
              <div>
                <label className="label">Thème</label>
                <input type="text" className="input" placeholder="Champêtre, Bohème..." {...register('eventTheme')} />
              </div>
              <div>
                <label className="label">Date limite RSVP</label>
                <input type="date" className="input" {...register('rsvpDeadline')} />
              </div>
            </div>
            <div>
              <label className="label">Informations supplémentaires</label>
              <textarea className="input" rows={2} placeholder="Parking, allergies..." {...register('additionalInfo')} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="label flex items-center"><LinkIcon className="h-4 w-4 mr-1" />Instagram</label>
                <input type="text" className="input" placeholder="@votremariage" {...register('instagram')} />
              </div>
              <div>
                <label className="label">#Hashtag</label>
                <input type="text" className="input" placeholder="#Mariage2026" {...register('hashtag')} />
              </div>
              <div>
                <label className="label flex items-center"><GlobeAltIcon className="h-4 w-4 mr-1" />Site web</label>
                <input type="text" className="input" placeholder="https://..." {...register('website')} />
              </div>
            </div>
          </div>
        </div>

        {/* ==================== Section 2: Programme ==================== */}
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-8">
          <h2 className="text-xl font-serif font-bold text-gray-900 flex items-center gap-2">
            <CalendarDaysIcon className="h-6 w-6 text-primary-500" />
            Programme du mariage
          </h2>

          {/* Mairie */}
          <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                <BuildingLibraryIcon className="h-5 w-5 text-white" />
              </div>
              <div><h3 className="font-bold text-blue-900">Mariage Civil</h3><p className="text-sm text-blue-600">Mairie / Commune</p></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="label text-sm">Date</label><input type="date" className="input bg-white" {...register('communeDate')} /></div>
              <div><label className="label text-sm">Heure</label><input type="time" className="input bg-white" {...register('communeTime')} /></div>
              <div><label className="label text-sm">Nom</label><input type="text" className="input bg-white" placeholder="Mairie de..." {...register('communeVenue')} /></div>
              <div><label className="label text-sm">Adresse</label><input type="text" className="input bg-white" {...register('communeAddress')} /></div>
            </div>
          </div>

          {/* Église */}
          <div className="bg-purple-50 rounded-xl p-6 border border-purple-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                <ChurchIcon className="h-5 w-5 text-white" />
              </div>
              <div><h3 className="font-bold text-purple-900">Mariage Religieux</h3><p className="text-sm text-purple-600">Église</p></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="label text-sm">Date</label><input type="date" className="input bg-white" {...register('egliseDate')} /></div>
              <div><label className="label text-sm">Heure</label><input type="time" className="input bg-white" {...register('egliseTime')} /></div>
              <div><label className="label text-sm">Nom</label><input type="text" className="input bg-white" placeholder="Église..." {...register('egliseVenue')} /></div>
              <div><label className="label text-sm">Adresse</label><input type="text" className="input bg-white" {...register('egliseAddress')} /></div>
            </div>
          </div>

          {/* Réception */}
          <div className="bg-pink-50 rounded-xl p-6 border border-pink-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center">
                <MusicalNoteIcon className="h-5 w-5 text-white" />
              </div>
              <div><h3 className="font-bold text-pink-900">Réception & Soirée</h3><p className="text-sm text-pink-600">Fête et célébration</p></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="label text-sm">Date</label><input type="date" className="input bg-white" {...register('receptionDate')} /></div>
              <div><label className="label text-sm">Heure début</label><input type="time" className="input bg-white" {...register('receptionStartTime')} /></div>
              <div><label className="label text-sm">Nom du lieu</label><input type="text" className="input bg-white" {...register('receptionVenue')} /></div>
              <div><label className="label text-sm">Adresse</label><input type="text" className="input bg-white" {...register('receptionAddress')} /></div>
            </div>
          </div>
        </div>

        {/* ==================== Section 3: Lieu principal ==================== */}
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-6">
          <h2 className="text-xl font-serif font-bold text-gray-900 flex items-center gap-2">
            <MapPinIcon className="h-6 w-6 text-primary-500" />
            Lieu principal
          </h2>
          <div>
            <label className="label">Nom du lieu *</label>
            <input type="text" className={`input ${errors.venueName ? 'input-error' : ''}`} {...register('venueName', { required: 'Requis' })} />
          </div>
          <div><label className="label">Adresse</label><input type="text" className="input" {...register('venueAddress')} /></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div><label className="label">Ville</label><input type="text" className="input" {...register('venueCity')} /></div>
            <div><label className="label">Pays</label><input type="text" className="input" {...register('venueCountry')} /></div>
          </div>
          <div><label className="label">URL Google Maps</label><input type="url" className="input" placeholder="https://maps.google.com/..." {...register('venueMapUrl')} /></div>
          <div><label className="label">Heure de la cérémonie</label><input type="time" className="input" {...register('ceremonyTime')} /></div>
        </div>

        {/* ==================== Section 4: Design & Background ==================== */}
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-6">
          <h2 className="text-xl font-serif font-bold text-gray-900 flex items-center gap-2">
            <SwatchIcon className="h-6 w-6 text-primary-500" />
            Design & Arrière-plan
          </h2>

          {/* Template Selection */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3">Template actuel</h3>
            {templates.length === 0 ? (
              <div className="text-center py-6 bg-gray-50 rounded-xl">
                <HeartIcon className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">Aucun template disponible</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {/* Option: No template */}
                <label className={`cursor-pointer rounded-xl border-2 overflow-hidden transition-all ${
                  !selectedTemplateId ? 'border-primary-600 ring-2 ring-primary-200' : 'border-gray-200 hover:border-gray-300'
                }`}>
                  <input type="radio" value="" className="hidden" {...register('templateId')} />
                  <div className="aspect-[3/4] bg-gray-100 flex items-center justify-center">
                    <div className="text-center text-gray-400">
                      <SwatchIcon className="h-8 w-8 mx-auto mb-2" />
                      <p className="text-xs">Sans template</p>
                    </div>
                  </div>
                  <div className="p-2">
                    <p className="font-medium text-sm text-gray-900">Aucun</p>
                    <p className="text-xs text-gray-500">Couleurs personnalisées</p>
                  </div>
                </label>
                {templates.map((template) => (
                  <label key={template.id} className={`cursor-pointer rounded-xl border-2 overflow-hidden transition-all ${
                    selectedTemplateId === template.id ? 'border-primary-600 ring-2 ring-primary-200' : 'border-gray-200 hover:border-gray-300'
                  }`}>
                    <input type="radio" value={template.id} className="hidden" {...register('templateId')} />
                    <div className="aspect-[3/4] bg-gradient-wedding flex items-center justify-center relative">
                      {template.thumbnail || template.previewImage ? (
                        <img src={template.thumbnail || template.previewImage} alt={template.name} className="w-full h-full object-cover" />
                      ) : (
                        <TemplatePreview template={template} />
                      )}
                      {template.isPremium && (
                        <span className="absolute top-2 right-2 bg-gradient-to-r from-gold-400 to-gold-500 text-white text-xs px-2 py-0.5 rounded-full flex items-center">
                          <StarSolidIcon className="h-3 w-3 mr-0.5" />
                          Premium
                        </span>
                      )}
                    </div>
                    <div className="p-2">
                      <p className="font-medium text-sm text-gray-900">{template.name}</p>
                      <p className="text-xs text-gray-500">{template.category}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Colors - Full customization */}
          <div className="border-t pt-6">
            <h3 className="font-medium text-gray-900 mb-4 flex items-center">
              <SwatchIcon className="h-5 w-5 mr-2 text-pink-500" />
              Personnalisation des couleurs
            </h3>
            <p className="text-sm text-gray-500 mb-4">Vos couleurs personnalisées sont prioritaires sur celles du template.</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              {/* Primary */}
              <div>
                <label className="label text-xs">Couleur principale</label>
                <div className="flex items-center gap-2">
                  <input type="color" className="w-10 h-10 rounded-lg cursor-pointer border-2 border-gray-200 p-0.5" {...register('primaryColor')} />
                  <input type="text" className="input flex-1 text-xs" {...register('primaryColor')} placeholder="#df6746" />
                </div>
              </div>
              {/* Secondary */}
              <div>
                <label className="label text-xs">Couleur secondaire</label>
                <div className="flex items-center gap-2">
                  <input type="color" className="w-10 h-10 rounded-lg cursor-pointer border-2 border-gray-200 p-0.5" {...register('secondaryColor')} />
                  <input type="text" className="input flex-1 text-xs" {...register('secondaryColor')} placeholder="#f2b5a3" />
                </div>
              </div>
              {/* Text color */}
              <div>
                <label className="label text-xs">Couleur du texte</label>
                <div className="flex items-center gap-2">
                  <input type="color" className="w-10 h-10 rounded-lg cursor-pointer border-2 border-gray-200 p-0.5" value={watchedTextColor} onChange={e => setValue('textColor', e.target.value)} />
                  <input type="text" className="input flex-1 text-xs" {...register('textColor')} placeholder="#1f2937" />
                </div>
              </div>
              {/* Background color */}
              <div>
                <label className="label text-xs">Couleur du fond</label>
                <div className="flex items-center gap-2">
                  <input type="color" className="w-10 h-10 rounded-lg cursor-pointer border-2 border-gray-200 p-0.5" value={watchedBgColor} onChange={e => setValue('bgColor', e.target.value)} />
                  <input type="text" className="input flex-1 text-xs" {...register('bgColor')} placeholder="#ffffff" />
                </div>
              </div>
            </div>

            {/* Live mini invitation preview */}
            <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <EyeIcon className="h-4 w-4" /> Aperçu en direct
                </p>
                {selectedTemplate && (
                  <button type="button" onClick={() => {
                    const tplConfig = selectedTemplate.config || {}
                    const tplColors = tplConfig.colors || selectedTemplate.colorScheme || {}
                    setValue('primaryColor', tplColors.primary || '#df6746')
                    setValue('secondaryColor', tplColors.secondary || '#f2b5a3')
                    setValue('textColor', tplColors.text || '')
                    setValue('bgColor', tplColors.background || '')
                  }} className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1">
                    <ArrowPathIcon className="h-3.5 w-3.5" /> Réinitialiser depuis le template
                  </button>
                )}
              </div>
              <div className="max-w-xs mx-auto rounded-xl overflow-hidden shadow-lg border border-gray-200" style={{ backgroundColor: watchedBgColor }}>
                {/* Header gradient band */}
                <div className="h-16 flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${watchedPrimaryColor} 0%, ${watchedSecondaryColor} 100%)` }}>
                  <span className="text-white text-sm font-serif font-bold tracking-wide drop-shadow">Mariage</span>
                </div>
                {/* Card content */}
                <div className="p-4 text-center space-y-2">
                  <p className="font-serif text-lg font-bold" style={{ color: watchedPrimaryColor }}>
                    {watch('brideName') || 'Marie'} <span style={{ color: watchedSecondaryColor }}>&</span> {watch('groomName') || 'Pierre'}
                  </p>
                  <p className="text-xs" style={{ color: watchedTextColor }}>
                    Nous avons le plaisir de vous inviter à célébrer notre union
                  </p>
                  <div className="flex items-center justify-center gap-2 text-xs" style={{ color: watchedTextColor }}>
                    <span className="w-8 h-px" style={{ backgroundColor: watchedSecondaryColor }}></span>
                    <span>📍 {watch('venueName') || 'Lieu de réception'}</span>
                    <span className="w-8 h-px" style={{ backgroundColor: watchedSecondaryColor }}></span>
                  </div>
                  <div className="inline-block px-3 py-1 rounded-full text-xs text-white font-medium" style={{ backgroundColor: watchedPrimaryColor }}>
                    Confirmer ma présence
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Background Type & Image */}
          <div className="border-t pt-6">
            <h3 className="font-medium text-gray-900 mb-4 flex items-center">
              <PhotoIcon className="h-5 w-5 mr-2 text-purple-500" />
              Image d'arrière-plan
            </h3>

            {selectedTemplate && selectedTemplate.allowBackgroundChange === false ? (
              <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center gap-2">
                <ExclamationTriangleIcon className="h-5 w-5 flex-shrink-0" />
                <p>Ce template ne permet pas de modifier l'arrière-plan. Le fond par défaut du template sera utilisé.</p>
              </div>
            ) : (
            <>
            <div className="grid grid-cols-3 gap-3 mb-4">
              {[
                { id: 'color', name: 'Couleur unie', icon: '🎨' },
                { id: 'gradient', name: 'Dégradé', icon: '🌈' },
                { id: 'image', name: 'Image', icon: '🖼️' }
              ].map(bg => (
                <button key={bg.id} type="button" onClick={() => setValue('backgroundType', bg.id)}
                  className={`p-3 rounded-lg border-2 text-center transition-all ${backgroundType === bg.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <span className="text-xl">{bg.icon}</span>
                  <p className="text-xs font-medium mt-1">{bg.name}</p>
                </button>
              ))}
            </div>

            {backgroundType === 'gradient' && (
              <div className="grid grid-cols-4 gap-3 mb-4">
                {GRADIENT_PRESETS.map((g, i) => (
                  <button key={i} type="button" onClick={() => setValue('backgroundGradient', g.value)}
                    className={`rounded-lg overflow-hidden border-2 transition-all ${watch('backgroundGradient') === g.value ? 'border-primary-500 ring-2 ring-primary-200' : 'border-gray-200'}`}>
                    <div className="h-16 w-full" style={{ background: g.value }} />
                    <p className="text-xs text-center py-1">{g.name}</p>
                  </button>
                ))}
              </div>
            )}

            {backgroundType === 'image' && (
              <div className="space-y-4">
                {/* Direct upload */}
                <div className="p-4 rounded-xl border-2 border-dashed border-purple-300 bg-purple-50/50">
                  <p className="text-sm font-medium text-purple-800 mb-2">📸 Votre propre image de fond</p>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => bgDirectRef.current?.click()}
                      className="btn-primary flex items-center text-sm bg-purple-600 hover:bg-purple-700">
                      <ArrowUpTrayIcon className="h-4 w-4 mr-1" /> Uploader une image
                    </button>
                    <input ref={bgDirectRef} type="file" accept="image/*" className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) uploadDirectBgMutation.mutate(file)
                      }} />
                  </div>
                  {uploadDirectBgMutation.isLoading && (
                    <p className="text-xs text-purple-600 mt-2 animate-pulse">Upload en cours...</p>
                  )}
                </div>

                {/* Gallery section */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Ou choisir dans la galerie :</p>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {BG_CATEGORIES.map(c => (
                      <button key={c.id} type="button" onClick={() => setBgCategory(c.id)}
                        className={`px-3 py-1 rounded-full text-xs font-medium ${bgCategory === c.id ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                        {c.name}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2 mb-3">
                    <button type="button" onClick={() => bgFileRef.current?.click()} className="btn-secondary flex items-center text-sm">
                      <ArrowUpTrayIcon className="h-4 w-4 mr-1" />Importer (galerie)
                    </button>
                    <button type="button" onClick={() => setShowBgUrlForm(!showBgUrlForm)} className="btn-secondary flex items-center text-sm">
                      <GlobeAltIcon className="h-4 w-4 mr-1" />URL
                    </button>
                    <input ref={bgFileRef} type="file" accept="image/*" className="hidden" onChange={handleBgUpload} />
                  </div>
                  {showBgUrlForm && (
                    <div className="flex gap-2 p-3 bg-gray-50 rounded-lg mb-3">
                      <input type="url" value={bgUrlInput} onChange={(e) => setBgUrlInput(e.target.value)} placeholder="https://..." className="input flex-1" />
                      <button type="button" onClick={() => addBgUrlMutation.mutate({ name: 'Image', url: bgUrlInput })} disabled={!bgUrlInput} className="btn-primary text-sm">Ajouter</button>
                    </div>
                  )}
                  <div className="grid grid-cols-3 md:grid-cols-4 gap-3 max-h-60 overflow-y-auto">
                    {backgrounds.map(bg => (
                      <button key={bg.id} type="button" onClick={() => setValue('backgroundImage', bg.url)}
                        className={`rounded-lg overflow-hidden border-2 transition-all ${watch('backgroundImage') === bg.url ? 'border-primary-500 ring-2 ring-primary-200' : 'border-gray-200'}`}>
                        <img src={bg.url} alt={bg.name} className="h-20 w-full object-cover" />
                        <p className="text-xs text-center py-1 truncate px-1">{bg.name}</p>
                      </button>
                    ))}
                    {backgrounds.length === 0 && (
                      <div className="col-span-full text-center py-8 text-gray-400">
                        <PhotoIcon className="h-8 w-8 mx-auto mb-2" /><p className="text-sm">Aucune image. Importez la vôtre !</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Opacity slider with visual preview */}
            {(backgroundType === 'image' || backgroundType === 'gradient') && (
              <div className="mt-4 space-y-3">
                <label className="label flex items-center gap-2">
                  <EyeIcon className="h-4 w-4 text-gray-500" />
                  Opacité de l'arrière-plan ({watchedBgOpacity}%)
                </label>
                <input type="range" min="10" max="100" step="5" className="w-full accent-primary-600"
                  {...register('backgroundOpacity')} />

                {/* Live opacity preview */}
                {(backgroundType === 'image' && watchedBgImage) && (
                  <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                    <p className="text-xs text-gray-500 px-3 py-1.5 bg-gray-50 border-b">Aperçu de l'opacité</p>
                    <div className="relative h-40 flex items-center justify-center">
                      <img src={watchedBgImage.startsWith('http') ? watchedBgImage : `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${watchedBgImage}`}
                        alt="Fond" className="absolute inset-0 w-full h-full object-cover"
                        style={{ opacity: watchedBgOpacity / 100 }} />
                      <div className="absolute inset-0" style={{ backgroundColor: watchedBgColor, opacity: 1 - (watchedBgOpacity / 100) }} />
                      <div className="relative z-10 text-center p-4">
                        <p className="font-serif text-lg font-bold" style={{ color: watchedPrimaryColor }}>
                          {watch('brideName') || 'Marie'} & {watch('groomName') || 'Pierre'}
                        </p>
                        <p className="text-sm mt-1" style={{ color: watchedTextColor }}>
                          Aperçu avec opacité à {watchedBgOpacity}%
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                {(backgroundType === 'gradient' && watch('backgroundGradient')) && (
                  <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                    <p className="text-xs text-gray-500 px-3 py-1.5 bg-gray-50 border-b">Aperçu du dégradé</p>
                    <div className="relative h-32 flex items-center justify-center"
                      style={{ background: watch('backgroundGradient'), opacity: watchedBgOpacity / 100 }}>
                      <p className="font-serif text-lg font-bold text-white drop-shadow-lg">
                        {watch('brideName') || 'Marie'} & {watch('groomName') || 'Pierre'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Remove background button */}
            {backgroundType === 'image' && watchedBgImage && (
              <button type="button" onClick={() => { setValue('backgroundImage', ''); setValue('backgroundType', 'color') }}
                className="mt-3 text-sm text-red-600 hover:text-red-700 flex items-center gap-1">
                <TrashIcon className="h-4 w-4" /> Supprimer l'image de fond
              </button>
            )}
            </>
            )}
          </div>
        </div>

        {/* ==================== Section 5: QR Code ==================== */}
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-6">
          <h2 className="text-xl font-serif font-bold text-gray-900 flex items-center gap-2">
            <QrCodeIcon className="h-6 w-6 text-primary-500" />
            QR Code
          </h2>

          <div>
            <h3 className="font-medium text-gray-900 mb-3">Style</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {QR_STYLES.map(style => (
                <label key={style.id} className={`cursor-pointer p-4 rounded-xl border-2 text-center transition-all ${watch('qrCodeStyle') === style.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <input type="radio" value={style.id} className="hidden" {...register('qrCodeStyle')} />
                  <div className="w-14 h-14 mx-auto mb-2 bg-gray-100 rounded-lg flex items-center justify-center">
                    <QrCodeIcon className="h-9 w-9 text-gray-700" />
                  </div>
                  <p className="text-sm font-medium">{style.name}</p>
                  <p className="text-xs text-gray-500">{style.desc}</p>
                </label>
              ))}
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-medium text-gray-900 mb-3">Couleurs</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <label className="label text-sm">Modules</label>
                <div className="flex items-center gap-2">
                  <input type="color" className="w-8 h-8 rounded cursor-pointer border-0" {...register('qrCodeColor')} />
                  <input type="text" className="input flex-1 text-sm" {...register('qrCodeColor')} />
                </div>
              </div>
              <div>
                <label className="label text-sm">Fond</label>
                <div className="flex items-center gap-2">
                  <input type="color" className="w-8 h-8 rounded cursor-pointer border-0" {...register('qrCodeBgColor')} />
                  <input type="text" className="input flex-1 text-sm" {...register('qrCodeBgColor')} />
                </div>
              </div>
              <div>
                <label className="label text-sm">Taille</label>
                <select className="input" {...register('qrCodeSize')}>
                  <option value="200">200px</option>
                  <option value="300">300px</option>
                  <option value="400">400px</option>
                  <option value="500">500px</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-center pt-4">
            <div className="p-6 rounded-2xl border-2 border-gray-200 inline-block" style={{ backgroundColor: watch('qrCodeBgColor') }}>
              <QrCodeIcon className="h-24 w-24 mx-auto" style={{ color: watch('qrCodeColor') }} />
              <p className="text-xs text-center text-gray-500 mt-2">Style: {QR_STYLES.find(s => s.id === watch('qrCodeStyle'))?.name}</p>
            </div>
          </div>
        </div>

        {/* ==================== Section 6: Print Service ==================== */}
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-6">
          <h2 className="text-xl font-serif font-bold text-gray-900 flex items-center gap-2">
            <PrinterIcon className="h-6 w-6 text-primary-500" />
            Service d'impression
          </h2>

          <div className="bg-gradient-to-r from-primary-50 to-amber-50 rounded-xl p-6 border border-primary-200">
            <label className="flex items-center cursor-pointer">
              <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-primary-600 mr-4" {...register('wantsPrintService')} />
              <div>
                <p className="font-semibold text-gray-900">Je souhaite faire imprimer mes invitations</p>
                <p className="text-sm text-gray-600">Notre équipe imprimera et livrera vos invitations</p>
              </div>
            </label>
          </div>

          {wantsPrint && (
            <div className="space-y-6">
              <div>
                <label className="label">Nombre d'exemplaires</label>
                <input type="number" min="10" max="1000" className="input w-40" {...register('printQuantity', { min: 10 })} />
              </div>

              <div>
                <label className="label">Type de papier</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {PAPER_TYPES.map(p => (
                    <label key={p.id} className={`cursor-pointer p-4 rounded-xl border-2 transition-all ${watch('printPaperType') === p.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200'}`}>
                      <input type="radio" value={p.id} className="hidden" {...register('printPaperType')} />
                      <div className="flex justify-between items-start">
                        <div><p className="font-medium">{p.name}</p><p className="text-xs text-gray-500 mt-1">{p.desc}</p></div>
                        <span className="text-xs font-semibold text-primary-600">{p.extra}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Finition</label>
                <div className="grid grid-cols-3 gap-3">
                  {PRINT_FINISHES.map(f => (
                    <label key={f.id} className={`cursor-pointer p-3 rounded-lg border-2 text-center transition-all ${watch('printFinish') === f.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200'}`}>
                      <input type="radio" value={f.id} className="hidden" {...register('printFinish')} />
                      <p className="font-medium text-sm">{f.name}</p><p className="text-xs text-gray-500">{f.desc}</p>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Format</label>
                <div className="grid grid-cols-3 gap-3">
                  {PRINT_SIZES.map(s => (
                    <label key={s.id} className={`cursor-pointer p-3 rounded-lg border-2 text-center transition-all ${watch('printSize') === s.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200'}`}>
                      <input type="radio" value={s.id} className="hidden" {...register('printSize')} />
                      <p className="font-medium text-sm">{s.name}</p><p className="text-xs text-gray-500">{s.desc}</p>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Instructions</label>
                <textarea className="input" rows={2} placeholder="Enveloppes, dorure..." {...register('printNotes')} />
              </div>
            </div>
          )}
        </div>

        {/* ==================== Section 7: Statut ==================== */}
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-6">
          <h2 className="text-xl font-serif font-bold text-gray-900">Statut</h2>
          <select className="input" {...register('status')}>
            <option value="DRAFT">Brouillon</option>
            <option value="ACTIVE">Actif</option>
            <option value="COMPLETED">Terminé</option>
            <option value="CANCELLED">Annulé</option>
          </select>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between bg-white rounded-xl shadow-lg p-6">
          <button type="button" onClick={handleDelete} className="btn-danger flex items-center" disabled={deleteMutation.isLoading}>
            <TrashIcon className="h-5 w-5 mr-2" />
            {deleteMutation.isLoading ? 'Suppression...' : 'Supprimer'}
          </button>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => navigate(`/weddings/${id}`)} className="btn-secondary">Annuler</button>
            <button type="submit" disabled={!isDirty || updateMutation.isLoading} className="btn-primary">
              {updateMutation.isLoading ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
