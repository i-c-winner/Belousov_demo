// middleware.ts
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getBaseUrl, getBDUrl } from '@/servicies/url/getUrl';
import appConfig from '@/config/config.json';

const { CONSTANTS, ATTEMPT_COUNT } = appConfig;

const GRAPHQL_ENDPOINT = getBDUrl();
const fullApiUrlLogin = getBaseUrl() + 'api/login';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const accessToken = request.cookies.get('accessToken');
  const protectedRoutes = ['/dashboards', '/enterPage'];
  const publicRoutes = ['/'];

  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));
  const isPublicRoute = publicRoutes.includes(pathname);

  if (isProtectedRoute && !accessToken) {
    const url = new URL('/', request.url);
    url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
  }

  if (isPublicRoute && accessToken && pathname === '/') {
    return NextResponse.redirect(new URL('/enterPage', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/login', '/dashboards/:path*', '/enterPage', '/'],
};
