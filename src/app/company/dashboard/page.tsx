'use client';

import { useEffect, useState } from 'react';
import { residenceApi } from '@/services/residenceApi';
import { billApi } from '@/services/billApi';
import { Residence } from '@/types/residence';
import { BillType } from '@/types/bill';
import { validateToken } from '@/utils/AuthUtils';
import { LOGIN_PATH } from '@/utils/routes';
import { useRouter } from 'next/navigation';

export default function CompanyDashboardPage() {

    const router = useRouter();

    const [residences, setResidences] = useState<Residence[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [search, setSearch] = useState('');

    const [selectedResidence, setSelectedResidence] =
        useState<Residence | null>(null);

    const [showModal, setShowModal] = useState(false);

    const [form, setForm] = useState({
        name: '',
        type: '',
        amount: '',
        dueDate: ''
    });

    useEffect(() => {

        const token = localStorage.getItem('accessToken');

        if (!token || !validateToken(token)) {

            router.push(LOGIN_PATH);
            return;

        }

        fetchResidences();

    }, []);

    const fetchResidences = async () => {

        try {

            const data =
                await residenceApi.getDashboardResidences(search);

            setResidences(data);

        } catch {

            setError('Failed to load residences');

        } finally {

            setLoading(false);

        }

    };

    const openInvoiceModal = (residence: Residence) => {

        setSelectedResidence(residence);

        setShowModal(true);

    };

    const sendInvoice = async () => {

        if (!selectedResidence) return;

        try {

            await billApi.createBill(

                selectedResidence.id,

                {
                    name: form.name,
                    type: form.type as BillType,
                    amount: Number(form.amount),
                    dueDate: form.dueDate
                }

            );

            alert('Invoice sent');

            setShowModal(false);

        } catch (error) {

            console.error(error);

            alert('Failed');

        }

    };

    if (loading)
        return (
            <div className="min-h-screen flex justify-center items-center">
                Loading...
            </div>
        );

    return (

        <div className="min-h-screen bg-gradient-to-br from-yellow-300 to-purple-400 py-10">

            <div className="max-w-6xl mx-auto">

                <h1 className="text-3xl font-bold mb-6">
                    Company Dashboard
                </h1>


                <input

                    placeholder="Search address..."

                    className="mb-6 p-3 rounded w-full"

                    value={search}

                    onChange={(e) =>
                        setSearch(e.target.value)
                    }

                />


                <table className="w-full bg-white shadow rounded">

                    <thead>

                    <tr>

                        <th className="p-3">Address</th>

                        <th className="p-3">City</th>

                        <th className="p-3">Action</th>

                    </tr>

                    </thead>

                    <tbody>

                    {residences.map(res => (

                        <tr key={res.id}>

                            <td className="p-3">
                                {res.fullAddress}
                            </td>

                            <td>
                                {res.city}
                            </td>

                            <td>

                                <button

                                    onClick={() =>
                                        openInvoiceModal(res)
                                    }

                                    className="bg-green-500 text-white px-4 py-2 rounded"
                                >

                                    Invoice

                                </button>

                            </td>

                        </tr>

                    ))}

                    </tbody>

                </table>


                {showModal && (

                    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">

                        <div className="bg-white p-6 rounded w-96">

                            <h2 className="text-xl mb-4">

                                Send Invoice

                            </h2>


                            <input

                                placeholder="Name"

                                className="w-full p-2 border mb-3"

                                onChange={e =>
                                    setForm({
                                        ...form,
                                        name: e.target.value
                                    })
                                }

                            />


                            <select

                                className="w-full p-2 border mb-3"

                                onChange={e =>
                                    setForm({
                                        ...form,
                                        type: e.target.value
                                    })
                                }

                            >

                                <option value="">Type</option>

                                {Object.values(BillType).map(t => (

                                    <option key={t}>

                                        {t}

                                    </option>

                                ))}

                            </select>


                            <input

                                type="number"

                                placeholder="Amount"

                                className="w-full p-2 border mb-3"

                                onChange={e =>
                                    setForm({
                                        ...form,
                                        amount: e.target.value
                                    })
                                }

                            />


                            <input

                                type="date"

                                className="w-full p-2 border mb-3"

                                onChange={e =>
                                    setForm({
                                        ...form,
                                        dueDate: e.target.value
                                    })
                                }

                            />


                            <button

                                onClick={sendInvoice}

                                className="bg-green-500 text-white px-4 py-2 rounded w-full"
                            >

                                Send

                            </button>


                        </div>

                    </div>

                )}

            </div>

        </div>

    );

}