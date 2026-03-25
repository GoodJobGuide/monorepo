import type { DatabaseClient } from '@goodjob/db'
import {
  createChannelIdentity,
  getChannelIdentity,
  getChannelIdentityByMode,
  getUserChannelIdentities,
  listChannelAnonymousNames,
  updateChannelIdentityActive,
} from '@goodjob/db'
import { Inject, Injectable } from '@nestjs/common'
import { DATABASE_CLIENT } from '../common/constants'
import { generateAnonymousName } from './names'

const MAX_NAME_RETRIES = 10

@Injectable()
export class IdentityService {
  constructor(
    @Inject(DATABASE_CLIENT) private readonly db: DatabaseClient,
  ) {}

  /**
   * Get existing identity for (channelId, userId, mode), or create one.
   * For anonymous mode, generates a unique name with dedup retry.
   * Also sets the identity as the active one.
   */
  async getOrCreateIdentity(
    channelId: bigint,
    userId: bigint,
    mode: 'public' | 'anonymous',
  ) {
    // Check if identity already exists for this mode
    const existing = await getChannelIdentityByMode(this.db, channelId, userId, mode)
    if (existing) {
      // Activate this mode
      await updateChannelIdentityActive(this.db, channelId, userId, mode)
      return existing
    }

    // For anonymous mode, generate a unique name
    let anonymousName: string | undefined
    let anonymousSeed: string | undefined

    if (mode === 'anonymous') {
      const existingNames = await listChannelAnonymousNames(this.db, channelId)

      let attempts = 0
      while (attempts < MAX_NAME_RETRIES) {
        const generated = generateAnonymousName()
        if (!existingNames.has(generated.name)) {
          anonymousName = generated.name
          anonymousSeed = generated.seed
          break
        }
        attempts++
      }

      // If all retries exhausted, use the last generated name with a suffix
      if (!anonymousName) {
        const fallback = generateAnonymousName()
        anonymousName = `${fallback.name}#${Date.now().toString(36).slice(-4)}`
        anonymousSeed = fallback.seed
      }
    }

    const identity = await createChannelIdentity(this.db, {
      channelId,
      userId,
      mode,
      anonymousName,
      anonymousSeed,
    })

    // Activate this mode
    await updateChannelIdentityActive(this.db, channelId, userId, mode)

    return identity
  }

  /**
   * Switch the user's active mode in a channel.
   * If no identity exists for the new mode, creates one first.
   */
  async switchMode(
    channelId: bigint,
    userId: bigint,
    newMode: 'public' | 'anonymous',
  ) {
    // Ensure the target mode identity exists (creates if needed)
    const identity = await this.getOrCreateIdentity(channelId, userId, newMode)
    return identity
  }

  /**
   * Return the currently active identity for a user in a channel.
   */
  async getActiveIdentity(channelId: bigint, userId: bigint) {
    return getChannelIdentity(this.db, channelId, userId)
  }

  /**
   * Return all identities (both public and anonymous) for a user in a channel.
   */
  async getIdentities(channelId: bigint, userId: bigint) {
    return getUserChannelIdentities(this.db, channelId, userId)
  }
}
