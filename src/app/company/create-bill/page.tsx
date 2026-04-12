'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { billApi } from '@/services/billApi';
import { BillType, BillRequestDTO } from '@/types/bill';
import { backgrounds, glassPaneCss, colors } from '@/styles/theme';
import { COMPANY_DASHBOARD_PAGE } from '@/utils/routes';

const schema = Yup.object({
  name:    Yup.string().required('Bill name is required'),
  type:    Yup.string().required('Bill type is required'),
  dueDate: Yup.string().required('Due date is required'),
  amount:  Yup.number()
      .typeError('Amount must be a number')
      .positive('Amount must be greater than 0')
      .required('Amount is required'),
});

interface CreateBillForm {
  name: string;
  type: string;
  dueDate: string;
  amount: number;
}

export default function CreateBillPage() {
  const router       = useRouter();
  const searchParams = useSearchParams();

  // residenceId and display address are passed from the dashboard via URL params
  const residenceId  = Number(searchParams.get('residenceId'));
  const address      = searchParams.get('address') ?? '';

  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateBillForm>({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data: CreateBillForm) => {
    if (!residenceId) {
      setError('Missing residence ID. Please go back and select a residence.');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const dto: BillRequestDTO = {
        name:    data.name,
        type:    data.type as BillType,
        amount:  data.amount,
        dueDate: data.dueDate,
      };
      await billApi.createBill(residenceId, dto);
      setSuccess('Bill created successfully!');
      reset();
      setTimeout(() => router.push(COMPANY_DASHBOARD_PAGE), 1200);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create bill');
    } finally {
      setLoading(false);
    }
  };

  return (
      <div className="min-h-screen py-10 px-4 flex justify-center items-start page-enter" style={{ background: backgrounds.greenMint }}>
        <form onSubmit={handleSubmit(onSubmit)} style={glassPaneCss} className="w-full max-w-md p-8 flex flex-col gap-4">

          <div>
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-heading)', color: colors.heading }}>
              Create Bill
            </h2>
            {address && (
                <p className="text-sm mt-0.5" style={{ color: colors.muted }}>
                  For: {address}
                </p>
            )}
          </div>

          {error   && <div className="text-red-600 text-sm p-3 bg-red-50 border border-red-100 rounded-lg">{error}</div>}
          {success && <div className="text-green-700 text-sm p-3 bg-green-50 border border-green-100 rounded-lg">{success}</div>}

          <div>
            <label className="form-label">Bill Name</label>
            <input {...register('name')} placeholder="e.g. Electricity April" className="form-input" />
            {errors.name && <p className="form-error">{errors.name.message}</p>}
          </div>

          <div>
            <label className="form-label">Bill Type</label>
            <select {...register('type')} className="form-input">
              <option value="">Select type</option>
              {Object.values(BillType).map(t => (
                  <option key={t} value={t}>{t.replace('_', ' ')}</option>
              ))}
            </select>
            {errors.type && <p className="form-error">{errors.type.message}</p>}
          </div>

          <div>
            <label className="form-label">Due Date</label>
            <input type="date" {...register('dueDate')} className="form-input cursor-pointer" />
            {errors.dueDate && <p className="form-error">{errors.dueDate.message}</p>}
          </div>

          <div>
            <label className="form-label">Amount</label>
            <input type="number" step="0.01" {...register('amount', { valueAsNumber: true })} placeholder="0.00" className="form-input" />
            {errors.amount && <p className="form-error">{errors.amount.message}</p>}
          </div>

          <div className="flex gap-3 mt-1">
            <button type="submit" disabled={loading} className="btn-primary flex-1 py-2.5">
              {loading ? 'Creating...' : 'Create Bill'}
            </button>
            <button type="button" onClick={() => router.back()} className="btn-secondary flex-1 py-2.5">
              Back
            </button>
          </div>
        </form>
      </div>
  );
}