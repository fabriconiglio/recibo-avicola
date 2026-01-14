/**
 * Lambda function para obtener el siguiente número de recibo
 * Solo MUESTRA el siguiente número, NO lo incrementa
 * El incremento real ocurre al guardar el recibo
 */

const { DynamoDBClient } = require('@aws-sdk/client-dynamodb')
const { DynamoDBDocumentClient, GetCommand } = require('@aws-sdk/lib-dynamodb')

// Inicializar cliente DynamoDB
const client = new DynamoDBClient({})
const docClient = DynamoDBDocumentClient.from(client)

// Constantes
const COUNTER_KEY = 'RECIBO_COUNTER'
const TABLE_NAME = process.env.COUNTER_TABLE

/**
 * Headers CORS para las respuestas
 */
const corsHeaders = {
  'Access-Control-Allow-Origin': process.env.CORS_ORIGIN || '*',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Access-Control-Allow-Methods': 'POST,OPTIONS',
  'Content-Type': 'application/json',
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
    // Solo LEER el número actual, sin incrementar
    const result = await docClient.send(new GetCommand({
      TableName: TABLE_NAME,
      Key: { pk: COUNTER_KEY },
    }))

    // Si no existe, el siguiente será 1
    const currentNumber = result.Item?.currentNumber || 0
    const nextNumber = currentNumber + 1

    console.log('Siguiente número de recibo (preview):', nextNumber)

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        numero: nextNumber,
        timestamp: new Date().toISOString(),
      }),
    }
  } catch (error) {
    console.error('Error al obtener siguiente número:', error)

    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Error interno del servidor' }),
    }
  }
}
