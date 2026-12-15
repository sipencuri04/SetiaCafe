
import { type NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export async function middleware(request: NextRequest) {
    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    })

    // Check if Supabase keys are available
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
        // If keys are missing, we can't run Supabase auth.
        // Allow the request to proceed for public routes, but potentially fail on protected ones later or show error.
        console.warn("Supabase keys are missing. Middleware skipping auth check.");
        return response;
    }

    try {
        // Create supabase client with cookie handling
        const supabase = createServerClient(
            supabaseUrl,
            supabaseKey,
            {
                cookies: {
                    getAll() {
                        return request.cookies.getAll()
                    },
                    setAll(cookiesToSet) {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            request.cookies.set(name, value)
                        )
                        response = NextResponse.next({
                            request: {
                                headers: request.headers,
                            },
                        })
                        cookiesToSet.forEach(({ name, value, options }) =>
                            response.cookies.set(name, value, options)
                        )
                    },
                },
            }
        )

        // Refresh session
        const {
            data: { user },
        } = await supabase.auth.getUser()

        // Protect /admin routes (except login)
        if (request.nextUrl.pathname.startsWith('/admin') && !request.nextUrl.pathname.startsWith('/admin/login') && !user) {
            return NextResponse.redirect(new URL('/admin/login', request.url))
        }

        // Redirect authenticated user from login to dashboard
        if (request.nextUrl.pathname.startsWith('/admin/login') && user) {
            return NextResponse.redirect(new URL('/admin/dashboard', request.url))
        }
    } catch (e) {
        console.error("Middleware Supabase Error:", e);
        // Continue even if Supabase fails (e.g. invalid URL format)
    }

    return response
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
