import { Global, Module } from '@nestjs/common'
import { LlmDelegateService } from './llm-delegate.service'
import { LLM_PROVIDER } from './llm.interface'

@Global()
@Module({
  providers: [
    {
      provide: LLM_PROVIDER,
      useClass: LlmDelegateService,
    },
  ],
  exports: [LLM_PROVIDER],
})
export class LlmModule {}
