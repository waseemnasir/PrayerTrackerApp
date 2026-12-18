/**
 * Typed Redux hooks (DRY - import these instead of raw useDispatch/useSelector)
 */
import { useDispatch, useSelector } from 'react-redux';

export const useAppDispatch = () => useDispatch();
export const useAppSelector = useSelector;
