import { revalidateTag } from 'next/cache';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

// Called after an admin edit so customers see it straight away.
export async function POST(request) {
  const authorization = request.headers.get('authorization');
  if (!authorization) return Response.json({ message: 'Not authorized' }, { status: 401 });
  try {
    const check = await fetch(`${API}/auth/me`, { headers: { authorization }, cache: 'no-store' });
    if (!check.ok) return Response.json({ message: 'Not authorized' }, { status: 401 });
  } catch {
    return Response.json({ message: 'Shop server is not answering' }, { status: 503 });
  }
  revalidateTag('shop', { expire: 0 });
  return Response.json({ refreshed: true });
}
