/**
 * Custom hook para manejar el estado del formulario de recibo
 * Usa useReducer para manejar el estado complejo de forma predecible
 */

import { useReducer, useCallback, useMemo } from 'react'
import type { ReciboFormData, ReciboFormAction, ReciboItem } from '../types/recibo'
import { generateId } from '../utils/format'
import { calculateReciboTotal, hasValidItems } from '../utils/calculations'
import { VALIDATION } from '../constants'

// Estado inicial del formulario
function createInitialState(): ReciboFormData {
  return {
    fecha: new Date().toISOString().split('T')[0],
    cliente: '',
    domicilio: '',
    telefono: '',
    items: [createEmptyItem()],
    observaciones: '',
  }
}

// Crea un item vacío
function createEmptyItem(): ReciboItem {
  return {
    id: generateId(),
    cantidad: 1,
    descripcion: '',
    precioUnitario: 0,
  }
}

// Reducer para manejar las acciones del formulario
function reciboFormReducer(state: ReciboFormData, action: ReciboFormAction): ReciboFormData {
  switch (action.type) {
    case 'SET_FIELD':
      return {
        ...state,
        [action.field]: action.value,
      }

    case 'ADD_ITEM':
      if (state.items.length >= VALIDATION.maxItems) {
        return state
      }
      return {
        ...state,
        items: [...state.items, createEmptyItem()],
      }

    case 'REMOVE_ITEM':
      if (state.items.length <= 1) {
        return state
      }
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.id),
      }

    case 'UPDATE_ITEM':
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.id
            ? { ...item, [action.field]: action.value }
            : item
        ),
      }

    case 'RESET':
      return createInitialState()

    default:
      return state
  }
}

export function useReciboForm() {
  const [formData, dispatch] = useReducer(reciboFormReducer, null, createInitialState)

  // Acciones memoizadas para evitar re-renders innecesarios
  const setField = useCallback(
    (field: keyof Omit<ReciboFormData, 'items'>, value: string) => {
      dispatch({ type: 'SET_FIELD', field, value })
    },
    []
  )

  const addItem = useCallback(() => {
    dispatch({ type: 'ADD_ITEM' })
  }, [])

  const removeItem = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_ITEM', id })
  }, [])

  const updateItem = useCallback(
    (id: string, field: keyof Omit<ReciboItem, 'id'>, value: string | number) => {
      dispatch({ type: 'UPDATE_ITEM', id, field, value })
    },
    []
  )

  const resetForm = useCallback(() => {
    dispatch({ type: 'RESET' })
  }, [])

  // Cálculos derivados memoizados
  const total = useMemo(() => calculateReciboTotal(formData.items), [formData.items])

  const isValid = useMemo(() => {
    return (
      formData.cliente.trim().length > 0 &&
      hasValidItems(formData.items)
    )
  }, [formData.cliente, formData.items])

  const canAddItem = formData.items.length < VALIDATION.maxItems
  const canRemoveItem = formData.items.length > 1

  return {
    formData,
    total,
    isValid,
    canAddItem,
    canRemoveItem,
    actions: {
      setField,
      addItem,
      removeItem,
      updateItem,
      resetForm,
    },
  }
}
