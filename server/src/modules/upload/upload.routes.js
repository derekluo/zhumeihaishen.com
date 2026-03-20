import { Router } from 'express';
import crypto from 'crypto';
import qiniu from 'qiniu';
import { env } from '../../config/env.js';
import { ERROR_CODES } from '../../config/constants.js';
import { validate } from '../../middlewares/validate.js';
import { AppError } from '../../utils/errors.js';
import { ok } from '../../utils/response.js';
import { ymdPath } from '../../utils/time.js';
import { uploadTokenQuerySchema } from './upload.schemas.js';

const allowedExtMap = {
  video: ['mp4', 'mov', 'webm', 'm4v'],
  cover: ['jpg', 'jpeg', 'png', 'webp'],
  post: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
  media_image: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
  media_video: ['mp4', 'mov', 'webm', 'm4v']
};

function getPrefix(scene, type) {
  if (scene === 'media') {
    return type === 'video' ? 'media/videos' : 'media/images';
  }
  if (scene === 'video') return 'videos';
  if (scene === 'cover') return 'covers';
  return 'posts';
}

function isAllowed(scene, type, ext) {
  if (scene === 'media') {
    return allowedExtMap[`media_${type}`].includes(ext);
  }
  return allowedExtMap[scene].includes(ext);
}

export const uploadRouter = Router();

uploadRouter.get('/', validate(uploadTokenQuerySchema, 'query'), (req, res) => {
  const { scene, type, ext } = req.query;
  const normalizedExt = ext.toLowerCase().replace('.', '');

  if (!isAllowed(scene, type, normalizedExt)) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, `Extension .${normalizedExt} is not allowed`);
  }

  if (!env.QINIU_ACCESS_KEY || !env.QINIU_SECRET_KEY || !env.QINIU_BUCKET || !env.QINIU_DOMAIN) {
    throw new AppError(500, ERROR_CODES.SYSTEM_ERROR, 'Qiniu env is not fully configured');
  }

  const prefix = getPrefix(scene, type);
  const key = `${prefix}/${ymdPath()}/${crypto.randomUUID()}.${normalizedExt}`;
  const mac = new qiniu.auth.digest.Mac(env.QINIU_ACCESS_KEY, env.QINIU_SECRET_KEY);
  const putPolicy = new qiniu.rs.PutPolicy({
    scope: `${env.QINIU_BUCKET}:${key}`,
    expires: 3600
  });

  const uploadToken = putPolicy.uploadToken(mac);
  const fileUrl = `${env.QINIU_DOMAIN.replace(/\/$/, '')}/${key}`;

  return ok(res, {
    uploadToken,
    key,
    uploadUrl: env.QINIU_UPLOAD_URL,
    fileUrl,
    expireAt: new Date(Date.now() + 3600 * 1000).toISOString()
  });
});
