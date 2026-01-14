/**
 * Lambda function para guardar recibo
 * INCREMENTA el contador y guarda el PDF en S3 + datos en DynamoDB
 */

const { DynamoDBClient } = require('@aws-sdk/client-dynamodb')
const { DynamoDBDocumentClient, PutCommand, UpdateCommand } = require('@aws-sdk/lib-dynamodb')
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3')

// Inicializar clientes
const dynamoClient = new DynamoDBClient({})
const docClient = DynamoDBDocumentClient.from(dynamoClient)
const s3Client = new S3Client({})

// Constantes
const COUNTER_TABLE = process.env.COUNTER_TABLE || 'avicola-recibos-counter'
const HISTORIAL_TABLE = process.env.HISTORIAL_TABLE || 'avicola-recibos-historial'
const PDF_BUCKET = process.env.PDF_BUCKET || 'avicola-rio-primero-recibos-pdfs'
const COUNTER_KEY = 'RECIBO_COUNTER'

/**
 * Headers CORS
 */
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST,OPTIONS',
  'Content-Type': 'application/json',
}

/**
 * Incrementa el contador y devuelve el nuevo número
 */
async function incrementCounter() {
  const result = await docClient.send(new UpdateCommand({
    TableName: COUNTER_TABLE,
    Key: { pk: COUNTER_KEY },
    UpdateExpression: 'SET currentNumber = if_not_exists(currentNumber, :start) + :inc',
    ExpressionAttributeValues: {
      ':start': 0,
      ':inc': 1,
    },
    ReturnValues: 'UPDATED_NEW',
  }))
  return result.Attributes.currentNumber
}

/**
 * Handler principal
 */
exports.handler = async (event) => {
  console.log('Event:', JSON.stringify(event, null, 2))

  // Manejar preflight OPTIONS
  if (event.requestContext?.http?.method === 'OPTIONS' || event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: corsHeaders, body: '' }
  }

  try {
    // Parsear body
    const body = JSON.parse(event.body || '{}')
    const { recibo, pdfBase64 } = body

    if (!recibo || !pdfBase64) {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({ error: 'Faltan datos: recibo y pdfBase64 son requeridos' }),
      }
    }

    // 1. INCREMENTAR el contador y obtener el número real
    const numeroReal = await incrementCounter()
    console.log('Número de recibo asignado:', numeroReal)

    const timestamp = new Date().toISOString()
    const numeroFormateado = String(numeroReal).padStart(6, '0')
    const pdfKey = `recibos/${new Date().getFullYear()}/${numeroFormateado}.pdf`

    // 2. Guardar PDF en S3
    const pdfBuffer = Buffer.from(pdfBase64, 'base64')
    await s3Client.send(new PutObjectCommand({
      Bucket: PDF_BUCKET,
      Key: pdfKey,
      Body: pdfBuffer,
      ContentType: 'application/pdf',
    }))

    console.log('PDF guardado en S3:', pdfKey)

    // 3. Guardar datos en DynamoDB
    const historialItem = {
      pk: 'RECIBO',
      fecha: timestamp,
      numero: numeroReal,
      cliente: recibo.cliente,
      domicilio: recibo.domicilio || '',
      telefono: recibo.telefono || '',
      items: recibo.items,
      total: recibo.total,
      observaciones: recibo.observaciones || '',
      pdfKey: pdfKey,
    }

    await docClient.send(new PutCommand({
      TableName: HISTORIAL_TABLE,
      Item: historialItem,
    }))

    console.log('Recibo guardado en DynamoDB:', numeroReal)

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        success: true,
        numero: numeroReal,
        pdfKey: pdfKey,
        timestamp: timestamp,
      }),
    }
  } catch (error) {
    console.error('Error:', error)
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Error interno del servidor' }),
    }
  }
}
