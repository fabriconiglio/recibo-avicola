/**
 * Tipos e interfaces para el sistema de recibos
 */

export interface ReciboItem {
  readonly id: string
  cantidad: number
  descripcion: string
  precioUnitario: number
}

export interface ReciboFormData {
  fecha: string
  cliente: string
  domicilio: string
  telefono: string
  items: ReciboItem[]
  observaciones: string
}

export interface ReciboData extends ReciboFormData {
  numero: number
  total: number
}

export type ReciboFormAction =
  | { type: 'SET_FIELD'; field: keyof Omit<ReciboFormData, 'items'>; value: string }
  | { type: 'ADD_ITEM' }
  | { type: 'REMOVE_ITEM'; id: string }
  | { type: 'UPDATE_ITEM'; id: string; field: keyof Omit<ReciboItem, 'id'>; value: string | number }
  | { type: 'RESET' }
