/**
 * Utilidades de cálculos
 */

import type { ReciboItem } from '../types/recibo'

/**
 * Calcula el precio total de un item
 */
export function calculateItemTotal(cantidad: number, precioUnitario: number): number {
  return Math.round(cantidad * precioUnitario * 100) / 100
}

/**
 * Calcula el total general del recibo
 */
export function calculateReciboTotal(items: ReciboItem[]): number {
  return items.reduce((sum, item) => {
    return sum + calculateItemTotal(item.cantidad, item.precioUnitario)
  }, 0)
}

/**
 * Valida si un item está completo
 */
export function isItemValid(item: ReciboItem): boolean {
  return (
    item.descripcion.trim().length > 0 &&
    item.cantidad > 0 &&
    item.precioUnitario >= 0
  )
}

/**
 * Valida si hay al menos un item válido
 */
export function hasValidItems(items: ReciboItem[]): boolean {
  return items.some(isItemValid)
}
