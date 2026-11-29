import {
  extendZodWithOpenApi,
  OpenApiGeneratorV31,
  OpenAPIRegistry,
} from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';

extendZodWithOpenApi(z);

/**
 * Shared OpenAPI registry. Every module's `*.routes.ts` registers its
 * paths and schemas here at import time; `generateOpenApiDocument` renders
 * the accumulated registry into a document on request.
 */
export const registry = new OpenAPIRegistry();

registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
});

export const BEARER_AUTH = [{ bearerAuth: [] }];

export function generateOpenApiDocument(): ReturnType<OpenApiGeneratorV31['generateDocument']> {
  const generator = new OpenApiGeneratorV31(registry.definitions);
  return generator.generateDocument({
    openapi: '3.1.0',
    info: {
      title: "FGC Ikot Ekpene '06 Network API",
      version: '1.0.0',
      description: 'Express REST API for the FGC Ikot Ekpene \'06 Network.',
    },
    servers: [{ url: '/v1' }],
  });
}
