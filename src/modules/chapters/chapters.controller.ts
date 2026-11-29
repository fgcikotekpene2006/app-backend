import type { Request, Response } from 'express';

import { viewerFromReq } from '../../lib/viewer.js';
import * as chaptersService from './chapters.service.js';
import type { HomeChapterBody } from './chapters.schemas.js';

export function listChapters(req: Request, _res: Response): void {
  chaptersService.listChapters(viewerFromReq(req));
}

export function joinChapter(req: Request, _res: Response): void {
  chaptersService.joinChapter(viewerFromReq(req), req.params.id as string);
}

export function leaveChapter(req: Request, _res: Response): void {
  chaptersService.leaveChapter(viewerFromReq(req), req.params.id as string);
}

export function setHomeChapter(req: Request, _res: Response): void {
  chaptersService.setHomeChapter(viewerFromReq(req), req.body as HomeChapterBody);
}
