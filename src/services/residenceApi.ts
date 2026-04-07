import api from './api';
export const residenceApi = {
    getDashboardResidences:
        (query?: string) =>
            api.get(
                '/residences/company/dashboard',
                { params: { street: query } }
            )
                .then(res => res.data)
};