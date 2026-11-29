import type { Request, Response } from 'express';

import { viewerFromReq } from '../../lib/viewer.js';
import * as dashboardService from './dashboard.service.js';

export async function getDashboard(req: Request, res: Response): Promise<void> {
  const dashboard = await dashboardService.getDashboard(viewerFromReq(req));
  res.json(dashboard);
}
