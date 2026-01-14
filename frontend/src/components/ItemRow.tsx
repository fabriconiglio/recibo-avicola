/**
 * Componente para una fila de item en la tabla de productos
 */

import { memo, useCallback } from 'react'
import type { ReciboItem } from '../types/recibo'
import { formatCurrency } from '../utils/format'
import { calculateItemTotal } from '../utils/calculations'

interface ItemRowProps {
  item: ReciboItem
  index: number
  canRemove: boolean
  onUpdate: (id: string, field: keyof Omit<ReciboItem, 'id'>, value: string | number) => void
  onRemove: (id: string) => void
}

export const ItemRow = memo(function ItemRow({
  item,
  index,
  canRemove,
  onUpdate,
  onRemove,
}: ItemRowProps) {
  const subtotal = calculateItemTotal(item.cantidad, item.precioUnitario)

  const handleCantidadChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = Math.max(0, parseInt(e.target.value) || 0)
      onUpdate(item.id, 'cantidad', value)
    },
    [item.id, onUpdate]
  )

  const handleDescripcionChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onUpdate(item.id, 'descripcion', e.target.value)
    },
    [item.id, onUpdate]
  )

  const handlePrecioChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = Math.max(0, parseFloat(e.target.value) || 0)
      onUpdate(item.id, 'precioUnitario', value)
    },
    [item.id, onUpdate]
  )

  const handleRemove = useCallback(() => {
    onRemove(item.id)
  }, [item.id, onRemove])

  return (
    <div className="flex flex-col gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
      {/* Header con número de item y botón eliminar */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-500">
          Item #{index + 1}
        </span>
        {canRemove && (
          <button
            type="button"
            onClick={handleRemove}
            className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50 transition-colors"
            aria-label={`Eliminar item ${index + 1}`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Descripción - ocupa todo el ancho */}
      <input
        type="text"
        value={item.descripcion}
        onChange={handleDescripcionChange}
        placeholder="Descripción del producto"
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 
                   placeholder-gray-400 focus:outline-none focus:ring-2 
                   focus:ring-orange-500 focus:border-transparent"
        maxLength={100}
      />

      {/* Fila de cantidad, precio y subtotal */}
      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="text-xs text-gray-500 block mb-1">Cantidad</label>
          <input
            type="number"
            value={item.cantidad || ''}
            onChange={handleCantidadChange}
            min="0"
            step="1"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 
                       text-center focus:outline-none focus:ring-2 
                       focus:ring-orange-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Precio Unit.</label>
          <input
            type="number"
            value={item.precioUnitario || ''}
            onChange={handlePrecioChange}
            min="0"
            step="0.01"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 
                       text-center focus:outline-none focus:ring-2 
                       focus:ring-orange-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Subtotal</label>
          <div className="w-full px-3 py-2 bg-orange-50 border border-orange-200 
                          rounded-lg text-orange-700 font-medium text-center">
            {formatCurrency(subtotal)}
          </div>
        </div>
      </div>
    </div>
  )
})
