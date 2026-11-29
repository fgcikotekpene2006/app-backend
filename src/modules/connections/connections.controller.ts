import type { Request, Response } from 'express';

import { viewerFromReq } from '../../lib/viewer.js';
import * as connectionsService from './connections.service.js';
import type { CreateConnectionBody, UpdateConnectionBody } from './connections.schemas.js';

export function listConnections(req: Request, _res: Response): void {
  connectionsService.listConnections(viewerFromReq(req));
}

export function createConnection(req: Request, _res: Response): void {
  connectionsService.createConnection(viewerFromReq(req), req.body as CreateConnectionBody);
}

export function updateConnection(req: Request, _res: Response): void {
  connectionsService.updateConnection(
    viewerFromReq(req),
    req.params.id as string,
    req.body as UpdateConnectionBody,
  );
}
