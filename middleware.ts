export { auth as middleware } from '@/auth';

export const config = {
  matcher: ['/dashboard/:path*', '/apply/:path*', '/admin/:path*', '/register/:path*']
};
