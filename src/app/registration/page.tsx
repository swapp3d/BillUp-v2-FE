'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthentication } from '@/hooks/useAuthentication';
import { RegistrationForm, ResidenceRequest } from '@/app/registration/types';
import { backgrounds, colors, glassPaneCss } from '@/styles/theme';

const mockAddresses = [
    { full: 'Gedimino pr. 9',            city: 'Vilnius',  postalCode: 'LT-01103', country: 'Lithuania' },
    { full: 'Antakalnio g. 12',           city: 'Vilnius',  postalCode: 'LT-10232', country: 'Lithuania' },
    { full: '10 Downing Street, London',  city: 'London',   postalCode: 'SW1A 2AA', country: 'UK'        },
    { full: 'Brīvības iela 21',           city: 'Riga',     postalCode: 'LV-1010',  country: 'Latvia'    },
    { full: 'Khreshchatyk St, 22',        city: 'Kyiv',     postalCode: '01001',    country: 'Ukraine'   },
    { full: 'Pärnu mnt 10',              city: 'Tallinn',  postalCode: '10148',    country: 'Estonia'   },
    { full: 'Riia 2',                     city: 'Tartu',    postalCode: '51004',    country: 'Estonia'   },
];

const defaultResidence: ResidenceRequest = {
    streetAddress: '',
    flatNumber: '',
    city: '',
    postalCode: '',
    country: '',
    residenceType: 'HOUSE',
    isPrimary: true,
};

export default function RegistrationPage() {
    const [form, setForm] = useState<RegistrationForm>({
        name: '', surname: '', email: '', password: '', phoneNumber: '',
        role: 'CLIENT',
        residenceRequest: { ...defaultResidence },
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const router = useRouter();
    const { registerUser } = useAuthentication();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        if (name.startsWith('res_')) {
            const key = name.replace('res_', '') as keyof ResidenceRequest;
            const match = key === 'streetAddress' ? mockAddresses.find(a => a.full === value) : null;
            setForm(prev => ({
                ...prev,
                residenceRequest: {
                    ...prev.residenceRequest!,
                    [key]: value,
                    ...(match ? { city: match.city, postalCode: match.postalCode, country: match.country } : {}),
                },
            }));
            return;
        }

        if (name === 'role') {
            setForm(prev => ({
                ...prev,
                role: value as 'CLIENT' | 'COMPANY',
                ...(value === 'COMPANY'
                    ? { surname: '', residenceRequest: undefined }
                    : !prev.residenceRequest
                    ? { residenceRequest: { ...defaultResidence } }
                    : {}),
            }));
            return;
        }

        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        try {
            await registerUser(form);
            setSuccess('Registration successful! Redirecting...');
            setTimeout(() => router.push('/login'), 1500);
        } catch (err: any) {
            setError(err?.message || 'Registration failed');
        }
    };

    return (
        <div
            className="min-h-screen py-10 px-4 flex justify-center items-start page-enter"
            style={{ background: backgrounds.greenCyan }}
        >
            <form
                onSubmit={handleSubmit}
                style={glassPaneCss}
                className="w-full max-w-md p-8 flex flex-col gap-4"
            >
                <h2
                    className="text-2xl font-bold text-center"
                    style={{ fontFamily: 'var(--font-heading)', color: colors.heading }}
                >
                    Register
                </h2>

                {error   && <p className="text-red-500 text-sm">{error}</p>}
                {success && <p className="text-[#10b981] text-sm">{success}</p>}

                <div>
                    <label className="form-label">Role</label>
                    <select name="role" value={form.role} onChange={handleChange} className="form-input">
                        <option value="CLIENT">Client</option>
                        <option value="COMPANY">Company</option>
                    </select>
                </div>

                <div>
                    <label className="form-label">Name</label>
                    <input name="name" value={form.name} onChange={handleChange} required placeholder="John" className="form-input" />
                </div>

                {form.role === 'CLIENT' && (
                    <div>
                        <label className="form-label">Surname</label>
                        <input name="surname" value={form.surname} onChange={handleChange} required placeholder="Doe" className="form-input" />
                    </div>
                )}

                <div>
                    <label className="form-label">Email</label>
                    <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="john@example.com" className="form-input" />
                </div>

                <div>
                    <label className="form-label">Password</label>
                    <input name="password" type="password" value={form.password} onChange={handleChange} required placeholder="Min 8 chars, mixed case + symbol" className="form-input" />
                </div>

                <div>
                    <label className="form-label">Phone Number</label>
                    <input name="phoneNumber" value={form.phoneNumber} onChange={handleChange} required placeholder="+37061234567" className="form-input" />
                </div>

                {form.role === 'CLIENT' && form.residenceRequest && (
                    <>
                        <hr className="border-gray-200" />
                        <h3 className="font-semibold" style={{ fontFamily: 'var(--font-heading)', color: colors.heading }}>
                            Residence Info
                        </h3>

                        <div>
                            <label className="form-label">Street Address</label>
                            <input
                                list="address-list"
                                name="res_streetAddress"
                                value={form.residenceRequest.streetAddress}
                                onChange={handleChange}
                                required
                                placeholder="Start typing..."
                                className="form-input"
                            />
                            <datalist id="address-list">
                                {mockAddresses.map(a => <option key={a.full} value={a.full} />)}
                            </datalist>
                        </div>

                        <div>
                            <label className="form-label">Flat Number (optional)</label>
                            <input name="res_flatNumber" value={form.residenceRequest.flatNumber} onChange={handleChange} placeholder="Apt 5B" className="form-input" />
                        </div>

                        {(['city', 'postalCode', 'country'] as const).map(field => (
                            <div key={field}>
                                <label className="form-label capitalize">{field.replace(/([A-Z])/g, ' $1')}</label>
                                <input
                                    name={`res_${field}`}
                                    value={form.residenceRequest![field]}
                                    onChange={handleChange}
                                    required
                                    className="form-input"
                                />
                            </div>
                        ))}

                        <div>
                            <label className="form-label">Residence Type</label>
                            <select name="res_residenceType" value={form.residenceRequest.residenceType} onChange={handleChange} className="form-input">
                                <option value="HOUSE">House</option>
                                <option value="FLAT">Flat</option>
                            </select>
                        </div>
                    </>
                )}

                <button type="submit" className="btn-primary w-full py-2.5 mt-1">
                    Register
                </button>

                <p className="text-center text-sm" style={{ color: colors.muted }}>
                    Already have an account?{' '}
                    <Link href="/login" className="text-[#C892DF] hover:underline font-medium">Sign in</Link>
                </p>
            </form>
        </div>
    );
}
