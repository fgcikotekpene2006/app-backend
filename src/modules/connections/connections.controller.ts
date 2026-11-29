import type { Request, Response } from 'express';

import { viewerFromReq } from '../../lib/viewer.js';
import * as connectionsService from './connections.service.js';
import type { CreateConnectionBody, UpdateConnectionBody } from './connections.schemas.js';

export async function listConnections(req: Request, res: Response): Promise<void> {
  const connections = await connectionsService.listConnections(viewerFromReq(req));
  res.json({ connections });
}

export async function createConnection(req: Request, res: Response): Promise<void> {
  const connection = await connectionsService.createConnection(
    viewerFromReq(req),
    req.body as CreateConnectionBody,
  );
  res.json(connection);
}

export async function updateConnection(req: Request, res: Response): Promise<void> {
  const connection = await connectionsService.updateConnection(
    viewerFromReq(req),
    req.params.id as string,
    req.body as UpdateConnectionBody,
  );
  res.json(connection);
}
