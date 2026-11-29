import type { Request, Response } from 'express';

import { ApiResponse } from '../../lib/http-response.js';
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
  ApiResponse.ok(res, { posts });
}

export async function createPost(req: Request, res: Response): Promise<void> {
  const post = await feedService.createPost(viewerFromReq(req), req.body as CreatePostBody);
  ApiResponse.created(res, post);
}

export async function likePost(req: Request, res: Response): Promise<void> {
  const result = await feedService.likePost(viewerFromReq(req), req.params.id as string);
  ApiResponse.ok(res, result);
}

export async function createComment(req: Request, res: Response): Promise<void> {
  const comment = await feedService.createComment(
    viewerFromReq(req),
    req.params.id as string,
    req.body as CreateCommentBody,
  );
  ApiResponse.created(res, comment);
}

export async function createReport(req: Request, res: Response): Promise<void> {
  const report = await feedService.createReport(viewerFromReq(req), req.body as CreateReportBody);
  ApiResponse.created(res, report);
}
