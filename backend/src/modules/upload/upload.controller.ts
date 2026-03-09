import {
  Controller,
  Post,
  Delete,
  Body,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  Query,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiConsumes,
  ApiBody,
  ApiBearerAuth,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { UploadService } from './upload.service';
import { UploadResult } from './interfaces/upload-result.interface';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { AppConstant, UploadFolder } from '../../common/constants/app.constant';

class DeleteFileDto {
  fileUrl!: string;
}

@ApiTags('Upload')
@ApiBearerAuth()
@Controller('admin/upload')
@Roles(Role.ADMIN)
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('image')
  @ApiOperation({ summary: 'Upload single image' })
  @ApiConsumes('multipart/form-data')
  @ApiQuery({
    name: 'folder',
    enum: Object.values(AppConstant.UPLOAD_FOLDERS),
    required: true,
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Image uploaded successfully' })
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @Query('folder') folder: UploadFolder,
  ): Promise<UploadResult> {
    return this.uploadService.uploadImage(file, folder);
  }

  @Post('images')
  @ApiOperation({ summary: 'Upload multiple images (max 10)' })
  @ApiConsumes('multipart/form-data')
  @ApiQuery({
    name: 'folder',
    enum: Object.values(AppConstant.UPLOAD_FOLDERS),
    required: true,
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Images uploaded successfully' })
  @UseInterceptors(FilesInterceptor('files', AppConstant.MAX_UPLOAD_FILES))
  async uploadImages(
    @UploadedFiles() files: Express.Multer.File[],
    @Query('folder') folder: UploadFolder,
  ): Promise<UploadResult[]> {
    return this.uploadService.uploadImages(files, folder);
  }

  @Delete()
  @ApiOperation({ summary: 'Delete file by URL' })
  @ApiResponse({ status: 200, description: 'File deleted successfully' })
  async deleteFile(@Body() dto: DeleteFileDto): Promise<{ message: string }> {
    await this.uploadService.deleteFile(dto.fileUrl);
    return { message: 'File deleted successfully' };
  }
}
