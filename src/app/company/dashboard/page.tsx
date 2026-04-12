'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { residenceApi } from '@/services/residenceApi';
import { Residence } from '@/types/residence';
import { validateToken } from '@/utils/AuthUtils';
import { LOGIN_PATH, COMPANY_CREATE_BILL } from '@/utils/routes';
import { backgrounds, glassPaneCss, statusClasses, colors } from '@/styles/theme';

export default function CompanyDashboardPage() {
    const router = useRouter();
    const [residences, setResidences] = useState<Residence[]>([]);
    const [loading, setLoading]       = useState(true);
    const [error, setError]           = useState('');
    const [search, setSearch]         = useState('');

    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        if (!token || !validateToken(token)) router.push(LOGIN_PATH);
    }, []);

    const fetchResidences = useCallback(async (street: string) => {
        setLoading(true);
        setError('');
        try {
            const data = await residenceApi.getDashboardResidences(street || undefined);
            setResidences(data);
        } catch {
            setError('Failed to load residences');
        } finally {
            setLoading(false);
        }
    }, []);

    // debounced re-fetch on search change
    useEffect(() => {
        const t = setTimeout(() => fetchResidences(search), 300);
        return () => clearTimeout(t);
    }, [search, fetchResidences]);

    return (
        <div className="min-h-screen py-8 px-4 page-enter" style={{ background: backgrounds.greenMint }}>
            <div className="max-w-5xl mx-auto flex flex-col gap-5">

                <h1 className="text-3xl font-bold" style={{ fontFamily: 'var(--font-heading)', color: colors.heading }}>
                    Company Dashboard
                </h1>

                <div className="relative">
                    <input
                        className="form-input"
                        placeholder="Search by street address..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    {loading && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: colors.muted }}>
                            Loading...
                        </span>
                    )}
                </div>

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <div style={glassPaneCss} className="overflow-hidden">
                    {!loading && residences.length === 0 ? (
                        <p className="p-8 text-center" style={{ color: colors.muted }}>No residences found.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-white/60">
                                <tr>
                                    {['Address', 'City', 'Type', 'Status', 'Action'].map(h => (
                                        <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                {residences.map((res, i) => (
                                    <tr
                                        key={res.id}
                                        className="hover:bg-white/70 transition-colors row-enter"
                                        style={{ animationDelay: `${i * 40}ms` }}
                                    >
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-medium" style={{ color: colors.heading }}>{res.fullAddress}</p>
                                        </td>
                                        <td className="px-6 py-4 text-sm" style={{ color: colors.body }}>{res.city}</td>
                                        <td className="px-6 py-4 text-sm" style={{ color: colors.body }}>{res.residenceType}</td>
                                        <td className="px-6 py-4">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${res.active ? statusClasses['Active'] : statusClasses['Inactive']}`}>
                                                    {res.active ? 'Active' : 'Inactive'}
                                                </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() =>
                                                    router.push(`${COMPANY_CREATE_BILL}?residenceId=${res.id}&address=${encodeURIComponent(res.fullAddress)}`)
                                                }
                                                className="btn-primary text-sm px-4 py-2"
                                            >
                                                Send Invoice
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}