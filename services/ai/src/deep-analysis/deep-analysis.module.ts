import { Module } from '@nestjs/common'
import { PromptModule } from '../prompt/prompt.module'
import { DeepAnalysisRouter } from './deep-analysis.router'
import { DeepAnalysisService } from './deep-analysis.service'
import { SEARCH_PROVIDER } from './search/search.interface'
import { WebSearchProvider } from './search/web-search.provider'

@Module({
  imports: [PromptModule],
  controllers: [DeepAnalysisRouter],
  providers: [
    DeepAnalysisService,
    {
      provide: SEARCH_PROVIDER,
      useClass: WebSearchProvider,
    },
  ],
  exports: [DeepAnalysisService],
})
export class DeepAnalysisModule {}
