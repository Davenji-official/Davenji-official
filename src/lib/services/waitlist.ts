import fs from 'fs/promises';
import path from 'path';

export interface WaitlistEntry {
  email: string;
  timestamp: string;
}

const WAITLIST_FILE = path.join(process.cwd(), 'waitlist.json');

export async function addToWaitlist(email: string): Promise<void> {
  let waitlist: WaitlistEntry[] = [];

  try {
    const data = await fs.readFile(WAITLIST_FILE, 'utf8');
    waitlist = JSON.parse(data);
  } catch (error: any) {
    if (error.code !== 'ENOENT') {
      console.error('Error reading waitlist file:', error);
      throw new Error('Failed to read waitlist');
    }
  }

  // Check if already exists
  if (waitlist.some(entry => entry.email === email)) {
    return;
  }

  waitlist.push({
    email,
    timestamp: new Date().toISOString(),
  });

  try {
    await fs.writeFile(WAITLIST_FILE, JSON.stringify(waitlist, null, 2));
  } catch (error) {
    console.error('Error writing to waitlist file:', error);
    throw new Error('Failed to save to waitlist');
  }
}
