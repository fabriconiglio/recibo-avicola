/**
 * Template del PDF del recibo - Versión Blanco y Negro
 * Usa @react-pdf/renderer para generar el documento
 */

import {
  Document,
  Page,
  View,
  Text,
  Image,
  StyleSheet,
  Font,
  Svg,
  Path,
} from '@react-pdf/renderer'
import type { ReciboData } from '../types/recibo'
import { BUSINESS_INFO } from '../constants'
import { formatCurrency, formatDate, formatReciboNumber } from '../utils/format'
import { calculateItemTotal } from '../utils/calculations'

// Registrar fuente (opcional - usa Helvetica por defecto)
Font.register({
  family: 'Helvetica',
  fonts: [
    { src: 'https://cdn.jsdelivr.net/npm/@canvas-fonts/helvetica@1.0.4/Helvetica.ttf' },
    { src: 'https://cdn.jsdelivr.net/npm/@canvas-fonts/helvetica@1.0.4/Helvetica-Bold.ttf', fontWeight: 'bold' },
  ],
})

// Estilos del PDF - Blanco y Negro
const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 10,
    fontFamily: 'Helvetica',
    backgroundColor: '#ffffff',
  },
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottom: '2px solid #000000',
  },
  logoContainer: {
    width: 100,
    alignItems: 'center',
  },
  logo: {
    width: 70,
    height: 70,
    objectFit: 'contain',
  },
  businessName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000000',
    marginTop: 5,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 7,
    color: '#333333',
    textAlign: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  reciboTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 5,
  },
  reciboNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 5,
  },
  fecha: {
    fontSize: 10,
    color: '#333333',
  },
  headerRight: {
    width: 80,
    alignItems: 'center',
  },
  qrCode: {
    width: 70,
    height: 70,
    objectFit: 'contain',
  },
  // Contact info
  contactInfo: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottom: '1px solid #cccccc',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  contactIcon: {
    marginRight: 4,
  },
  contactText: {
    fontSize: 8,
    color: '#000000',
  },
  // Client section
  clientSection: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: '#f5f5f5',
    border: '1px solid #cccccc',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
    borderBottom: '1px solid #999999',
    paddingBottom: 4,
  },
  clientRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  clientLabel: {
    width: 70,
    fontSize: 9,
    fontWeight: 'bold',
    color: '#333333',
  },
  clientValue: {
    flex: 1,
    fontSize: 9,
    color: '#000000',
  },
  // Items table
  table: {
    marginBottom: 15,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#000000',
    padding: 8,
  },
  tableHeaderText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  tableRow: {
    flexDirection: 'row',
    padding: 8,
    borderBottom: '1px solid #cccccc',
  },
  tableRowAlt: {
    backgroundColor: '#f5f5f5',
  },
  colCantidad: {
    width: '12%',
    textAlign: 'center',
  },
  colDescripcion: {
    width: '46%',
  },
  colPrecioUnit: {
    width: '21%',
    textAlign: 'right',
  },
  colPrecioTotal: {
    width: '21%',
    textAlign: 'right',
  },
  cellText: {
    fontSize: 9,
    color: '#000000',
  },
  // Total
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
    marginBottom: 20,
  },
  totalBox: {
    width: 180,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#000000',
    padding: 12,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  // Observaciones
  observaciones: {
    marginBottom: 20,
    padding: 10,
    backgroundColor: '#f5f5f5',
    border: '1px solid #cccccc',
    borderLeft: '3px solid #000000',
  },
  observacionesTitle: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
  },
  observacionesText: {
    fontSize: 9,
    color: '#333333',
  },
  // Footer
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingTop: 10,
    borderTop: '1px solid #cccccc',
  },
  footerText: {
    fontSize: 8,
    color: '#666666',
  },
  signature: {
    width: 150,
    borderTop: '1px solid #000000',
    paddingTop: 5,
    alignItems: 'center',
  },
  signatureText: {
    fontSize: 8,
    color: '#333333',
  },
})

// Componentes de iconos SVG
function WhatsAppIcon() {
  return (
    <Svg width="10" height="10" viewBox="0 0 24 24">
      <Path
        fill="#000000"
        d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
      />
    </Svg>
  )
}

function InstagramIcon() {
  return (
    <Svg width="10" height="10" viewBox="0 0 24 24">
      <Path
        fill="#000000"
        d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"
      />
    </Svg>
  )
}

function EmailIcon() {
  return (
    <Svg width="10" height="10" viewBox="0 0 24 24">
      <Path
        fill="#000000"
        d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"
      />
    </Svg>
  )
}

interface ReciboPDFProps {
  recibo: ReciboData
  logoUrl: string
  qrUrl: string
}

export function ReciboPDF({ recibo, logoUrl, qrUrl }: ReciboPDFProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Image src={logoUrl} style={styles.logo} />
            <Text style={styles.businessName}>{BUSINESS_INFO.name}</Text>
            <Text style={styles.tagline}>{BUSINESS_INFO.tagline}</Text>
          </View>

          <View style={styles.headerCenter}>
            <Text style={styles.reciboTitle}>RECIBO</Text>
            <Text style={styles.reciboNumber}>
              N° {formatReciboNumber(recibo.numero)}
            </Text>
            <Text style={styles.fecha}>
              Fecha: {formatDate(recibo.fecha)}
            </Text>
          </View>

          <View style={styles.headerRight}>
            <Image src={qrUrl} style={styles.qrCode} />
          </View>
        </View>

        {/* Contact Info con iconos */}
        <View style={styles.contactInfo}>
          <View style={styles.contactItem}>
            <View style={styles.contactIcon}>
              <WhatsAppIcon />
            </View>
            <Text style={styles.contactText}>
              {BUSINESS_INFO.phone} - {BUSINESS_INFO.contactName}
            </Text>
          </View>
          <View style={styles.contactItem}>
            <View style={styles.contactIcon}>
              <InstagramIcon />
            </View>
            <Text style={styles.contactText}>
              {BUSINESS_INFO.instagram}
            </Text>
          </View>
          <View style={styles.contactItem}>
            <View style={styles.contactIcon}>
              <EmailIcon />
            </View>
            <Text style={styles.contactText}>
              {BUSINESS_INFO.email}
            </Text>
          </View>
        </View>

        {/* Client Section */}
        <View style={styles.clientSection}>
          <Text style={styles.sectionTitle}>DATOS DEL CLIENTE</Text>
          <View style={styles.clientRow}>
            <Text style={styles.clientLabel}>Cliente:</Text>
            <Text style={styles.clientValue}>{recibo.cliente}</Text>
          </View>
          {recibo.domicilio && (
            <View style={styles.clientRow}>
              <Text style={styles.clientLabel}>Domicilio:</Text>
              <Text style={styles.clientValue}>{recibo.domicilio}</Text>
            </View>
          )}
          {recibo.telefono && (
            <View style={styles.clientRow}>
              <Text style={styles.clientLabel}>Teléfono:</Text>
              <Text style={styles.clientValue}>{recibo.telefono}</Text>
            </View>
          )}
        </View>

        {/* Items Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, styles.colCantidad]}>
              CANT.
            </Text>
            <Text style={[styles.tableHeaderText, styles.colDescripcion]}>
              DESCRIPCIÓN
            </Text>
            <Text style={[styles.tableHeaderText, styles.colPrecioUnit]}>
              P. UNIT.
            </Text>
            <Text style={[styles.tableHeaderText, styles.colPrecioTotal]}>
              SUBTOTAL
            </Text>
          </View>

          {recibo.items
            .filter((item) => item.descripcion.trim() !== '')
            .map((item, index) => (
              <View
                key={item.id}
                style={
                  index % 2 === 1
                    ? [styles.tableRow, styles.tableRowAlt]
                    : styles.tableRow
                }
              >
                <Text style={[styles.cellText, styles.colCantidad]}>
                  {item.cantidad}
                </Text>
                <Text style={[styles.cellText, styles.colDescripcion]}>
                  {item.descripcion}
                </Text>
                <Text style={[styles.cellText, styles.colPrecioUnit]}>
                  {formatCurrency(item.precioUnitario)}
                </Text>
                <Text style={[styles.cellText, styles.colPrecioTotal]}>
                  {formatCurrency(calculateItemTotal(item.cantidad, item.precioUnitario))}
                </Text>
              </View>
            ))}
        </View>

        {/* Total */}
        <View style={styles.totalContainer}>
          <View style={styles.totalBox}>
            <Text style={styles.totalLabel}>TOTAL</Text>
            <Text style={styles.totalValue}>{formatCurrency(recibo.total)}</Text>
          </View>
        </View>

        {/* Observaciones */}
        {recibo.observaciones && (
          <View style={styles.observaciones}>
            <Text style={styles.observacionesTitle}>OBSERVACIONES:</Text>
            <Text style={styles.observacionesText}>{recibo.observaciones}</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {BUSINESS_INFO.name} - {BUSINESS_INFO.tagline}
          </Text>
          <View style={styles.signature}>
            <Text style={styles.signatureText}>Firma / Conformidad</Text>
          </View>
        </View>
      </Page>
    </Document>
  )
}
