'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { useAuthentication } from '@/hooks/useAuthentication';
import { backgrounds, colors, glassPaneCss } from '@/styles/theme';

interface LoginFormInputs {
    email: string;
    password: string;
}

const schema = Yup.object({
    email: Yup.string().required('Email is required'),
    password: Yup.string().required('Password is required'),
});

export default function LoginPage() {
    const [loading, setLoading] = useState(false);
    const [authError, setAuthError] = useState<string | null>(null);
    const router = useRouter();
    const { login } = useAuthentication();

    const { register, handleSubmit, formState: { errors } } = useForm<LoginFormInputs>({
        resolver: yupResolver(schema),
    });

    const handleLogin = async (data: LoginFormInputs) => {
        setLoading(true);
        setAuthError(null);
        try {
            const ok = await login(data);
            if (ok) router.push('/main');
        } catch (err: any) {
            setAuthError(err?.detail || 'Authentication error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center px-4 page-enter"
            style={{ background: backgrounds.greenCyan }}
        >
            <div style={glassPaneCss} className="w-full max-w-sm p-8">
                <h2
                    className="text-2xl font-bold text-center mb-6"
                    style={{ fontFamily: 'var(--font-heading)', color: colors.heading }}
                >
                    Sign In
                </h2>

                {authError && (
                    <div className="text-red-600 text-sm mb-4 p-3 bg-red-50 border border-red-100 rounded-lg">
                        {authError}
                    </div>
                )}

                <form onSubmit={handleSubmit(handleLogin)} className="flex flex-col gap-4">
                    <div>
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            {...register('email')}
                            className="form-input"
                            placeholder="john@example.com"
                        />
                        {errors.email && <p className="form-error">{errors.email.message}</p>}
                    </div>

                    <div>
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            {...register('password')}
                            className="form-input"
                            placeholder="PasswordExample1234!"
                        />
                        {errors.password && <p className="form-error">{errors.password.message}</p>}
                    </div>

                    <button type="submit" disabled={loading} className="btn-primary w-full mt-1 py-2.5">
                        {loading ? 'Signing In...' : 'Sign In'}
                    </button>
                </form>

                <p className="mt-5 text-center text-sm" style={{ color: colors.muted }}>
                    Don't have an account?{' '}
                    <Link href="/registration" className="text-[#C892DF] hover:underline font-medium">
                        Register
                    </Link>
                </p>
            </div>
        </div>
    );
}
