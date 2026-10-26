const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'DISC Assessment API',
      version: '1.0.0',
      description: 'API documentation for the DISC Assessment platform',
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 10000}`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            message: { type: 'string' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
    tags: [
      { name: 'Auth', description: 'Authentication via OTP' },
      { name: 'User', description: 'User profile endpoints' },
      { name: 'Assessment', description: 'DISC Assessment endpoints' },
      { name: 'Admin', description: 'Admin-only endpoints' },
    ],
    paths: {
      // ─── AUTH ───────────────────────────────────────────────────────────────
      '/auth/send-otp': {
        post: {
          tags: ['Auth'],
          summary: 'Send OTP to user email',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email'],
                  properties: {
                    email: { type: 'string', format: 'email', example: 'user@example.com' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'OTP sent successfully' },
            400: { description: 'Bad request' },
            500: { description: 'Server error' },
          },
        },
      },
      '/auth/verify-otp': {
        post: {
          tags: ['Auth'],
          summary: 'Verify OTP and get JWT token',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'otp'],
                  properties: {
                    email: { type: 'string', format: 'email', example: 'user@example.com' },
                    otp: { type: 'string', example: '123456' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'OTP verified, JWT token returned' },
            400: { description: 'Invalid OTP' },
            500: { description: 'Server error' },
          },
        },
      },
      '/auth/retry-otp': {
        post: {
          tags: ['Auth'],
          summary: 'Resend OTP to user email',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email'],
                  properties: {
                    email: { type: 'string', format: 'email', example: 'user@example.com' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'OTP resent successfully' },
            400: { description: 'Bad request' },
            500: { description: 'Server error' },
          },
        },
      },

      // ─── USER ────────────────────────────────────────────────────────────────
      '/user/profile/{userId}': {
        get: {
          tags: ['User'],
          summary: 'Get user profile by userId',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'userId',
              in: 'path',
              required: true,
              schema: { type: 'string' },
              description: 'MongoDB ObjectId of the user',
            },
          ],
          responses: {
            200: { description: 'User profile returned' },
            401: { description: 'Unauthorized' },
            404: { description: 'User not found' },
          },
        },
      },

      // ─── ASSESSMENT ──────────────────────────────────────────────────────────
      '/assessment/start/{userId}': {
        get: {
          tags: ['Assessment'],
          summary: 'Start a new assessment session',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'userId',
              in: 'path',
              required: true,
              schema: { type: 'string' },
              description: 'MongoDB ObjectId of the user',
            },
          ],
          responses: {
            200: { description: 'Assessment started, questions returned' },
            401: { description: 'Unauthorized' },
          },
        },
      },
      '/assessment/submit/{userId}': {
        post: {
          tags: ['Assessment'],
          summary: 'Submit assessment answers',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'userId',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['setId', 'answers', 'timeTaken'],
                  properties: {
                    setId: { type: 'string', example: 'set_1' },
                    answers: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          questionId: { type: 'string' },
                          answer: { type: 'string' },
                        },
                      },
                    },
                    timeTaken: { type: 'number', example: 120 },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Assessment submitted successfully' },
            401: { description: 'Unauthorized' },
          },
        },
      },
      '/assessment/result/{userId}': {
        get: {
          tags: ['Assessment'],
          summary: 'Get assessment result for a user',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'userId',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          responses: {
            200: { description: 'Assessment result returned' },
            401: { description: 'Unauthorized' },
            404: { description: 'Result not found' },
          },
        },
      },
      '/assessment/save-progress/{userId}': {
        post: {
          tags: ['Assessment'],
          summary: 'Save in-progress assessment answers',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'userId',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['setId', 'answers'],
                  properties: {
                    setId: { type: 'string' },
                    answers: { type: 'array', items: { type: 'object' } },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Progress saved' },
            401: { description: 'Unauthorized' },
          },
        },
      },
      '/assessment/progress/{userId}/{setId}': {
        get: {
          tags: ['Assessment'],
          summary: 'Get saved progress for a user and set',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'userId',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
            {
              name: 'setId',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          responses: {
            200: { description: 'Saved progress returned' },
            401: { description: 'Unauthorized' },
          },
        },
      },
      '/assessment/status/{userId}': {
        get: {
          tags: ['Assessment'],
          summary: 'Check assessment completion status for a user',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'userId',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          responses: {
            200: { description: 'Status returned' },
            401: { description: 'Unauthorized' },
          },
        },
      },

      // ─── ADMIN ───────────────────────────────────────────────────────────────
      '/admin/users/report': {
        get: {
          tags: ['Admin'],
          summary: 'Get all users with assessment data',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'All user reports returned' },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden - Admin access required' },
          },
        },
      },
      '/admin/users/export/xlsx': {
        get: {
          tags: ['Admin'],
          summary: 'Export user reports to Excel (XLSX)',
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: 'Excel file downloaded',
              content: {
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {},
              },
            },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden - Admin access required' },
          },
        },
      },
      '/admin/users/export/pdf': {
        get: {
          tags: ['Admin'],
          summary: 'Export user reports to PDF',
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: 'PDF file downloaded',
              content: { 'application/pdf': {} },
            },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden - Admin access required' },
          },
        },
      },
      '/admin/settings/toggle-results': {
        post: {
          tags: ['Admin'],
          summary: 'Toggle results visibility for users',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Visibility toggled' },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden' },
          },
        },
      },
      '/admin/settings/results-status': {
        get: {
          tags: ['Admin'],
          summary: 'Get current results visibility status',
          security: [],
          responses: {
            200: { description: 'Results visibility status returned' },
          },
        },
      },
    },
  },
  apis: [],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
