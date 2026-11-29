import type { Request, Response } from 'express';

import { viewerFromReq } from '../../lib/viewer.js';
import * as membersService from './members.service.js';
import type { ListMembersQuery } from './members.schemas.js';

export async function listMembers(req: Request, res: Response): Promise<void> {
  const members = await membersService.listMembers(
    viewerFromReq(req),
    req.query as ListMembersQuery,
  );
  res.json({ members });
}

export async function getMember(req: Request, res: Response): Promise<void> {
  const member = await membersService.getMember(viewerFromReq(req), req.params.id as string);
  res.json(member);
}
