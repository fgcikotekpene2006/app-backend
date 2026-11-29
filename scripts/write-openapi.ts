import { writeFileSync } from 'node:fs';

import { generateOpenApiDocument } from '../src/lib/openapi.js';
// Importing the module routers runs their registry.registerPath(...) calls
// as a side effect, which is what populates the document below.
import '../src/routes.js';

const document = generateOpenApiDocument();
writeFileSync('openapi.json', JSON.stringify(document, null, 2));
console.log('Wrote openapi.json');
