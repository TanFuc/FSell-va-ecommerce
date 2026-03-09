import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  // Global prefix
  app.setGlobalPrefix('api');

  // Security
  app.use(helmet());

  // CORS
  app.enableCors({
    origin: configService.get<string>('CORS_ORIGIN', '*'),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  });

  // Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Swagger
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Tiệm Bánh Nhà Làm API')
    .setDescription('API documentation for the Homemade Bakery e-commerce platform')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Auth', 'Authentication endpoints')
    .addTag('Users', 'User profile endpoints')
    .addTag('Admin - Users', 'Admin user management')
    .addTag('Categories', 'Public category endpoints')
    .addTag('Admin - Categories', 'Admin category management')
    .addTag('Products', 'Public product endpoints')
    .addTag('Admin - Products', 'Admin product management')
    .addTag('Coupons', 'Coupon validation endpoints')
    .addTag('Admin - Coupons', 'Admin coupon management')
    .addTag('Cart', 'Shopping cart endpoints')
    .addTag('Orders', 'Customer order endpoints')
    .addTag('Admin - Orders', 'Admin order management')
    .addTag('Reviews', 'Product review endpoints')
    .addTag('Admin - Reviews', 'Admin review moderation')
    .addTag('Content', 'Public content endpoints')
    .addTag('Admin - Content', 'Admin content management')
    .addTag('Admin - Upload', 'File upload endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  // Start server
  const port = configService.get<number>('PORT', 3000);
  await app.listen(port);

  logger.log(`Application is running on: http://localhost:${port}`);
  logger.log(`Swagger documentation: http://localhost:${port}/api/docs`);
}

bootstrap();
