'use server';
import { cookies } from 'next/headers';

export async function deleteCookies(cookiees: string) {
  const cookiesStore = await cookies();
  cookiesStore.delete(cookiees);
}
