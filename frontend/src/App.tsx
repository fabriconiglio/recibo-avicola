/**
 * App principal - Generador de Recibos Avícola Río Primero
 */

import { useCallback } from 'react'
import { ReciboForm } from './components/ReciboForm'
import { useReciboNumber } from './hooks/useReciboNumber'
import { WhatsAppIcon, InstagramIcon, EmailIcon } from './components/ui'
import { logoUrl } from './assets'
import { BUSINESS_INFO } from './constants'

function App() {
  const { numero, isLoading, error, fetchNextNumber } = useReciboNumber()

  const handleReciboGenerated = useCallback(() => {
    // Obtener el siguiente número después de generar un recibo
    fetchNextNumber()
  }, [fetchNextNumber])

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-orange-100">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <img
              src={logoUrl}
              alt={BUSINESS_INFO.name}
              className="w-14 h-14 object-contain"
            />
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                {BUSINESS_INFO.name}
              </h1>
              <p className="text-sm text-gray-500">
                {BUSINESS_INFO.tagline}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6">
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            Generar Recibo
          </h2>

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-gray-500">Cargando...</p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && !isLoading && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-700 text-sm">
                <strong>Error:</strong> {error}
              </p>
              <button
                onClick={fetchNextNumber}
                className="mt-2 text-red-600 underline text-sm hover:text-red-800"
              >
                Reintentar
              </button>
            </div>
          )}

          {/* Form */}
          {numero !== null && !isLoading && (
            <ReciboForm
              numeroRecibo={numero}
              onReciboGenerated={handleReciboGenerated}
            />
          )}
        </div>

        {/* Footer info */}
        <div className="mt-6 flex flex-col items-center gap-2 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <WhatsAppIcon size={16} className="text-gray-600" />
            <span>{BUSINESS_INFO.phone} - {BUSINESS_INFO.contactName}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <InstagramIcon size={16} className="text-gray-600" />
              <span>{BUSINESS_INFO.instagram}</span>
            </div>
            <div className="flex items-center gap-1">
              <EmailIcon size={16} className="text-gray-600" />
              <span>{BUSINESS_INFO.email}</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
