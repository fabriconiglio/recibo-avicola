/**
 * Lambda function para health check
 */

/**
 * Headers CORS para las respuestas
 */
const corsHeaders = {
  'Access-Control-Allow-Origin': process.env.CORS_ORIGIN || '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET,OPTIONS',
  'Content-Type': 'application/json',
}

/**
 * Handler principal
 */
exports.handler = async () => {
  return {
    statusCode: 200,
    headers: corsHeaders,
    body: JSON.stringify({
      status: 'healthy',
      service: 'avicola-recibos-api',
      timestamp: new Date().toISOString(),
    }),
  }
}
