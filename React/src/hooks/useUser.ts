import { useSelector } from 'react-redux';
import { type RootState } from '../store/store';

export const useUser = () => {
    const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
    return { user, isAuthenticated, isAdmin: user?.role === 'Admin' };
};
