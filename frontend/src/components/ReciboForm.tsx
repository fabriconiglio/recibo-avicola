/**
 * Componente principal del formulario de recibo
 */

import { memo, useCallback, useState } from 'react'
import { useReciboForm } from '../hooks/useReciboForm'
import { Input, TextArea, Button } from './ui'
import { ItemsTable } from './ItemsTable'
import { ReciboPDF } from './ReciboPDF'
import { formatReciboNumber } from '../utils/format'
import { pdf } from '@react-pdf/renderer'
import { logoUrl, qrUrl } from '../assets'
import { saveRecibo } from '../services/api'

interface ReciboFormProps {
  numeroRecibo: number
  onReciboGenerated?: () => void
}

export const ReciboForm = memo(function ReciboForm({
  numeroRecibo,
  onReciboGenerated,
}: ReciboFormProps) {
  const { formData, total, isValid, canAddItem, canRemoveItem, actions } = useReciboForm()
  const [isGenerating, setIsGenerating] = useState(false)

  const handleFieldChange = useCallback(
    (field: 'fecha' | 'cliente' | 'domicilio' | 'telefono' | 'observaciones') =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        actions.setField(field, e.target.value)
      },
    [actions]
  )

  const handleGeneratePDF = useCallback(async () => {
    if (!isValid) return

    setIsGenerating(true)
    
    try {
      // Crear el documento PDF
      const reciboData = {
        ...formData,
        numero: numeroRecibo,
        total,
      }

      const doc = (
        <ReciboPDF
          recibo={reciboData}
          logoUrl={logoUrl}
          qrUrl={qrUrl}
        />
      )

      // Generar el blob del PDF
      const blob = await pdf(doc).toBlob()

      // Convertir a base64 para enviar al backend
      const arrayBuffer = await blob.arrayBuffer()
      const base64 = btoa(
        new Uint8Array(arrayBuffer).reduce(
          (data, byte) => data + String.fromCharCode(byte),
          ''
        )
      )

      // Guardar en el backend (S3 + DynamoDB) - esto asigna el número REAL
      const saveResult = await saveRecibo(reciboData, base64)
      
      // Usar el número real devuelto por el backend
      const numeroFinal = saveResult.numero || numeroRecibo
      
      if (saveResult.success) {
        console.log('Recibo #' + numeroFinal + ' guardado en:', saveResult.pdfKey)
      }

      // Regenerar PDF con el número correcto si es diferente
      let finalBlob = blob
      if (saveResult.numero && saveResult.numero !== numeroRecibo) {
        const docFinal = (
          <ReciboPDF
            recibo={{ ...reciboData, numero: saveResult.numero }}
            logoUrl={logoUrl}
            qrUrl={qrUrl}
          />
        )
        finalBlob = await pdf(docFinal).toBlob()
      }

      // Descargar localmente
      const url = URL.createObjectURL(finalBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = `recibo-${formatReciboNumber(numeroFinal)}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      // Callback opcional y reset del formulario
      onReciboGenerated?.()
      actions.resetForm()
    } catch (error) {
      console.error('Error al generar PDF:', error)
      alert('Error al generar el PDF. Por favor, intenta nuevamente.')
    } finally {
      setIsGenerating(false)
    }
  }, [isValid, formData, numeroRecibo, total, onReciboGenerated, actions])

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        handleGeneratePDF()
      }}
      className="space-y-6"
    >
      {/* Encabezado con número y fecha */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">
            N° de Recibo
          </label>
          <div className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-700 font-mono font-bold">
            {formatReciboNumber(numeroRecibo)}
          </div>
        </div>
        <Input
          label="Fecha"
          type="date"
          value={formData.fecha}
          onChange={handleFieldChange('fecha')}
          required
        />
      </div>

      {/* Datos del cliente */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
          Datos del Cliente
        </h3>
        <Input
          label="Cliente"
          type="text"
          value={formData.cliente}
          onChange={handleFieldChange('cliente')}
          placeholder="Nombre del cliente"
          required
        />
        <Input
          label="Domicilio"
          type="text"
          value={formData.domicilio}
          onChange={handleFieldChange('domicilio')}
          placeholder="Dirección del cliente"
        />
        <Input
          label="Teléfono"
          type="tel"
          value={formData.telefono}
          onChange={handleFieldChange('telefono')}
          placeholder="Número de teléfono"
        />
      </div>

      {/* Tabla de items */}
      <ItemsTable
        items={formData.items}
        total={total}
        canAddItem={canAddItem}
        canRemoveItem={canRemoveItem}
        onAddItem={actions.addItem}
        onRemoveItem={actions.removeItem}
        onUpdateItem={actions.updateItem}
      />

      {/* Observaciones */}
      <TextArea
        label="Observaciones"
        value={formData.observaciones}
        onChange={handleFieldChange('observaciones')}
        placeholder="Notas adicionales (opcional)"
        rows={3}
        maxLength={500}
      />

      {/* Botón de generar */}
      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full"
        disabled={!isValid}
        isLoading={isGenerating}
      >
        {isGenerating ? 'Generando PDF...' : 'Generar Recibo PDF'}
      </Button>
    </form>
  )
})
