import { NextResponse } from 'next/server';
import { z } from 'zod';
import { addToWaitlist } from '@/lib/services/waitlist';

const WaitlistSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = WaitlistSchema.safeParse(body);

    if (!result.success) {
      // ZodError issues is an array of errors
      const firstError = result.error.issues[0]?.message || 'Invalid input';
      return NextResponse.json(
        { error: firstError },
        { status: 400 }
      );
    }

    const { email } = result.data;
    await addToWaitlist(email);

    return NextResponse.json({ message: 'Success' }, { status: 200 });
  } catch (error) {
    console.error('Waitlist API Error:', error);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
