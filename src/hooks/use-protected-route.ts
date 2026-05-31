import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAppStore } from '@/store/use-app-store';

interface RouteConfig {
  path: string;
  allowedRoles: string[];
  redirectTo?: string;
}

const routeConfigs: RouteConfig[] = [
  { path: '/dashboard/company/ats', allowedRoles: ['company'], redirectTo: '/dashboard/company/ats' },
  { path: '/dashboard/company/talent', allowedRoles: ['company'], redirectTo: '/dashboard/company/talent' },
  { path: '/dashboard/company', allowedRoles: ['company'], redirectTo: '/dashboard/company' },
  { path: '/dashboard/university', allowedRoles: ['university'], redirectTo: '/dashboard/university' },
  { path: '/dashboard/mentor', allowedRoles: ['mentor'], redirectTo: '/dashboard/mentor' },
  { path: '/dashboard', allowedRoles: ['student'], redirectTo: '/dashboard' },
  { path: '/admin/students', allowedRoles: ['admin'], redirectTo: '/admin/students' },
  { path: '/admin/companies', allowedRoles: ['admin'], redirectTo: '/admin/companies' },
  { path: '/admin/universities', allowedRoles: ['admin'], redirectTo: '/admin/universities' },
  { path: '/admin/mentors', allowedRoles: ['admin'], redirectTo: '/admin/mentors' },
  { path: '/admin/internships', allowedRoles: ['admin'], redirectTo: '/admin/internships' },
  { path: '/admin/moderation', allowedRoles: ['admin'], redirectTo: '/admin/moderation' },
  { path: '/admin/ai-monitoring', allowedRoles: ['admin'], redirectTo: '/admin/ai-monitoring' },
  { path: '/admin/leaderboard', allowedRoles: ['admin'], redirectTo: '/admin/leaderboard' },
  { path: '/admin/content', allowedRoles: ['admin'], redirectTo: '/admin/content' },
  { path: '/admin/users', allowedRoles: ['admin'], redirectTo: '/admin/users' },
  { path: '/admin/applications', allowedRoles: ['admin'], redirectTo: '/admin/applications' },
  { path: '/admin/analytics', allowedRoles: ['admin'], redirectTo: '/admin/analytics' },
  { path: '/admin/notifications', allowedRoles: ['admin'], redirectTo: '/admin/notifications' },
  { path: '/admin/settings', allowedRoles: ['admin'], redirectTo: '/admin/settings' },
  { path: '/admin', allowedRoles: ['admin'], redirectTo: '/admin' },
];

const publicRoutes = ['/auth/login', '/auth/register', '/auth/reset-password', '/internships', '/about'];

export function useProtectedRoute() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading } = useAppStore();

  useEffect(() => {
    console.log('Protected route check:', { pathname, user, isLoading, userRole: user?.role, tempRole: user?.tempRole });

    if (isLoading) return;

    // Use effective role: prefer Firestore role, fall back to tempRole
    const effectiveRole = user?.role || user?.tempRole;

    // Wait for role to load before making routing decisions
    if (user && !effectiveRole) {
      console.log('Waiting for role to load from Firestore...');
      return;
    }

    // Allow public routes (handle home page separately)
    const isPublicRoute =
      pathname === '/' ||
      publicRoutes.some(route => pathname?.startsWith(route));

    if (isPublicRoute) {
      // Redirect authenticated users from auth pages to their dashboard
      if (pathname?.startsWith('/auth') && user && effectiveRole) {
        if (effectiveRole === 'student') {
          router.replace('/dashboard');
        } else if (effectiveRole === 'company') {
          router.replace('/dashboard/company');
        } else if (effectiveRole === 'university') {
          router.replace('/dashboard/university');
        } else if (effectiveRole === 'mentor') {
          router.replace('/dashboard/mentor');
        } else if (effectiveRole === 'admin') {
          router.replace('/admin');
        }
        return;
      }
      return;
    }

    // Redirect authenticated users to their dashboard if on landing page
    if (pathname === '/' && user) {
      if (effectiveRole === 'student') {
        router.replace('/dashboard');
      } else if (effectiveRole === 'company') {
        router.replace('/dashboard/company');
      } else if (effectiveRole === 'university') {
        router.replace('/dashboard/university');
      } else if (effectiveRole === 'mentor') {
        router.replace('/dashboard/mentor');
      } else if (effectiveRole === 'admin') {
        router.replace('/admin');
      }
      return;
    }

    // Check if user is authenticated for protected routes
    if (!user && (pathname?.startsWith('/dashboard') || pathname?.startsWith('/admin'))) {
      console.log('Redirecting to login - no user on protected route');
      router.replace('/auth/login');
      return;
    }

    // Check route permissions (sorted by longest path first)
    if (user) {
      const routeConfig = routeConfigs.find(config =>
        pathname?.startsWith(config.path)
      );

      if (routeConfig) {
        const hasAccess = effectiveRole ? routeConfig.allowedRoles.includes(effectiveRole) : false;

        if (!hasAccess) {
          router.replace('/forbidden');
          return;
        }
      }
    }
  }, [user, isLoading, pathname, router]);

  return { user, isLoading, isAuthorized: checkAuthorization(pathname, user) };
}

function checkAuthorization(pathname: string | null, user: any): boolean {
  if (!pathname) return false;

  const isPublicRoute =
    pathname === '/' ||
    publicRoutes.some(route => pathname.startsWith(route));

  if (isPublicRoute) return true;
  if (!user) return false;

  const routeConfig = routeConfigs.find(config => pathname.startsWith(config.path));
  if (!routeConfig) return false;

  const effectiveRole = user.role || user.tempRole;
  return effectiveRole ? routeConfig.allowedRoles.includes(effectiveRole) : false;
}
