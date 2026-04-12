import api from './api';
import { Bill, BillRequestDTO, CreateBillRequest } from '@/types/bill';

export const billApi = {

  createBill: async (residenceId: number, dto: BillRequestDTO): Promise<Bill> => {
    const res = await api.post(`/bills/residence/${residenceId}`, dto);
    return res.data;
  },

  getMyBills: async (): Promise<Bill[]> => {
    const res = await api.get('/bills/my');
    return res.data;
  },

  getAllBills: async (): Promise<Bill[]> => {
    const res = await api.get('/bills');
    return res.data;
  },

  getUnpaidAmount: async (userId: number): Promise<number> => {
    const res = await api.get(`/bills/user/${userId}/unpaid-amount`);
    return res.data;
  },
};
