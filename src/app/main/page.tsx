'use client';

import { useContext, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AuthContext } from '@/context/AuthContext';
import { AuthContextType } from '@/context/types';
import { LOGIN_PATH, BILLS_PAGE, RESIDENCIES_PAGE, COMPANY_DASHBOARD_PAGE } from '@/utils/routes';
import { ROLE_CLIENT, ROLE_COMPANY } from '@/utils/roleConstants';
import { backgrounds, colors } from '@/styles/theme';

export default function MainPage() {
    const { isLoggedIn, userRoles, userName } = useContext(AuthContext) as AuthContextType;
    const router = useRouter();

    useEffect(() => {
        if (!isLoggedIn()) router.replace(LOGIN_PATH);
    }, [isLoggedIn, router]);

    if (!isLoggedIn()) return null;

    const isClient  = userRoles?.includes(ROLE_CLIENT);
    const isCompany = userRoles?.includes(ROLE_COMPANY);

    const displayName = userName
        ? (userName.includes('@') ? userName.split('@')[0] : userName)
        : null;

    return (
        <div
            className="min-h-screen flex flex-col justify-center items-center text-center px-4 page-enter"
            style={{ background: backgrounds.yellowPink }}
        >
            {isClient && (
                <>
                    <h1 className="font-extrabold mb-3" style={{ fontSize: '5.5rem', fontFamily: 'var(--font-heading)', color: colors.heading }}>
                        Hello{displayName ? `, ${displayName}` : ''}!
                    </h1>
                    <p className="text-2xl mb-8 max-w-md" style={{ color: colors.body }}>
                        What would you like to do today?
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 slide-up" style={{ animationDelay: '80ms' }}>
                        <Link href={BILLS_PAGE} className="btn-primary px-8 py-3 text-base">
                            View My Bills
                        </Link>
                        <Link
                            href={RESIDENCIES_PAGE}
                            className="btn-secondary px-8 py-3 text-base"
                        >
                            Manage Residencies
                        </Link>
                    </div>
                </>
            )}

            {isCompany && (
                <>
                    <h1 className="font-extrabold mb-2" style={{ fontSize: '5.5rem', fontFamily: 'var(--font-heading)', color: colors.heading }}>
                        Greetings!
                    </h1>
                    <p className="text-2xl mb-8 max-w-lg" style={{ color: colors.body }}>
                        Send invoices on behalf of{' '}
                        <span style={{ color: colors.secondary, fontWeight: 600 }}>
                            {displayName ?? 'your company'}
                        </span>
                        .
                    </p>
                    <Link href={COMPANY_DASHBOARD_PAGE} className="btn-primary px-8 py-3 text-base slide-up" style={{ animationDelay: '80ms' }}>
                        Go to Dashboard
                    </Link>
                </>
            )}
        </div>
    );
}