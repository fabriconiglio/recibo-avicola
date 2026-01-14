/**
 * Componente para la tabla de items del recibo
 */

import { memo } from 'react'
import type { ReciboItem } from '../types/recibo'
import { ItemRow } from './ItemRow'
import { Button } from './ui'
import { formatCurrency } from '../utils/format'

interface ItemsTableProps {
  items: ReciboItem[]
  total: number
  canAddItem: boolean
  canRemoveItem: boolean
  onAddItem: () => void
  onRemoveItem: (id: string) => void
  onUpdateItem: (id: string, field: keyof Omit<ReciboItem, 'id'>, value: string | number) => void
}

export const ItemsTable = memo(function ItemsTable({
  items,
  total,
  canAddItem,
  canRemoveItem,
  onAddItem,
  onRemoveItem,
  onUpdateItem,
}: ItemsTableProps) {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-800">
          Productos / Servicios
        </h3>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onAddItem}
          disabled={!canAddItem}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
              clipRule="evenodd"
            />
          </svg>
          Agregar
        </Button>
      </div>

      {/* Lista de items */}
      <div className="space-y-3">
        {items.map((item, index) => (
          <ItemRow
            key={item.id}
            item={item}
            index={index}
            canRemove={canRemoveItem}
            onUpdate={onUpdateItem}
            onRemove={onRemoveItem}
          />
        ))}
      </div>

      {/* Total */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg text-white">
        <span className="text-lg font-semibold">TOTAL</span>
        <span className="text-2xl font-bold">
          {formatCurrency(total)}
        </span>
      </div>
    </div>
  )
})
