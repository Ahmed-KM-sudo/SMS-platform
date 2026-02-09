import api from './api';

export interface UpdatePasswordData {
    current_password: string;
    new_password: string;
}

export const userApi = {
    updatePassword: async (data: UpdatePasswordData) => {
        const response = await api.put('/users/me/password', data);
        return response.data;
    },
};
