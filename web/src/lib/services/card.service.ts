import { z } from 'zod';
export class CardService {
  static async createCard(profileId: string) {
    return { status: 'active', number: '**** 4532' };
  }
}
