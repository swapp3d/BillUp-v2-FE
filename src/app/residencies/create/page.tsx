'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { residenceApi } from '@/services/residenceApi';
import { backgrounds, glassPaneCss, colors } from '@/styles/theme';

const mockAddresses = [
    { full: 'Gedimino pr. 9',            city: 'Vilnius',  postalCode: 'LT-01103', country: 'Lithuania' },
    { full: 'Antakalnio g. 12',           city: 'Vilnius',  postalCode: 'LT-10232', country: 'Lithuania' },
    { full: '10 Downing Street, London',  city: 'London',   postalCode: 'SW1A 2AA', country: 'UK'        },
    { full: 'Brīvības iela 21',           city: 'Riga',     postalCode: 'LV-1010',  country: 'Latvia'    },
    { full: 'Khreshchatyk St, 22',        city: 'Kyiv',     postalCode: '01001',    country: 'Ukraine'   },
    { full: 'Pärnu mnt 10',              city: 'Tallinn',  postalCode: '10148',    country: 'Estonia'   },
    { full: 'Riia 2',                     city: 'Tartu',    postalCode: '51004',    country: 'Estonia'   },
];

export default function CreateResidencePage() {
    const router = useRouter();
    const [values, setValues] = useState({
        streetAddress: '',
        flatNumber: '',
        city: '',
        postalCode: '',
        country: '',
        residenceType: 'FLAT' as 'FLAT' | 'HOUSE',
        isPrimary: false,
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const set = <K extends keyof typeof values>(key: K, val: typeof values[K]) =>
        setValues(v => ({ ...v, [key]: val }));

    const handleStreetChange = (val: string) => {
        set('streetAddress', val);
        const match = mockAddresses.find(a => a.full === val);
        if (match) {
            setValues(v => ({ ...v, streetAddress: val, city: match.city, postalCode: match.postalCode, country: match.country }));
        }
    };

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            await residenceApi.createResidence({
                streetAddress: values.streetAddress,
                flatNumber:    values.flatNumber || undefined,
                city:          values.city,
                postalCode:    values.postalCode,
                country:       values.country,
                residenceType: values.residenceType,
                isPrimary:     values.isPrimary,
            });
            router.push('/residencies');
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen py-10 px-4 flex justify-center items-start page-enter" style={{ background: backgrounds.blueMint }}>
            <form onSubmit={onSubmit} style={glassPaneCss} className="w-full max-w-md p-8 flex flex-col gap-4">
                <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-heading)', color: colors.heading }}>
                    Add a New Residence
                </h2>

                <div>
                    <label className="form-label">Street Address</label>
                    <input
                        list="addr-list"
                        value={values.streetAddress}
                        onChange={e => handleStreetChange(e.target.value)}
                        required
                        placeholder="Start typing..."
                        className="form-input"
                    />
                    <datalist id="addr-list">
                        {mockAddresses.map(a => <option key={a.full} value={a.full} />)}
                    </datalist>
                </div>

                <div>
                    <label className="form-label">Flat Number (optional)</label>
                    <input value={values.flatNumber} onChange={e => set('flatNumber', e.target.value)} placeholder="Apt 5B" className="form-input" />
                </div>

                {([['city', 'City'], ['postalCode', 'Postal Code'], ['country', 'Country']] as const).map(([key, label]) => (
                    <div key={key}>
                        <label className="form-label">{label}</label>
                        <input
                            value={values[key]}
                            onChange={e => set(key, e.target.value)}
                            required
                            className="form-input"
                        />
                    </div>
                ))}

                <div>
                    <label className="form-label">Type</label>
                    <select value={values.residenceType} onChange={e => set('residenceType', e.target.value as 'FLAT' | 'HOUSE')} className="form-input">
                        <option value="FLAT">Flat</option>
                        <option value="HOUSE">House</option>
                    </select>
                </div>

                <label className="flex items-center gap-2 cursor-pointer text-sm" style={{ color: colors.body }}>
                    <input
                        type="checkbox"
                        checked={values.isPrimary}
                        onChange={e => set('isPrimary', e.target.checked)}
                        className="rounded"
                    />
                    Make this my primary residence
                </label>

                {error && <p className="form-error">{error}</p>}

                <div className="flex gap-3 mt-1">
                    <button type="submit" disabled={submitting} className="btn-primary flex-1 py-2.5">
                        {submitting ? 'Creating...' : 'Create'}
                    </button>
                    <button type="button" onClick={() => router.back()} disabled={submitting} className="btn-secondary flex-1 py-2.5">
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}