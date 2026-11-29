import type { Request, Response } from 'express';

import { ApiResponse } from '../../lib/http-response.js';
import { viewerFromReq } from '../../lib/viewer.js';
import * as chaptersService from './chapters.service.js';
import type { HomeChapterBody } from './chapters.schemas.js';

export async function listChapters(req: Request, res: Response): Promise<void> {
  const chapters = await chaptersService.listChapters(viewerFromReq(req));
  ApiResponse.ok(res, { chapters });
}

export async function joinChapter(req: Request, res: Response): Promise<void> {
  await chaptersService.joinChapter(viewerFromReq(req), req.params.id as string);
  ApiResponse.ok(res, { joined: true });
}

export async function leaveChapter(req: Request, res: Response): Promise<void> {
  await chaptersService.leaveChapter(viewerFromReq(req), req.params.id as string);
  ApiResponse.ok(res, { joined: false });
}

export async function setHomeChapter(req: Request, res: Response): Promise<void> {
  await chaptersService.setHomeChapter(viewerFromReq(req), req.body as HomeChapterBody);
  ApiResponse.ok(res, { homeChapterId: (req.body as HomeChapterBody).chapterId });
}
