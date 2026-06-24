import swaggerJsdoc from 'swagger-jsdoc';

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API системы мониторинга ТБО',
      version: '1.0.0',
      description:
        'REST API для мониторинга и анализа обращения с твёрдыми бытовыми отходами в жилом комплексе.',
    },
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        apiKey: { type: 'apiKey', in: 'header', name: 'x-api-key' },
      },
    },
  },
  apis: ['./src/routes/*.ts', './dist/routes/*.js'],
});
