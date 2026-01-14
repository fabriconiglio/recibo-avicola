/**
 * Servicio de API para comunicación con el backend
 */

import { API_CONFIG } from '../constants'

const STORAGE_KEY = 'avicola_recibo_number'

/**
 * Obtiene el siguiente número de recibo
 * Primero intenta desde el backend, si falla usa localStorage como fallback
 */
export async function getNextReciboNumber(): Promise<number> {
  try {
    // Intentar obtener del backend
    const response = await fetch(
      `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.nextNumber}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    )

    if (response.ok) {
      const data = await response.json()
      // También actualizar localStorage como backup
      localStorage.setItem(STORAGE_KEY, String(data.numero))
      return data.numero
    }

    throw new Error('Backend no disponible')
  } catch (error) {
    console.warn('Usando localStorage como fallback:', error)
    return getNextNumberFromLocalStorage()
  }
}

/**
 * Obtiene el siguiente número desde localStorage (fallback)
 */
function getNextNumberFromLocalStorage(): number {
  const stored = localStorage.getItem(STORAGE_KEY)
  const current = stored ? parseInt(stored, 10) : 0
  const next = current + 1
  localStorage.setItem(STORAGE_KEY, String(next))
  return next
}

/**
 * Resetea el contador local (para testing)
 */
export function resetLocalCounter(): void {
  localStorage.removeItem(STORAGE_KEY)
}

/**
 * Verifica si el backend está disponible
 */
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_CONFIG.baseUrl}/health`, {
      method: 'GET',
    })
    return response.ok
  } catch {
    return false
  }
}

/**
 * Guarda el recibo en el backend (PDF en S3, datos en DynamoDB)
 */
export async function saveRecibo(recibo: {
  numero: number
  fecha: string
  cliente: string
  domicilio: string
  telefono: string
  items: Array<{ cantidad: number; descripcion: string; precioUnitario: number }>
  total: number
  observaciones: string
}, pdfBase64: string): Promise<{ success: boolean; pdfKey?: string; numero?: number }> {
  try {
    const response = await fetch(
      `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.saveRecibo}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ recibo, pdfBase64 }),
      }
    )

    if (response.ok) {
      return await response.json()
    }

    throw new Error('Error al guardar recibo')
  } catch (error) {
    console.error('Error guardando recibo:', error)
    return { success: false }
  }
}
