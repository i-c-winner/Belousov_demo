'use client';
import { useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { modalVisionChange } from '@/lib/store/slicer/modalSlice';

function DisabledModal() {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(modalVisionChange({ modalIsOpen: false, children: 'default' }));
  }, [dispatch]);
  return null;
}

export default DisabledModal;
