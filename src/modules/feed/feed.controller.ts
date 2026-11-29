import type { Request, Response } from 'express';

import { viewerFromReq } from '../../lib/viewer.js';
import * as feedService from './feed.service.js';
import type { CreateCommentBody, CreatePostBody, CreateReportBody, FeedQuery } from './feed.schemas.js';

export function getFeed(req: Request, _res: Response): void {
  feedService.getFeed(viewerFromReq(req), req.query as FeedQuery);
}

export function createPost(req: Request, _res: Response): void {
  feedService.createPost(viewerFromReq(req), req.body as CreatePostBody);
}

export function likePost(req: Request, _res: Response): void {
  feedService.likePost(viewerFromReq(req), req.params.id as string);
}

export function createComment(req: Request, _res: Response): void {
  feedService.createComment(viewerFromReq(req), req.params.id as string, req.body as CreateCommentBody);
}

export function createReport(req: Request, _res: Response): void {
  feedService.createReport(viewerFromReq(req), req.body as CreateReportBody);
}
