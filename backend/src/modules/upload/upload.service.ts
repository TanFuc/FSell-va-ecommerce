import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';
import { v4 as uuidv4 } from 'uuid';
import { UploadResult } from './interfaces/upload-result.interface';
import { AppConstant, UploadFolder } from '../../common/constants/app.constant';
import { EnvironmentVariables } from '../../config/env.interface';

@Injectable()
export class UploadService {
  private readonly minioClient: Minio.Client;
  private readonly bucketName: string;
  private readonly endpoint: string;
  private readonly port: number;
  private readonly useSSL: boolean;

  constructor(
    private readonly configService: ConfigService<EnvironmentVariables>,
  ) {
    this.endpoint = this.configService.get<string>('MINIO_ENDPOINT') ?? 'localhost';
    this.port = this.configService.get<number>('MINIO_PORT') ?? 9000;
    this.useSSL = this.configService.get<boolean>('MINIO_USE_SSL') ?? false;
    this.bucketName = this.configService.get<string>('MINIO_BUCKET_NAME') ?? 'bakery-files';

    this.minioClient = new Minio.Client({
      endPoint: this.endpoint,
      port: this.port,
      useSSL: this.useSSL,
      accessKey: this.configService.get<string>('MINIO_ACCESS_KEY') ?? 'minioadmin',
      secretKey: this.configService.get<string>('MINIO_SECRET_KEY') ?? 'minioadmin',
    });
  }

  async ensureBucket(): Promise<void> {
    try {
      const exists = await this.minioClient.bucketExists(this.bucketName);
      if (!exists) {
        await this.minioClient.makeBucket(this.bucketName);

        const policy = {
          Version: '2012-10-17',
          Statement: [
            {
              Effect: 'Allow',
              Principal: { AWS: ['*'] },
              Action: ['s3:GetObject'],
              Resource: [`arn:aws:s3:::${this.bucketName}/*`],
            },
          ],
        };
        await this.minioClient.setBucketPolicy(
          this.bucketName,
          JSON.stringify(policy),
        );
      }
    } catch (error) {
      console.error('Error ensuring bucket exists:', error);
      throw new InternalServerErrorException('Failed to initialize storage');
    }
  }

  async uploadImage(
    file: Express.Multer.File,
    folder: UploadFolder,
  ): Promise<UploadResult> {
    this.validateFile(file);

    const extension = this.getFileExtension(file.originalname);
    const fileName = `${folder}/${uuidv4()}.${extension}`;

    try {
      await this.minioClient.putObject(
        this.bucketName,
        fileName,
        file.buffer,
        file.size,
        { 'Content-Type': file.mimetype },
      );

      const url = this.getFileUrl(fileName);

      return {
        url,
        fileName,
        folder,
        size: file.size,
        mimeType: file.mimetype,
      };
    } catch (error) {
      console.error('Error uploading file:', error);
      throw new InternalServerErrorException('Failed to upload file');
    }
  }

  async uploadImages(
    files: Express.Multer.File[],
    folder: UploadFolder,
  ): Promise<UploadResult[]> {
    if (files.length > AppConstant.MAX_UPLOAD_FILES) {
      throw new BadRequestException(
        `Maximum ${AppConstant.MAX_UPLOAD_FILES} files allowed`,
      );
    }

    const uploadPromises = files.map((file) => this.uploadImage(file, folder));
    return Promise.all(uploadPromises);
  }

  async deleteFile(fileUrl: string): Promise<void> {
    try {
      const fileName = this.extractFileNameFromUrl(fileUrl);
      if (fileName) {
        await this.minioClient.removeObject(this.bucketName, fileName);
      }
    } catch (error) {
      console.error('Error deleting file:', error);
      throw new InternalServerErrorException('Failed to delete file');
    }
  }

  private validateFile(file: Express.Multer.File): void {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    if (file.size > AppConstant.MAX_UPLOAD_SIZE) {
      throw new BadRequestException(
        `File size must be less than ${AppConstant.MAX_UPLOAD_SIZE / (1024 * 1024)}MB`,
      );
    }

    const allowedTypes: readonly string[] = AppConstant.ALLOWED_MIME_TYPES;
    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`,
      );
    }
  }

  private getFileExtension(filename: string): string {
    const parts = filename.split('.');
    return parts[parts.length - 1]?.toLowerCase() ?? 'jpg';
  }

  private getFileUrl(fileName: string): string {
    const protocol = this.useSSL ? 'https' : 'http';
    return `${protocol}://${this.endpoint}:${this.port}/${this.bucketName}/${fileName}`;
  }

  private extractFileNameFromUrl(url: string): string | null {
    try {
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/');
      if (pathParts.length >= 3) {
        return pathParts.slice(2).join('/');
      }
      return null;
    } catch {
      return null;
    }
  }
}
