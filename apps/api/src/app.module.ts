import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { ClsModule } from '@/cls/cls.module';
import { configuration, validate } from '@/config/configuration';
import { LoggerModule } from '@/logger/logger.module';
import { MailModule } from '@/mail/mail.module';
import { AuthModule } from '@/modules/auth/auth.module';
import { CartModule } from '@/modules/cart/cart.module';
import { CategoriesModule } from '@/modules/categories/categories.module';
import { ChatModule } from '@/modules/chat/chat.module';
import { DiscountsModule } from '@/modules/discounts/discounts.module';
import { HealthModule } from '@/modules/health/health.module';
import { NewsletterModule } from '@/modules/newsletter/newsletter.module';
import { OrdersModule } from '@/modules/orders/orders.module';
import { PaymentsModule } from '@/modules/payments/payments.module';
import { ProductsModule } from '@/modules/products/products.module';
import { SearchModule } from '@/modules/search/search.module';
import { UploadsModule } from '@/modules/uploads/uploads.module';
import { PrismaModule } from '@/prisma/prisma.module';
import { QueuesModule } from '@/queues/queues.module';

import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [configuration],
      isGlobal: true,
      validate,
      // Single source of truth: monorepo root .env. cwd is apps/api when
      // running `pnpm --filter @repo/api dev`, so ../../.env points to root.
      envFilePath: ['.env', '../../.env'],
    }),
    ClsModule,
    LoggerModule,
    PrismaModule,
    HealthModule,
    AuthModule,
    CartModule,
    CategoriesModule,
    ChatModule,
    DiscountsModule,
    NewsletterModule,
    OrdersModule,
    PaymentsModule,
    ProductsModule,
    SearchModule,
    UploadsModule,
    MailModule,
    QueuesModule,
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.get<number>('THROTTLE_TTL') ?? 60_000,
          limit: config.get<number>('THROTTLE_LIMIT') ?? 10,
          // Also skips the per-route @Throttle overrides (e.g. auth login).
          skipIf: (): boolean =>
            config.get<boolean>('THROTTLE_ENABLED') === false,
        },
      ],
    }),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
