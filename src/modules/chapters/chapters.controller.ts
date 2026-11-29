import type { Request, Response } from 'express';

import { viewerFromReq } from '../../lib/viewer.js';
import * as chaptersService from './chapters.service.js';
import type { HomeChapterBody } from './chapters.schemas.js';

export async function listChapters(req: Request, res: Response): Promise<void> {
  const chapters = await chaptersService.listChapters(viewerFromReq(req));
  res.json({ chapters });
}

export async function joinChapter(req: Request, res: Response): Promise<void> {
  await chaptersService.joinChapter(viewerFromReq(req), req.params.id as string);
  res.json({ joined: true });
}

export async function leaveChapter(req: Request, res: Response): Promise<void> {
  await chaptersService.leaveChapter(viewerFromReq(req), req.params.id as string);
  res.json({ joined: false });
}

export async function setHomeChapter(req: Request, res: Response): Promise<void> {
  await chaptersService.setHomeChapter(viewerFromReq(req), req.body as HomeChapterBody);
  res.json({ homeChapterId: (req.body as HomeChapterBody).chapterId });
}
