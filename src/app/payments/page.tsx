'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { billApi } from '@/services/billApi';
import { Bill } from '@/types/bill';
import axios from 'axios';
import { API_URL } from '@/utils/apiConstants';
import { validateToken } from '@/utils/AuthUtils';
import { LOGIN_PATH } from '@/utils/routes';
import { backgrounds, glassPaneCss, colors } from '@/styles/theme';

export default function PaymentPageWrapper() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center" style={{ background: backgrounds.yellowPurple }}>
                <p style={{ color: colors.muted }}>Loading...</p>
            </div>
        }>
            <PaymentPage />
        </Suspense>
    );
}

function PaymentPage() {
    const router       = useRouter();
    const searchParams = useSearchParams();
    const billId       = searchParams.get('billId');

    const [bill, setBill]             = useState<Bill | null>(null);
    const [methodToken, setMethodToken] = useState('');
    const [provider, setProvider]     = useState('PAYPAL');
    const [loading, setLoading]       = useState(false);
    const [fetchingBill, setFetching] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        if (!token || !validateToken(token)) {
            router.replace(LOGIN_PATH);
            return;
        }
        billApi.getMyBills()
            .then(bills => {
                const found = bills.find(b => b.id === Number(billId));
                if (found) setBill(found);
            })
            .catch(console.error)
            .finally(() => setFetching(false));
    }, [billId]);

    const handlePay = async () => {
        const token  = localStorage.getItem('accessToken');
        const userId = localStorage.getItem('userId');
        if (!token || !userId || !bill) {
            alert('Session expired. Please log in again.');
            router.replace(LOGIN_PATH);
            return;
        }
        if (!methodToken.trim()) {
            alert('Please enter a payment token.');
            return;
        }
        setLoading(true);
        try {
            await axios.post(
                `${API_URL}/payment/pay`,
                {
                    billId:      bill.id,
                    userId:      Number(userId),
                    amount:      bill.remainingAmount > 0 ? bill.remainingAmount : bill.amount,
                    provider,
                    methodToken,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert('Payment successful!');
            router.push('/bills');
        } catch (err: any) {
            alert('Payment failed: ' + (err.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center px-4 page-enter"
            style={{ background: backgrounds.yellowPurple }}
        >
            <div style={glassPaneCss} className="w-full max-w-md p-8 flex flex-col gap-4">

                <h2 style={{ fontFamily: 'var(--font-heading)', color: colors.heading, fontSize: '1.5rem', fontWeight: 700, textAlign: 'center' }}>
                    Confirm Payment
                </h2>

                {fetchingBill ? (
                    <p className="text-center text-sm" style={{ color: colors.muted }}>Loading bill details...</p>
                ) : bill ? (
                    <div className="rounded-xl p-4 text-center border 1.5px border-[#d1d5db]" style={{ backgroundColor: 'rgba(255,255,255,0.3)' }}>
                        <p className="font-semibold" style={{ color: colors.heading }}>{bill.name}</p>
                        <p className="text-sm mt-0.5" style={{ color: colors.muted }}>{bill.companyName}</p>
                        <p className="text-2xl font-bold mt-2" style={{ color: colors.heading }}>
                            ${(bill.remainingAmount > 0 ? bill.remainingAmount : bill.amount).toFixed(2)}
                        </p>
                    </div>
                ) : (
                    <p className="text-center text-sm" style={{ color: '#dc2626' }}>Bill not found.</p>
                )}

                <div>
                    <label className="form-label">Payment Token</label>
                    <input
                        className="form-input"
                        placeholder="e.g. tok_visa_4242"
                        value={methodToken}
                        onChange={e => setMethodToken(e.target.value)}
                    />
                </div>

                <div>
                    <label className="form-label">Provider</label>
                    <input
                        className="form-input"
                        placeholder="PAYPAL / STRIPE"
                        value={provider}
                        onChange={e => setProvider(e.target.value)}
                    />
                </div>

                <button
                    onClick={handlePay}
                    disabled={loading || !bill}
                    className="btn-primary w-full py-2.5"
                    style={{ marginTop: '4px' }}
                >
                    {loading ? 'Processing...' : 'Pay Now'}
                </button>
            </div>
        </div>
    );
}