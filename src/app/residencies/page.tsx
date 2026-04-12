'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { residenceApi } from '@/services/residenceApi';
import { Residence } from '@/types/residence';
import { backgrounds, glassPaneCss, statusClasses, colors } from '@/styles/theme';

export default function ResidencesPage() {
    const [homes, setHomes]     = useState<Residence[]>([]);
    const [query, setQuery]     = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        residenceApi.getMyResidences()
            .then(setHomes)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const filtered = query.trim()
        ? homes.filter(r =>
            r.fullAddress?.toLowerCase().includes(query.toLowerCase()) ||
            r.streetAddress?.toLowerCase().includes(query.toLowerCase())
        )
        : homes;

    const onMakePrimary = async (id: number) => {
        await residenceApi.setPrimary(id);
        setHomes(h => h.map(r => ({ ...r, primary: r.id === id })));
    };

    const onToggleActive = async (id: number, currentlyActive: boolean) => {
        if (currentlyActive) await residenceApi.deactivate(id);
        else                 await residenceApi.activate(id);
        setHomes(h => h.map(r => r.id === id ? { ...r, active: !currentlyActive } : r));
    };

    return (
        <div className="min-h-screen py-8 px-4 page-enter" style={{ background: backgrounds.blueMint }}>
            <div className="max-w-5xl mx-auto flex flex-col gap-5">

                <div className="flex items-center justify-between flex-wrap gap-3">
                    <h1 style={{ fontFamily: 'var(--font-heading)', color: colors.heading, fontSize: '2rem', fontWeight: 800 }}>
                        My Residences
                    </h1>
                    <Link href="/residencies/create" className="btn-primary px-4 py-2 text-sm">
                        + Add Residence
                    </Link>
                </div>

                <input
                    className="form-input"
                    placeholder="Search by address..."
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                />

                <div style={glassPaneCss} className="overflow-hidden">
                    {loading ? (
                        <p className="p-8 text-center" style={{ color: colors.muted }}>Loading...</p>
                    ) : filtered.length === 0 ? (
                        <p className="p-8 text-center" style={{ color: colors.muted }}>No residences found.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead style={{ backgroundColor: 'rgba(255,255,255,0.6)' }}>
                                <tr>
                                    {['Address', 'City', 'Type', 'Status', 'Primary', 'Actions'].map(h => (
                                        <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                {filtered.map((r, i) => (
                                    <tr
                                        key={r.id}
                                        className="row-enter"
                                        style={{
                                            animationDelay:  `${i * 40}ms`,
                                            transition:      'background-color 0.15s ease',
                                            backgroundColor: 'transparent',
                                        }}
                                        onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.65)')}
                                        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                                    >
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-medium" style={{ color: colors.heading }}>{r.fullAddress}</p>
                                            {r.flatNumber && <p className="text-xs" style={{ color: colors.muted }}>Flat {r.flatNumber}</p>}
                                        </td>
                                        <td className="px-6 py-4 text-sm" style={{ color: colors.body }}>
                                            {r.city}, {r.postalCode}
                                        </td>
                                        <td className="px-6 py-4 text-sm" style={{ color: colors.body }}>
                                            {r.residenceType}
                                        </td>
                                        <td className="px-6 py-4">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${r.active ? statusClasses['Active'] : statusClasses['Inactive']}`}>
                                                    {r.active ? 'Active' : 'Inactive'}
                                                </span>
                                        </td>
                                        <td className="px-6 py-4">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${r.primary ? statusClasses['Primary'] : statusClasses['Secondary']}`}>
                                                    {r.primary ? 'Primary' : 'Secondary'}
                                                </span>
                                        </td>
                                        <td className="px-6 py-4" style={{ whiteSpace: 'nowrap' }}>
                                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'nowrap' }}>
                                                {!r.primary && (
                                                    <ActionBtn
                                                        label="Make Primary"
                                                        hoverColor={colors.primary}
                                                        onClick={() => onMakePrimary(r.id)}
                                                    />
                                                )}
                                                {r.active ? (
                                                    <ActionBtn
                                                        label="Deactivate"
                                                        baseColor="#d97706"
                                                        hoverColor="#d97706"
                                                        onClick={() => onToggleActive(r.id, true)}
                                                    />
                                                ) : (
                                                    <ActionBtn
                                                        label="Activate"
                                                        baseColor={colors.primary}
                                                        hoverColor={colors.primary}
                                                        onClick={() => onToggleActive(r.id, false)}
                                                    />
                                                )}
                                            </div>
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

function ActionBtn({
                       label,
                       onClick,
                       hoverColor,
                       baseColor,
                   }: {
    label: string;
    onClick: () => void;
    hoverColor: string;
    baseColor?: string;
}) {
    const base = baseColor ?? '#374151';

    return (
        <button
            onClick={onClick}
            style={{
                fontFamily:      'var(--font-body)',
                fontWeight:      600,
                fontSize:        '0.75rem',
                color:           base,
                backgroundColor: '#ffffff',
                border:          `1.5px solid ${base}`,
                borderRadius:    '6px',
                padding:         '4px 10px',
                cursor:          'pointer',
                whiteSpace:      'nowrap',
                transition:      'background-color 0.17s ease, color 0.17s ease, transform 0.14s ease, box-shadow 0.17s ease',
            }}
            onMouseEnter={e => {
                const el = e.currentTarget;
                el.style.backgroundColor = hoverColor;
                el.style.borderColor     = hoverColor;
                el.style.color           = '#ffffff';
                el.style.transform       = 'translateY(-1px)';
                el.style.boxShadow       = `0 3px 10px ${hoverColor}44`;
            }}
            onMouseLeave={e => {
                const el = e.currentTarget;
                el.style.backgroundColor = '#ffffff';
                el.style.borderColor     = base;
                el.style.color           = base;
                el.style.transform       = 'translateY(0)';
                el.style.boxShadow       = 'none';
            }}
            onMouseDown={e => { (e.currentTarget as HTMLElement).style.transform = 'scale(0.95)'; }}
            onMouseUp={e   => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; }}
        >
            {label}
        </button>
    );
}