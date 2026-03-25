import { Module } from '@nestjs/common'
import { STORAGE_SERVICE } from './common/constants'
import { HealthController } from './controllers/health.controller'
import { UploadController } from './controllers/upload.controller'
import { ConfigModule } from './modules/config.module'
import { StorageService } from './services/storage.service'

@Module({
  imports: [ConfigModule],
  controllers: [HealthController, UploadController],
  providers: [
    {
      provide: STORAGE_SERVICE,
      useClass: StorageService,
    },
  ],
  exports: [STORAGE_SERVICE],
})
export class AppModule {}
