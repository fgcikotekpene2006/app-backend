import type { Request, Response } from 'express';

import { viewerFromReq } from '../../lib/viewer.js';
import * as feedService from './feed.service.js';
import type {
  CreateCommentBody,
  CreatePostBody,
  CreateReportBody,
  FeedQuery,
} from './feed.schemas.js';

export async function getFeed(req: Request, res: Response): Promise<void> {
  const posts = await feedService.getFeed(viewerFromReq(req), req.query as FeedQuery);
  res.json({ posts });
}

export function createPost(req: Request, _res: Response): void {
  feedService.createPost(viewerFromReq(req), req.body as CreatePostBody);
}

export async function likePost(req: Request, res: Response): Promise<void> {
  const result = await feedService.likePost(viewerFromReq(req), req.params.id as string);
  res.json(result);
}

export async function createComment(req: Request, res: Response): Promise<void> {
  const comment = await feedService.createComment(
    viewerFromReq(req),
    req.params.id as string,
    req.body as CreateCommentBody,
  );
  res.status(201).json(comment);
}

export function createReport(req: Request, _res: Response): void {
  feedService.createReport(viewerFromReq(req), req.body as CreateReportBody);
}
