import api from './api';
import { Residence } from '@/types/residence';
export const residenceApi = {
    getDashboardResidences: async (street?: string): Promise<Residence[]> => {
        const res = await api.get('/residences/company/dashboard', {
            params: street ? { street } : {},
        });
        return res.data;
    },

    getMyResidences: async (): Promise<Residence[]> => {
        const res = await api.get('/residences');
        return res.data;
    },

    createResidence: async (payload: object): Promise<Residence> => {
        const res = await api.post('/residences', payload);
        return res.data;
    },

    setPrimary: async (id: number): Promise<void> => {
        await api.put(`/residences/${id}/set-primary`);
    },

    activate: async (id: number): Promise<void> => {
        await api.put(`/residences/${id}/activate`);
    },

    deactivate: async (id: number): Promise<void> => {
        await api.put(`/residences/${id}/deactivate`);
    },

};