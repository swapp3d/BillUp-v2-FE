'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { billApi } from '@/services/billApi';
import { Bill, BillStatus, BillPriority, BillType } from '@/types/bill';
import { validateToken } from '@/utils/AuthUtils';
import { LOGIN_PATH } from '@/utils/routes';
import { backgrounds, glassPaneCss, statusClasses, priorityClasses, colors } from '@/styles/theme';

const formatDate     = (d: string) => new Date(d).toLocaleDateString();
const formatCurrency = (n: number) => `$${n.toFixed(2)}`;

const BILL_TYPE_LABELS: Record<BillType, string> = {
    [BillType.ELECTRICITY]:   'Electricity',
    [BillType.COLD_WATER]:    'Cold Water',
    [BillType.HOT_WATER]:     'Hot Water',
    [BillType.GAS]:           'Gas',
    [BillType.INTERNET]:      'Internet',
    [BillType.HOUSE_SERVICE]: 'House Service',
};

type FilterKey = 'all' | 'open' | 'paid' | 'overdue';
const FILTERS: { key: FilterKey; label: string }[] = [
    { key: 'all',     label: 'All'     },
    { key: 'open',    label: 'Open'    },
    { key: 'paid',    label: 'Paid'    },
    { key: 'overdue', label: 'Overdue' },
];

// Paid bills sink to the bottom within any filter view
function sortBills(bills: Bill[]): Bill[] {
    return [...bills].sort((a, b) => {
        const aPaid = a.status === BillStatus.PAID ? 1 : 0;
        const bPaid = b.status === BillStatus.PAID ? 1 : 0;
        return aPaid - bPaid;
    });
}

export default function UserBillsPage() {
    const [bills, setBills]     = useState<Bill[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError]     = useState('');
    const [filter, setFilter]   = useState<FilterKey>('all');
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        if (!token || !validateToken(token)) {
            router.push(LOGIN_PATH);
            return;
        }
        billApi.getMyBills()
            .then(setBills)
            .catch(e => setError(e.response?.data?.message || 'Failed to fetch bills'))
            .finally(() => setLoading(false));
    }, []);

    const filtered = sortBills(bills.filter(b => {
        if (filter === 'open')    return b.status   === BillStatus.OPEN;
        if (filter === 'paid')    return b.status   === BillStatus.PAID;
        if (filter === 'overdue') return b.priority === BillPriority.OVERDUE;
        return true;
    }));

    const openCount   = bills.filter(b => b.status === BillStatus.OPEN).length;
    const paidCount   = bills.filter(b => b.status === BillStatus.PAID).length;
    const outstanding = bills.filter(b => b.status === BillStatus.OPEN).reduce((s, b) => s + b.remainingAmount, 0);

    if (loading) return <Splash text="Loading bills..."  bg={backgrounds.yellowPurple} />;
    if (error)   return <Splash text={error}             bg={backgrounds.yellowPurple} isError />;

    return (
        <div className="min-h-screen py-8 px-4 page-enter" style={{ background: backgrounds.yellowPurple }}>
            <div className="max-w-6xl mx-auto flex flex-col gap-5">

                <h1 style={{ fontFamily: 'var(--font-heading)', color: colors.heading, fontSize: '2rem', fontWeight: 800 }}>
                    My Bills
                </h1>

                {/* Summary cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Total',       value: bills.length,                color: colors.heading },
                        { label: 'Open',        value: openCount,                   color: '#d97706'      },
                        { label: 'Paid',        value: paidCount,                   color: colors.primary },
                        { label: 'Outstanding', value: formatCurrency(outstanding), color: '#dc2626'      },
                    ].map(({ label, value, color }, i) => (
                        <div
                            key={label}
                            className="bg-white rounded-xl shadow-sm p-4 slide-up"
                            style={{ animationDelay: `${i * 55}ms` }}
                        >
                            <p className="text-sm" style={{ color: colors.muted }}>{label}</p>
                            <p className="text-2xl font-bold" style={{ color }}>{value}</p>
                        </div>
                    ))}
                </div>

                {/* Filter buttons — use .btn-secondary + .is-active for selected */}
                <div className="flex gap-2 flex-wrap">
                    {FILTERS.map(({ key, label }) => (
                        <button
                            key={key}
                            onClick={() => setFilter(key)}
                            className={`btn-secondary px-4 py-1.5 text-sm${filter === key ? ' is-active' : ''}`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {/* Table */}
                <div style={glassPaneCss} className="overflow-hidden">
                    {filtered.length === 0 ? (
                        <p className="p-8 text-center" style={{ color: colors.muted }}>No bills found.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead style={{ backgroundColor: 'rgba(255,255,255,0.6)' }}>
                                <tr>
                                    {['Bill', 'Amount', 'Due Date', 'Status', 'Priority', 'Company', 'Action'].map(h => (
                                        <th
                                            key={h}
                                            className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider"
                                        >
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                {filtered.map((bill, i) => (
                                    <tr
                                        key={bill.id}
                                        className="row-enter"
                                        style={{
                                            animationDelay:   `${i * 35}ms`,
                                            transition:       'background-color 0.15s ease',
                                            opacity:          bill.status === BillStatus.PAID ? 0.7 : 1,
                                            backgroundColor:  'transparent',
                                        }}
                                        onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.65)')}
                                        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                                    >
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-medium" style={{ color: colors.heading }}>{bill.name}</p>
                                            <p className="text-xs" style={{ color: colors.muted }}>{BILL_TYPE_LABELS[bill.type]}</p>
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <p style={{ color: colors.heading }}>{formatCurrency(bill.amount)}</p>
                                            {bill.totalPaid > 0    && <p style={{ color: colors.muted }}>Paid: {formatCurrency(bill.totalPaid)}</p>}
                                            {bill.remainingAmount > 0 && <p style={{ color: '#dc2626' }}>Left: {formatCurrency(bill.remainingAmount)}</p>}
                                        </td>
                                        <td className="px-6 py-4 text-sm" style={{ color: colors.body }}>{formatDate(bill.dueDate)}</td>
                                        <td className="px-6 py-4">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusClasses[bill.status] ?? 'bg-gray-100 text-gray-600'}`}>
                                                    {bill.status}
                                                </span>
                                        </td>
                                        <td className="px-6 py-4">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${priorityClasses[bill.priority] ?? 'bg-gray-100 text-gray-600'}`}>
                                                    {bill.priority}
                                                </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm" style={{ color: colors.body }}>{bill.companyName}</td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => router.push(`/payments?billId=${bill.id}`)}
                                                disabled={bill.status === BillStatus.PAID}
                                                className="btn-primary text-sm px-4 py-1.5"
                                            >
                                                Pay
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

function Splash({ text, bg, isError }: { text: string; bg: string; isError?: boolean }) {
    return (
        <div className="min-h-screen flex items-center justify-center" style={{ background: bg }}>
            <p className="text-lg" style={{ color: isError ? '#dc2626' : colors.muted }}>{text}</p>
        </div>
    );
}