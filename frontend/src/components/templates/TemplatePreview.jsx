import {
  HeartIcon,
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  BuildingLibraryIcon,
  MusicalNoteIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline'

const ChurchIcon = ({ className, style }) => (
  <svg className={className} style={style} fill="currentColor" viewBox="0 0 24 24">
    <path d="M18 12.22V9l-5-2.5V5h1V3h-1V1h-2v2h-1v2h1v1.5L6 9v3.22l-2 1V22h8v-3c0-1.1.9-2 2-2s2 .9 2 2v3h8v-8.78l-2-1zM12 13.5c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z" />
  </svg>
)

/**
 * TemplatePreview — faithful mini replica of InvitationView.jsx
 * Used in template cards, selection views, and the admin template gallery.
 */
export default function TemplatePreview({ template, className = '' }) {
  const config = template?.config || {}

  // Parse colorScheme if it's a string
  let colorScheme = template?.colorScheme || {}
  if (typeof colorScheme === 'string') {
    try { colorScheme = JSON.parse(colorScheme) } catch { colorScheme = {} }
  }

  const colors = { ...colorScheme, ...(config.colors || {}) }
  const primaryColor = colors.primary || '#df6746'
  const secondaryColor = colors.secondary || '#f2b5a3'
  const accentColor = colors.accent || colors.background || '#ffffff'
  const textColor = colors.text || '#1f2937'

  const headingFont = config.fonts?.heading || 'Playfair Display, serif'
  const bodyFont = config.fonts?.body || 'Inter, sans-serif'
  const scriptFont = config.fonts?.script || headingFont

  const layout = config.layout || 'classic'
  const decoration = config.decoration || 'none'
  const program = config.program || { enabled: true, style: 'cards', communeColor: '#3B82F6', egliseColor: '#8B5CF6', receptionColor: '#EC4899', showIcons: true, showDates: true }
  const borderStyle = config.borderStyle || 'none'
  const spacing = config.spacing || 'normal'

  // Decorative elements
  const renderDecoration = () => {
    switch (decoration) {
      case 'floral-top':
        return <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 text-lg z-20">🌸</div>
      case 'floral-frame':
        return <>
          <div className="absolute top-1 left-1 text-[10px] z-20">🌺</div>
          <div className="absolute top-1 right-1 text-[10px] z-20 -scale-x-100">🌺</div>
          <div className="absolute bottom-1 left-1 text-[10px] z-20 -scale-y-100">🌺</div>
          <div className="absolute bottom-1 right-1 text-[10px] z-20 scale-x-[-1] scale-y-[-1]">🌺</div>
        </>
      case 'gold-corners':
        return <>
          <div className="absolute top-1 left-1 text-[8px] z-20" style={{ color: secondaryColor }}>✦</div>
          <div className="absolute top-1 right-1 text-[8px] z-20" style={{ color: secondaryColor }}>✦</div>
          <div className="absolute bottom-1 left-1 text-[8px] z-20" style={{ color: secondaryColor }}>✦</div>
          <div className="absolute bottom-1 right-1 text-[8px] z-20" style={{ color: secondaryColor }}>✦</div>
        </>
      case 'hearts':
        return <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20">
          <HeartIcon className="h-3 w-3" style={{ color: primaryColor }} />
        </div>
      case 'leaves':
        return <>
          <div className="absolute top-1 left-1 text-[10px] opacity-60 z-20">🌿</div>
          <div className="absolute top-1 right-1 text-[10px] opacity-60 -scale-x-100 z-20">🌿</div>
        </>
      case 'geometric':
        return <>
          <div className="absolute top-1 left-1 text-[8px] z-20" style={{ color: primaryColor }}>◇</div>
          <div className="absolute top-1 right-1 text-[8px] z-20" style={{ color: primaryColor }}>◇</div>
        </>
      case 'mandala':
        return <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[10px] z-20" style={{ color: primaryColor }}>❋</div>
      default:
        return null
    }
  }

  const borderClass = {
    none: '',
    simple: 'border',
    double: 'border-2 border-double',
    ornate: 'border-2 border-double shadow-sm',
    gold: 'border-2 border-double shadow-md'
  }[borderStyle] || ''

  return (
    <div
      className={`w-full h-full overflow-hidden relative ${className}`}
      style={{
        background: `linear-gradient(135deg, rgba(253,242,248,0.5), rgba(255,255,255,0.8), rgba(254,249,195,0.3))`,
        fontFamily: bodyFont
      }}
    >
      {/* Background decorative circles — matches InvitationView */}
      <div className="absolute top-0 left-0 w-16 h-16 rounded-full -translate-x-1/2 -translate-y-1/2 opacity-30" style={{ backgroundColor: primaryColor }} />
      <div className="absolute bottom-0 right-0 w-24 h-24 rounded-full translate-x-1/2 translate-y-1/2 opacity-30" style={{ backgroundColor: secondaryColor }} />

      {/* Main card */}
      <div
        className={`relative w-full h-full flex flex-col rounded-lg overflow-hidden ${borderClass}`}
        style={{
          borderColor: borderStyle !== 'none' ? primaryColor : 'transparent',
          backgroundColor: `${accentColor}e6`
        }}
      >
        {renderDecoration()}

        {/* ===== HEADER with gradient — matches InvitationView header ===== */}
        <div
          className="relative flex-shrink-0"
          style={{
            height: '30%',
            background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`
          }}
        >
          <div className="absolute inset-0 bg-black/15" />
          <div className="absolute inset-0 flex items-center justify-center">
            <HeartIcon className="h-8 w-8 text-white/50" />
          </div>
        </div>

        {/* ===== CONTENT — faithfully mirrors InvitationView body ===== */}
        <div className="flex-1 flex flex-col items-center justify-center text-center px-3 py-3 overflow-hidden">
          {/* "Invitation au mariage de" */}
          <p
            className="text-[5px] uppercase tracking-[0.15em] font-medium mb-1"
            style={{ color: primaryColor, fontFamily: bodyFont }}
          >
            Invitation au mariage de
          </p>

          {/* Couple names */}
          <div style={{ fontFamily: scriptFont }}>
            <p className="text-[13px] font-bold leading-tight" style={{ color: textColor }}>
              Marie
            </p>
            <p className="text-[10px] leading-tight" style={{ color: secondaryColor }}>&</p>
            <p className="text-[13px] font-bold leading-tight" style={{ color: textColor }}>
              Jean
            </p>
          </div>

          {/* Divider — exact match of InvitationView */}
          <div className="flex items-center justify-center gap-1 my-1.5">
            <div className="w-5 h-px" style={{ backgroundColor: secondaryColor }} />
            <HeartIcon className="h-2 w-2" style={{ color: primaryColor }} />
            <div className="w-5 h-px" style={{ backgroundColor: secondaryColor }} />
          </div>

          {/* Guest placeholder */}
          <p className="text-[5px] opacity-60 mb-0.5" style={{ color: textColor, fontFamily: bodyFont }}>
            Cher(e)
          </p>
          <p className="text-[7px] font-bold mb-1" style={{ fontFamily: headingFont, color: primaryColor }}>
            Prénom Nom
          </p>

          <p className="text-[4.5px] opacity-60 mb-1.5" style={{ color: textColor, fontFamily: bodyFont }}>
            Vous êtes cordialement invité(e)
          </p>

          {/* Date & Venue */}
          <div className="space-y-0.5 mb-1.5">
            <div className="flex items-center justify-center gap-0.5">
              <CalendarIcon className="h-2 w-2" style={{ color: primaryColor }} />
              <p className="text-[6px] font-semibold" style={{ fontFamily: headingFont, color: textColor }}>
                25 Décembre 2026
              </p>
            </div>
            <div className="flex items-center justify-center gap-0.5">
              <MapPinIcon className="h-2 w-2 opacity-70" style={{ color: primaryColor }} />
              <p className="text-[5px] opacity-70" style={{ color: textColor }}>
                Château de Versailles
              </p>
            </div>
          </div>

          {/* Programme mini — matches InvitationView ceremony cards */}
          {program?.enabled !== false && (
            <div className="w-full px-1 mb-1.5">
              <p className="text-[4px] uppercase tracking-widest mb-1 font-medium" style={{ color: primaryColor }}>
                Programme
              </p>

              {(program.style === 'cards' || program.style === 'elegant') && (
                <div className="flex gap-0.5 justify-center">
                  {/* Mairie */}
                  <div
                    className="flex-1 rounded p-1 text-center"
                    style={program.style === 'cards' ?
                      { backgroundColor: program.communeColor || '#3B82F6' } :
                      { border: `1px solid ${program.communeColor || '#3B82F6'}`, backgroundColor: `${program.communeColor || '#3B82F6'}10` }
                    }
                  >
                    {program.showIcons !== false && (
                      <BuildingLibraryIcon className="h-2.5 w-2.5 mx-auto mb-0.5" style={{ color: program.style === 'cards' ? '#fff' : (program.communeColor || '#3B82F6') }} />
                    )}
                    <p className="text-[4px] font-medium" style={{ color: program.style === 'cards' ? '#fff' : (program.communeColor || '#3B82F6') }}>
                      Mairie
                    </p>
                    {program.showDates !== false && (
                      <p className="text-[3.5px] opacity-80" style={{ color: program.style === 'cards' ? '#fff' : textColor }}>10h00</p>
                    )}
                  </div>
                  {/* Église */}
                  <div
                    className="flex-1 rounded p-1 text-center"
                    style={program.style === 'cards' ?
                      { backgroundColor: program.egliseColor || '#8B5CF6' } :
                      { border: `1px solid ${program.egliseColor || '#8B5CF6'}`, backgroundColor: `${program.egliseColor || '#8B5CF6'}10` }
                    }
                  >
                    {program.showIcons !== false && (
                      <ChurchIcon className="h-2.5 w-2.5 mx-auto mb-0.5" style={{ color: program.style === 'cards' ? '#fff' : (program.egliseColor || '#8B5CF6') }} />
                    )}
                    <p className="text-[4px] font-medium" style={{ color: program.style === 'cards' ? '#fff' : (program.egliseColor || '#8B5CF6') }}>
                      Église
                    </p>
                    {program.showDates !== false && (
                      <p className="text-[3.5px] opacity-80" style={{ color: program.style === 'cards' ? '#fff' : textColor }}>14h00</p>
                    )}
                  </div>
                  {/* Réception */}
                  <div
                    className="flex-1 rounded p-1 text-center"
                    style={program.style === 'cards' ?
                      { backgroundColor: program.receptionColor || '#EC4899' } :
                      { border: `1px solid ${program.receptionColor || '#EC4899'}`, backgroundColor: `${program.receptionColor || '#EC4899'}10` }
                    }
                  >
                    {program.showIcons !== false && (
                      <MusicalNoteIcon className="h-2.5 w-2.5 mx-auto mb-0.5" style={{ color: program.style === 'cards' ? '#fff' : (program.receptionColor || '#EC4899') }} />
                    )}
                    <p className="text-[4px] font-medium" style={{ color: program.style === 'cards' ? '#fff' : (program.receptionColor || '#EC4899') }}>
                      Réception
                    </p>
                    {program.showDates !== false && (
                      <p className="text-[3.5px] opacity-80" style={{ color: program.style === 'cards' ? '#fff' : textColor }}>18h00</p>
                    )}
                  </div>
                </div>
              )}

              {program.style === 'timeline' && (
                <div className="relative pl-3 text-left">
                  <div className="absolute left-1 top-0 bottom-0 w-px" style={{ backgroundColor: secondaryColor }} />
                  <div className="relative mb-1">
                    <div className="absolute left-[-7px] w-1.5 h-1.5 rounded-full" style={{ backgroundColor: program.communeColor || '#3B82F6' }} />
                    <p className="text-[4px] font-medium" style={{ color: program.communeColor || '#3B82F6' }}>Mairie — 10h00</p>
                  </div>
                  <div className="relative mb-1">
                    <div className="absolute left-[-7px] w-1.5 h-1.5 rounded-full" style={{ backgroundColor: program.egliseColor || '#8B5CF6' }} />
                    <p className="text-[4px] font-medium" style={{ color: program.egliseColor || '#8B5CF6' }}>Église — 14h00</p>
                  </div>
                  <div className="relative">
                    <div className="absolute left-[-7px] w-1.5 h-1.5 rounded-full" style={{ backgroundColor: program.receptionColor || '#EC4899' }} />
                    <p className="text-[4px] font-medium" style={{ color: program.receptionColor || '#EC4899' }}>Réception — 18h00</p>
                  </div>
                </div>
              )}

              {program.style === 'minimal' && (
                <div className="flex items-center justify-center gap-1 text-[4px]" style={{ color: textColor }}>
                  <span style={{ color: program.communeColor || '#3B82F6' }}>Mairie</span>
                  <span className="opacity-30">•</span>
                  <span style={{ color: program.egliseColor || '#8B5CF6' }}>Église</span>
                  <span className="opacity-30">•</span>
                  <span style={{ color: program.receptionColor || '#EC4899' }}>Réception</span>
                </div>
              )}
            </div>
          )}

          {/* RSVP button */}
          <div
            className="px-3 py-1 rounded-full mb-1.5"
            style={{ backgroundColor: primaryColor }}
          >
            <p className="text-white text-[5px] font-medium flex items-center gap-0.5" style={{ fontFamily: bodyFont }}>
              <CheckCircleIcon className="h-2 w-2" />
              Confirmer ma présence
            </p>
          </div>

          {/* QR Code placeholder */}
          <div
            className="w-7 h-7 rounded border flex items-center justify-center"
            style={{ borderColor: `${primaryColor}40` }}
          >
            <div className="grid grid-cols-3 gap-px">
              {[...Array(9)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 h-1 rounded-[1px]"
                  style={{ backgroundColor: i % 2 === 0 ? primaryColor : `${primaryColor}30` }}
                />
              ))}
            </div>
          </div>

          {/* Footer */}
          <p className="text-[3.5px] text-gray-400 mt-1">
            Créé avec ❤️ sur WeddingInvite Pro
          </p>
        </div>
      </div>
    </div>
  )
}
