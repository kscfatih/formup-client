import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  // Middleware basitleştirildi - auth kontrolü client-side layout'ta yapılıyor
  // Çünkü localStorage server-side okunamaz
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|icons|manifest.json|sw.js|workbox).*)',
  ],
};

