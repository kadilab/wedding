import { useState, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery } from 'react-query'
import { weddingAPI, templateAPI, backgroundAPI } from '../../services/api'
import toast from 'react-hot-toast'
import TemplatePreview from '../../components/templates/TemplatePreview'
import { 
  ArrowLeftIcon, 
  HeartIcon,
  BuildingLibraryIcon,
  MusicalNoteIcon,
  CalendarDaysIcon,
  MapPinIcon,
  PhotoIcon,
  QrCodeIcon,
  PrinterIcon,
  SparklesIcon,
  LinkIcon,
  ArrowUpTrayIcon,
  GlobeAltIcon,
  SwatchIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'

const ChurchIcon = ({ className }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M18 12.22V9l-5-2.5V5h1V3h-1V1h-2v2h-1v2h1v1.5L6 9v3.22l-2 1V22h8v-3c0-1.1.9-2 2-2s2 .9 2 2v3h8v-8.78l-2-1zM12 13.5c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z" />
  </svg>
)

const QR_STYLES = [
  { id: 'classic', name: 'Classique', desc: 'QR code standard' },
  { id: 'rounded', name: 'Arrondi', desc: 'Coins arrondis' },
  { id: 'dots', name: 'Points', desc: 'Modules circulaires' },
  { id: 'elegant', name: 'Élégant', desc: 'Style premium' }
]

const PAPER_TYPES = [
  { id: 'standard', name: 'Standard', desc: 'Papier couché 250g', extra: '0€' },
  { id: 'premium', name: 'Premium', desc: 'Papier texturé 300g', extra: '+0,50€/u' },
  { id: 'luxury', name: 'Luxe', desc: 'Papier coton 350g', extra: '+1,50€/u' }
]

const PRINT_FINISHES = [
  { id: 'mat', name: 'Mat', desc: 'Finition mate élégante' },
  { id: 'glossy', name: 'Brillant', desc: 'Finition brillante' },
  { id: 'satin', name: 'Satiné', desc: 'Finition satinée' }
]

const PRINT_SIZES = [
  { id: 'A6', name: 'A6 (10.5×14.8cm)', desc: 'Carte postale' },
  { id: 'A5', name: 'A5 (14.8×21cm)', desc: 'Format standard' },
  { id: 'custom', name: 'Personnalisé', desc: 'Sur mesure' }
]

const BG_CATEGORIES = [
  { id: 'all', name: 'Tous' },
  { id: 'floral', name: 'Floral' },
  { id: 'geometric', name: 'Géométrique' },
  { id: 'watercolor', name: 'Aquarelle' },
  { id: 'minimal', name: 'Minimaliste' },
  { id: 'texture', name: 'Texture' },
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

// Map field names to step numbers for error navigation
const FIELD_TO_STEP = {
  brideName: 1,
  groomName: 1,
  weddingDate: 1,
  customMessage: 1,
  dressCode: 1,
  eventTheme: 1,
  rsvpDeadline: 1,
  additionalInfo: 1,
  instagram: 1,
  hashtag: 1,
  website: 1,
  communeDate: 2,
  communeTime: 2,
  communeVenue: 2,
  communeAddress: 2,
  egliseDate: 2,
  egliseTime: 2,
  egliseVenue: 2,
  egliseAddress: 2,
  receptionDate: 2,
  receptionStartTime: 2,
  receptionVenue: 2,
  receptionAddress: 2,
  venueName: 3,
  venueAddress: 3,
  venueCity: 3,
  venueCountry: 3,
  venueMapUrl: 3,
  ceremonyTime: 3,
  templateId: 4,
  primaryColor: 4,
  secondaryColor: 4,
  backgroundImage: 4,
  backgroundType: 4,
  backgroundGradient: 4,
  backgroundOpacity: 4,
  qrCodeStyle: 5,
  qrCodeColor: 5,
  qrCodeBgColor: 5,
  qrCodeSize: 5,
  printQuantity: 6,
  printPaperType: 6,
  printFinish: 6,
  printSize: 6,
  printNotes: 6
}

export default function WeddingCreate() {
  const [step, setStep] = useState(1)
  const [bgCategory, setBgCategory] = useState('all')
  const [bgUrlInput, setBgUrlInput] = useState('')
  const [showBgUrlForm, setShowBgUrlForm] = useState(false)
  const [serverErrors, setServerErrors] = useState([])
  const bgFileRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()
  const preselectedTemplateId = location.state?.templateId

  const { data: templatesData } = useQuery('templates', () => templateAPI.getAll())
  const templates = templatesData?.data?.templates || []

  const { data: bgData, refetch: refetchBgs } = useQuery(
    ['backgrounds', bgCategory],
    () => backgroundAPI.getAll({ category: bgCategory === 'all' ? undefined : bgCategory }),
    { enabled: step === 4 }
  )
  const backgrounds = bgData?.data?.backgrounds || []

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: {
      primaryColor: '#df6746',
      secondaryColor: '#f2b5a3',
      templateId: preselectedTemplateId || '',
      backgroundType: 'color',
      backgroundOpacity: 100,
      qrCodeStyle: 'classic',
      qrCodeColor: '#000000',
      qrCodeBgColor: '#FFFFFF',
      qrCodeSize: 300,
      wantsPrintService: false,
      printPaperType: 'premium',
      printFinish: 'mat',
      printSize: 'A5',
      printQuantity: 50
    }
  })

  const createMutation = useMutation(
    (data) => weddingAPI.create(data),
    {
      onSuccess: (response) => {
        setServerErrors([])
        toast.success('Mariage créé avec succès !')
        navigate(`/weddings/${response.data.wedding.id}`)
      },
      onError: (error) => {
        const responseData = error.response?.data
        if (responseData?.details && Array.isArray(responseData.details)) {
          // Server validation errors with details
          setServerErrors(responseData.details)
          const firstError = responseData.details[0]
          if (firstError?.field) {
            const targetStep = FIELD_TO_STEP[firstError.field]
            if (targetStep && targetStep !== step) {
              setStep(targetStep)
              toast.error(`Erreur à l'étape ${targetStep}: ${firstError.message}`)
            } else {
              toast.error(firstError.message)
            }
          } else {
            toast.error(responseData.error || 'Erreur de validation')
          }
        } else {
          setServerErrors([])
          toast.error(responseData?.error || 'Erreur lors de la création')
        }
      }
    }
  )

  const uploadBgMutation = useMutation(
    (file) => backgroundAPI.upload(file),
    {
      onSuccess: (response) => {
        toast.success('Arrière-plan uploadé')
        // Auto-select the uploaded image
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
        // Auto-select the added image
        if (response.data?.background?.url) {
          setValue('backgroundImage', response.data.background.url)
        }
        setBgUrlInput('')
        setShowBgUrlForm(false)
        refetchBgs()
      }
    }
  )

  const cleanValue = (val) => (val === '' || val === undefined) ? null : val

  const onSubmit = (data) => {
    const formattedData = {
      brideName: data.brideName,
      groomName: data.groomName,
      weddingDate: new Date(data.weddingDate).toISOString(),
      ceremonyTime: cleanValue(data.ceremonyTime),
      venueName: data.venueName,
      venueAddress: cleanValue(data.venueAddress),
      venueCity: cleanValue(data.venueCity),
      venueCountry: cleanValue(data.venueCountry),
      venueMapUrl: cleanValue(data.venueMapUrl),
      templateId: cleanValue(data.templateId),
      primaryColor: data.primaryColor,
      secondaryColor: data.secondaryColor,
      customMessage: cleanValue(data.customMessage),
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
      // Extra personalization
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
    createMutation.mutate(formattedData)
  }

  const selectedTemplateId = watch('templateId')
  const backgroundType = watch('backgroundType')
  const wantsPrint = watch('wantsPrintService')
  const totalSteps = 6

  const STEPS = [
    { num: 1, label: 'Mariés' },
    { num: 2, label: 'Programme' },
    { num: 3, label: 'Lieu' },
    { num: 4, label: 'Design' },
    { num: 5, label: 'QR & Options' },
    { num: 6, label: 'Impression' }
  ]

  // Helper to check if a field has a server error
  const getServerError = (fieldName) => serverErrors.find(e => e.field === fieldName)
  
  // Check if a step has server errors
  const stepHasErrors = (stepNum) => serverErrors.some(e => FIELD_TO_STEP[e.field] === stepNum)

  const handleBgUpload = (e) => {
    const file = e.target.files?.[0]
    if (file) uploadBgMutation.mutate(file)
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button onClick={() => navigate('/weddings')} className="flex items-center text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeftIcon className="h-5 w-5 mr-1" /> Retour
        </button>
        <h1 className="text-3xl font-serif font-bold text-gray-900">Créer un nouveau mariage</h1>
        <p className="text-gray-600 mt-1">Remplissez les informations de votre événement</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-8 overflow-x-auto pb-2">
        {STEPS.map((s, idx) => (
          <div key={s.num} className="flex items-center">
            <div className="flex flex-col items-center relative">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-medium text-sm transition-colors ${
                stepHasErrors(s.num) 
                  ? 'bg-red-500 text-white ring-2 ring-red-200' 
                  : step >= s.num ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                {stepHasErrors(s.num) ? '!' : s.num}
              </div>
              <span className={`text-xs mt-1 whitespace-nowrap ${
                stepHasErrors(s.num) ? 'text-red-600 font-medium' : step >= s.num ? 'text-primary-600' : 'text-gray-400'
              }`}>
                {s.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div className={`w-10 h-1 mx-1 mb-4 ${step > s.num ? 'bg-primary-600' : 'bg-gray-200'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Error Summary */}
      {serverErrors.length > 0 && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-start">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-500 mr-3 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="text-sm font-medium text-red-800">Erreur de validation</h3>
              <ul className="mt-2 space-y-1">
                {serverErrors.map((err, idx) => (
                  <li key={idx} className="text-sm text-red-700 flex items-center justify-between">
                    <span>
                      <strong className="capitalize">{err.field}</strong>: {err.message}
                    </span>
                    {FIELD_TO_STEP[err.field] && FIELD_TO_STEP[err.field] !== step && (
                      <button
                        type="button"
                        onClick={() => setStep(FIELD_TO_STEP[err.field])}
                        className="ml-2 text-xs text-red-600 underline hover:text-red-800"
                      >
                        Aller à l'étape {FIELD_TO_STEP[err.field]}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => setServerErrors([])}
              className="ml-2 text-red-500 hover:text-red-700"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="bg-white rounded-xl shadow-lg p-8">
          
          {/* ===================== STEP 1: Mariés ===================== */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-serif font-bold text-gray-900 mb-6 flex items-center">
                <HeartIcon className="h-6 w-6 mr-2 text-primary-500" />
                Informations des mariés
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="label">Prénom de la mariée *</label>
                  <input type="text" className={`input ${errors.brideName || getServerError('brideName') ? 'input-error' : ''}`} placeholder="Sophie" {...register('brideName', { required: 'Ce champ est requis' })} />
                  {(errors.brideName || getServerError('brideName')) && (
                    <p className="mt-1 text-sm text-red-600">{errors.brideName?.message || getServerError('brideName')?.message}</p>
                  )}
                </div>
                <div>
                  <label className="label">Prénom du marié *</label>
                  <input type="text" className={`input ${errors.groomName || getServerError('groomName') ? 'input-error' : ''}`} placeholder="Thomas" {...register('groomName', { required: 'Ce champ est requis' })} />
                  {(errors.groomName || getServerError('groomName')) && (
                    <p className="mt-1 text-sm text-red-600">{errors.groomName?.message || getServerError('groomName')?.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="label">Date principale du mariage *</label>
                <input type="date" className={`input ${errors.weddingDate || getServerError('weddingDate') ? 'input-error' : ''}`} {...register('weddingDate', { required: 'Ce champ est requis' })} />
                {(errors.weddingDate || getServerError('weddingDate')) && (
                  <p className="mt-1 text-sm text-red-600">{errors.weddingDate?.message || getServerError('weddingDate')?.message}</p>
                )}
              </div>

              <div>
                <label className="label">Message personnalisé</label>
                <textarea className="input" rows={3} placeholder="Nous avons le plaisir de vous inviter à célébrer notre union..." {...register('customMessage')} />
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
                    <input type="text" className="input" placeholder="Tenue de soirée, Cocktail..." {...register('dressCode')} />
                  </div>
                  <div>
                    <label className="label">Thème de l'événement</label>
                    <input type="text" className="input" placeholder="Champêtre, Bohème, Vintage..." {...register('eventTheme')} />
                  </div>
                  <div>
                    <label className="label">Date limite RSVP</label>
                    <input type="date" className="input" {...register('rsvpDeadline')} />
                  </div>
                </div>
                <div>
                  <label className="label">Informations supplémentaires</label>
                  <textarea className="input" rows={2} placeholder="Parking disponible, allergies alimentaires à signaler..." {...register('additionalInfo')} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="label flex items-center"><LinkIcon className="h-4 w-4 mr-1" />Instagram</label>
                    <input type="text" className="input" placeholder="@votremariage" {...register('instagram')} />
                  </div>
                  <div>
                    <label className="label">#Hashtag</label>
                    <input type="text" className="input" placeholder="#SophieEtThomas2026" {...register('hashtag')} />
                  </div>
                  <div>
                    <label className="label flex items-center"><GlobeAltIcon className="h-4 w-4 mr-1" />Site web</label>
                    <input type="text" className="input" placeholder="https://notre-mariage.com" {...register('website')} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===================== STEP 2: Programme ===================== */}
          {step === 2 && (
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-serif font-bold text-gray-900 mb-2 flex items-center">
                  <CalendarDaysIcon className="h-6 w-6 mr-2 text-primary-500" />
                  Programme du mariage
                </h2>
                <p className="text-gray-600">Définissez les différentes étapes de votre journée</p>
              </div>

              {/* Mairie */}
              <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                    <BuildingLibraryIcon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Mariage Civil (Mairie)</h3>
                    <p className="text-sm text-gray-600">Cérémonie à la commune</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="label text-sm">Date</label><input type="date" className="input" {...register('communeDate')} /></div>
                  <div><label className="label text-sm">Heure</label><input type="time" className="input" {...register('communeTime')} /></div>
                  <div><label className="label text-sm">Nom de la mairie</label><input type="text" className="input" placeholder="Mairie de Paris 8ème" {...register('communeVenue')} /></div>
                  <div><label className="label text-sm">Adresse</label><input type="text" className="input" placeholder="3 Rue de Lisbonne, 75008 Paris" {...register('communeAddress')} /></div>
                </div>
              </div>

              {/* Église */}
              <div className="bg-purple-50 rounded-xl p-6 border border-purple-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                    <ChurchIcon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Mariage Religieux (Église)</h3>
                    <p className="text-sm text-gray-600">Cérémonie religieuse</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="label text-sm">Date</label><input type="date" className="input" {...register('egliseDate')} /></div>
                  <div><label className="label text-sm">Heure</label><input type="time" className="input" {...register('egliseTime')} /></div>
                  <div><label className="label text-sm">Nom de l'église</label><input type="text" className="input" placeholder="Église Saint-Augustin" {...register('egliseVenue')} /></div>
                  <div><label className="label text-sm">Adresse</label><input type="text" className="input" placeholder="46 Bd Malesherbes, 75008 Paris" {...register('egliseAddress')} /></div>
                </div>
              </div>

              {/* Réception */}
              <div className="bg-pink-50 rounded-xl p-6 border border-pink-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center">
                    <MusicalNoteIcon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Réception & Soirée Dansante</h3>
                    <p className="text-sm text-gray-600">Fête et célébration</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="label text-sm">Date</label><input type="date" className="input" {...register('receptionDate')} /></div>
                  <div><label className="label text-sm">Heure de début</label><input type="time" className="input" {...register('receptionStartTime')} /></div>
                  <div><label className="label text-sm">Nom du lieu</label><input type="text" className="input" placeholder="Château de Versailles" {...register('receptionVenue')} /></div>
                  <div><label className="label text-sm">Adresse</label><input type="text" className="input" placeholder="Place d'Armes, 78000 Versailles" {...register('receptionAddress')} /></div>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-sm text-amber-800">
                  <strong>💡 Astuce :</strong> Seules les étapes renseignées apparaîtront sur vos invitations.
                </p>
              </div>
            </div>
          )}

          {/* ===================== STEP 3: Lieu ===================== */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-serif font-bold text-gray-900 mb-2 flex items-center">
                  <MapPinIcon className="h-6 w-6 mr-2 text-primary-500" />
                  Lieu principal
                </h2>
                <p className="text-gray-600">Lieu affiché par défaut si aucun programme renseigné</p>
              </div>

              <div>
                <label className="label">Nom du lieu *</label>
                <input type="text" className={`input ${errors.venueName || getServerError('venueName') ? 'input-error' : ''}`} placeholder="Château de Versailles" {...register('venueName', { required: 'Ce champ est requis' })} />
                {(errors.venueName || getServerError('venueName')) && (
                  <p className="mt-1 text-sm text-red-600">{errors.venueName?.message || getServerError('venueName')?.message}</p>
                )}
              </div>
              <div><label className="label">Adresse</label><input type="text" className="input" placeholder="1 Avenue du Château" {...register('venueAddress')} /></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div><label className="label">Ville</label><input type="text" className="input" placeholder="Paris" {...register('venueCity')} /></div>
                <div><label className="label">Pays</label><input type="text" className="input" placeholder="France" {...register('venueCountry')} /></div>
              </div>
              <div>
                <label className="label">Lien Google Maps</label>
                <input type="url" className="input" placeholder="https://goo.gl/maps/..." {...register('venueMapUrl')} />
              </div>
              <div>
                <label className="label">Heure de la cérémonie</label>
                <input type="time" className="input" {...register('ceremonyTime')} />
              </div>
            </div>
          )}

          {/* ===================== STEP 4: Design ===================== */}
          {step === 4 && (
            <div className="space-y-6">
              <h2 className="text-xl font-serif font-bold text-gray-900 mb-6 flex items-center">
                <SwatchIcon className="h-6 w-6 mr-2 text-primary-500" />
                Design & Arrière-plan
              </h2>

              {/* Template Selection */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Choisir un template</h3>
                {templates.length === 0 ? (
                  <div className="text-center py-6 bg-gray-50 rounded-xl">
                    <HeartIcon className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">Aucun template disponible</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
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
                            <span className="absolute top-2 right-2 bg-gold-500 text-white text-xs px-2 py-0.5 rounded-full">Premium</span>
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

              {/* Colors */}
              <div className="border-t pt-6">
                <h3 className="font-medium text-gray-900 mb-4">Couleurs</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="label">Couleur principale</label>
                    <div className="flex items-center gap-3">
                      <input type="color" className="w-10 h-10 rounded-lg cursor-pointer border-0" {...register('primaryColor')} />
                      <input type="text" className="input flex-1" {...register('primaryColor')} />
                    </div>
                  </div>
                  <div>
                    <label className="label">Couleur secondaire</label>
                    <div className="flex items-center gap-3">
                      <input type="color" className="w-10 h-10 rounded-lg cursor-pointer border-0" {...register('secondaryColor')} />
                      <input type="text" className="input flex-1" {...register('secondaryColor')} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Background Type */}
              <div className="border-t pt-6">
                <h3 className="font-medium text-gray-900 mb-4 flex items-center">
                  <PhotoIcon className="h-5 w-5 mr-2 text-purple-500" />
                  Arrière-plan de l'invitation
                </h3>

                <div className="grid grid-cols-3 gap-3 mb-4">
                  {[
                    { id: 'color', name: 'Couleur unie', icon: '🎨' },
                    { id: 'gradient', name: 'Dégradé', icon: '🌈' },
                    { id: 'image', name: 'Image', icon: '🖼️' }
                  ].map(bg => (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => setValue('backgroundType', bg.id)}
                      className={`p-3 rounded-lg border-2 text-center transition-all ${
                        backgroundType === bg.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span className="text-xl">{bg.icon}</span>
                      <p className="text-xs font-medium mt-1">{bg.name}</p>
                    </button>
                  ))}
                </div>

                {/* Gradient Presets */}
                {backgroundType === 'gradient' && (
                  <div className="grid grid-cols-4 gap-3 mb-4">
                    {GRADIENT_PRESETS.map((g, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setValue('backgroundGradient', g.value)}
                        className={`rounded-lg overflow-hidden border-2 transition-all ${
                          watch('backgroundGradient') === g.value ? 'border-primary-500 ring-2 ring-primary-200' : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="h-16 w-full" style={{ background: g.value }} />
                        <p className="text-xs text-center py-1">{g.name}</p>
                      </button>
                    ))}
                  </div>
                )}

                {/* Image Background */}
                {backgroundType === 'image' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {BG_CATEGORIES.map(cat => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setBgCategory(cat.id)}
                          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                            bgCategory === cat.id ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {cat.name}
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <button type="button" onClick={() => bgFileRef.current?.click()} className="btn-secondary flex items-center text-sm">
                        <ArrowUpTrayIcon className="h-4 w-4 mr-1" />Importer localement
                      </button>
                      <button type="button" onClick={() => setShowBgUrlForm(!showBgUrlForm)} className="btn-secondary flex items-center text-sm">
                        <GlobeAltIcon className="h-4 w-4 mr-1" />Depuis une URL
                      </button>
                      <input ref={bgFileRef} type="file" accept="image/*" className="hidden" onChange={handleBgUpload} />
                    </div>

                    {showBgUrlForm && (
                      <div className="flex gap-2 p-3 bg-gray-50 rounded-lg">
                        <input type="url" value={bgUrlInput} onChange={(e) => setBgUrlInput(e.target.value)} placeholder="https://exemple.com/image.jpg" className="input flex-1" />
                        <button type="button" onClick={() => addBgUrlMutation.mutate({ name: 'Image en ligne', url: bgUrlInput })} disabled={!bgUrlInput} className="btn-primary text-sm">
                          Ajouter
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-3 md:grid-cols-4 gap-3 max-h-60 overflow-y-auto">
                      {backgrounds.map(bg => (
                        <button
                          key={bg.id}
                          type="button"
                          onClick={() => setValue('backgroundImage', bg.url)}
                          className={`rounded-lg overflow-hidden border-2 transition-all ${
                            watch('backgroundImage') === bg.url ? 'border-primary-500 ring-2 ring-primary-200' : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <img src={bg.url} alt={bg.name} className="h-20 w-full object-cover" />
                          <p className="text-xs text-center py-1 truncate px-1">{bg.name}</p>
                        </button>
                      ))}
                      {backgrounds.length === 0 && (
                        <div className="col-span-full text-center py-8 text-gray-400">
                          <PhotoIcon className="h-8 w-8 mx-auto mb-2" />
                          <p className="text-sm">Aucune image. Importez la vôtre !</p>
                        </div>
                      )}
                    </div>
                    
                    {/* Preview of selected background */}
                    {watch('backgroundImage') && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs font-medium text-gray-600 mb-2">Arrière-plan sélectionné:</p>
                        <div className="flex items-center gap-3">
                          <img 
                            src={watch('backgroundImage')} 
                            alt="Arrière-plan sélectionné" 
                            className="h-16 w-24 object-cover rounded border"
                          />
                          <span className="text-xs text-gray-500 truncate flex-1">{watch('backgroundImage')}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {backgroundType !== 'color' && (
                  <div className="mt-4">
                    <label className="label">Opacité ({watch('backgroundOpacity')}%)</label>
                    <input type="range" min="10" max="100" className="w-full accent-primary-600" {...register('backgroundOpacity')} />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===================== STEP 5: QR Code ===================== */}
          {step === 5 && (
            <div className="space-y-6">
              <h2 className="text-xl font-serif font-bold text-gray-900 mb-6 flex items-center">
                <QrCodeIcon className="h-6 w-6 mr-2 text-primary-500" />
                QR Code & Options
              </h2>

              <div>
                <h3 className="font-medium text-gray-900 mb-3">Style du QR Code</h3>
                <p className="text-sm text-gray-500 mb-4">Le QR code permet à vos invités d'accéder à l'invitation et de confirmer leur présence</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {QR_STYLES.map(style => (
                    <label
                      key={style.id}
                      className={`cursor-pointer p-4 rounded-xl border-2 text-center transition-all ${
                        watch('qrCodeStyle') === style.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input type="radio" value={style.id} className="hidden" {...register('qrCodeStyle')} />
                      <div className="w-16 h-16 mx-auto mb-2 bg-gray-100 rounded-lg flex items-center justify-center">
                        <QrCodeIcon className="h-10 w-10 text-gray-700" />
                      </div>
                      <p className="text-sm font-medium">{style.name}</p>
                      <p className="text-xs text-gray-500 mt-1">{style.desc}</p>
                    </label>
                  ))}
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-medium text-gray-900 mb-3">Couleurs du QR Code</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <label className="label text-sm">Couleur des modules</label>
                    <div className="flex items-center gap-2">
                      <input type="color" className="w-8 h-8 rounded cursor-pointer border-0" {...register('qrCodeColor')} />
                      <input type="text" className="input flex-1 text-sm" {...register('qrCodeColor')} />
                    </div>
                  </div>
                  <div>
                    <label className="label text-sm">Couleur de fond</label>
                    <div className="flex items-center gap-2">
                      <input type="color" className="w-8 h-8 rounded cursor-pointer border-0" {...register('qrCodeBgColor')} />
                      <input type="text" className="input flex-1 text-sm" {...register('qrCodeBgColor')} />
                    </div>
                  </div>
                  <div>
                    <label className="label text-sm">Taille (px)</label>
                    <select className="input" {...register('qrCodeSize')}>
                      <option value="200">200px (compact)</option>
                      <option value="300">300px (standard)</option>
                      <option value="400">400px (grand)</option>
                      <option value="500">500px (très grand)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* QR Preview */}
              <div className="border-t pt-6">
                <h3 className="font-medium text-gray-900 mb-3">Aperçu</h3>
                <div className="flex justify-center">
                  <div className="p-6 rounded-2xl border-2 border-gray-200 inline-block" style={{ backgroundColor: watch('qrCodeBgColor') }}>
                    <div className="flex flex-col items-center">
                      <QrCodeIcon className="h-28 w-28" style={{ color: watch('qrCodeColor') }} />
                      <p className="text-xs text-gray-500 mt-3">Aperçu approximatif</p>
                      <p className="text-xs text-gray-400 mt-1">Style: {QR_STYLES.find(s => s.id === watch('qrCodeStyle'))?.name}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===================== STEP 6: Print Service ===================== */}
          {step === 6 && (
            <div className="space-y-6">
              <h2 className="text-xl font-serif font-bold text-gray-900 mb-2 flex items-center">
                <PrinterIcon className="h-6 w-6 mr-2 text-primary-500" />
                Service d'impression
              </h2>
              <p className="text-gray-600">Nous pouvons imprimer et livrer vos invitations sur papier de qualité professionnelle</p>

              <div className="bg-gradient-to-r from-primary-50 to-amber-50 rounded-xl p-6 border border-primary-200">
                <label className="flex items-center cursor-pointer">
                  <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-primary-600 mr-4" {...register('wantsPrintService')} />
                  <div>
                    <p className="font-semibold text-gray-900">Oui, je souhaite faire imprimer mes invitations</p>
                    <p className="text-sm text-gray-600">Notre équipe imprimera et livrera vos invitations chez vous</p>
                  </div>
                </label>
              </div>

              {wantsPrint && (
                <div className="space-y-6 animate-fadeIn">
                  <div>
                    <label className="label">Nombre d'exemplaires (min. 10)</label>
                    <input type="number" min="10" max="1000" className="input w-40" {...register('printQuantity', { min: 10 })} />
                  </div>

                  <div>
                    <label className="label">Type de papier</label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {PAPER_TYPES.map(paper => (
                        <label key={paper.id} className={`cursor-pointer p-4 rounded-xl border-2 transition-all ${
                          watch('printPaperType') === paper.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                        }`}>
                          <input type="radio" value={paper.id} className="hidden" {...register('printPaperType')} />
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium text-gray-900">{paper.name}</p>
                              <p className="text-xs text-gray-500 mt-1">{paper.desc}</p>
                            </div>
                            <span className="text-xs font-semibold text-primary-600">{paper.extra}</span>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="label">Finition</label>
                    <div className="grid grid-cols-3 gap-3">
                      {PRINT_FINISHES.map(finish => (
                        <label key={finish.id} className={`cursor-pointer p-3 rounded-lg border-2 text-center transition-all ${
                          watch('printFinish') === finish.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                        }`}>
                          <input type="radio" value={finish.id} className="hidden" {...register('printFinish')} />
                          <p className="font-medium text-sm">{finish.name}</p>
                          <p className="text-xs text-gray-500">{finish.desc}</p>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="label">Format</label>
                    <div className="grid grid-cols-3 gap-3">
                      {PRINT_SIZES.map(size => (
                        <label key={size.id} className={`cursor-pointer p-3 rounded-lg border-2 text-center transition-all ${
                          watch('printSize') === size.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                        }`}>
                          <input type="radio" value={size.id} className="hidden" {...register('printSize')} />
                          <p className="font-medium text-sm">{size.name}</p>
                          <p className="text-xs text-gray-500">{size.desc}</p>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="label">Instructions spéciales</label>
                    <textarea className="input" rows={3} placeholder="Ex: Inclure des enveloppes, finition dorée sur le texte..." {...register('printNotes')} />
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-800">
                      <strong>📋 Info :</strong> Un devis sera calculé après la création. Réductions : -10% dès 50 ex., -15% dès 100 ex., -20% dès 200 ex.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t">
            {step > 1 ? (
              <button type="button" onClick={() => setStep(step - 1)} className="btn-secondary">Précédent</button>
            ) : <div />}

            {step < totalSteps ? (
              <button type="button" onClick={() => setStep(step + 1)} className="btn-primary">Suivant</button>
            ) : (
              <button type="submit" disabled={createMutation.isLoading} className="btn-primary">
                {createMutation.isLoading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Création...
                  </span>
                ) : 'Créer le mariage'}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  )
}
