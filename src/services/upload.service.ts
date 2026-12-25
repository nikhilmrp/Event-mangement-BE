import { DeleteObjectsCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getKeyFromUrl, getPublicUrl, s3Client, s3Config } from "@config/s3";
import ApiError from "@utils/ApiError";
import logger from "@utils/logger";
import { randomUUID } from "crypto";
import path from "path";

class UploadService {
  async uploadImages(files: Express.Multer.File[], folder = "uploads"): Promise<string[]> {
    if (!s3Config.bucket) {
      throw ApiError.internal("AWS_S3_BUCKET is not configured");
    }

    if (!files.length) {
      throw ApiError.badRequest("At least one image is required");
    }

    const uploadPromises = files.map(async (file) => {
      const extension = path.extname(file.originalname) || this.getExtensionFromMime(file.mimetype);
      const key = `${folder}/${randomUUID()}${extension}`;

      await s3Client.send(
        new PutObjectCommand({
          Bucket: s3Config.bucket,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
        }),
      );

      return getPublicUrl(key);
    });

    return Promise.all(uploadPromises);
  }

  /**
   * Best-effort delete of S3 objects behind the given URLs. URLs not pointing at our bucket
   * are skipped. Never throws — failures are logged so callers' DB changes stand.
   */
  async deleteByUrls(urls: string[]): Promise<void> {
    const keys = [...new Set(urls.map(getKeyFromUrl).filter((k): k is string => !!k))];
    if (!keys.length) return;

    const BATCH_SIZE = 1000; // S3 DeleteObjects limit
    for (let i = 0; i < keys.length; i += BATCH_SIZE) {
      const batch = keys.slice(i, i + BATCH_SIZE);
      try {
        const result = await s3Client.send(
          new DeleteObjectsCommand({
            Bucket: s3Config.bucket,
            Delete: { Objects: batch.map((Key) => ({ Key })), Quiet: true },
          }),
        );
        if (result.Errors?.length) {
          logger.warn("Some S3 objects could not be deleted", result.Errors);
        }
      } catch (error) {
        logger.warn("Failed to delete S3 objects", { keys: batch, error });
      }
    }
  }

  private getExtensionFromMime(mimetype: string): string {
    const map: Record<string, string> = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
      "image/gif": ".gif",
    };

    return map[mimetype] || ".jpg";
  }
}

export default new UploadService();
