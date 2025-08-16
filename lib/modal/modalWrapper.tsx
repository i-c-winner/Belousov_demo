import { Modal } from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { useRef, useEffect } from 'react';
import { modalVisionChange } from '@/lib/store/slicer/modalSlice';
import { modalChildrensList } from '@/components/modalChildrensList';
import React from 'react';

/**
 * Обертка модального окна
 * используем для возможности
 * клиентского рендера в родителе
 * @constructor
 */
function ModalWrapper() {
  function getChild(modal: keyof TModalChildrenList) {
    return modalChildrensList[modal];
  }

  const dispatch = useDispatch();
  const refModal = useRef<HTMLDivElement | null>(null);
  const modal = useSelector(
    (state: { modal: { modalIsOpen: boolean; children: keyof TModalChildrenList } }) => state.modal
  );

  useEffect(() => {
    if (!refModal.current) return;
    const container = refModal.current;
    const modalListener = (keyButton: KeyboardEvent) => {
      if (keyButton.key === 'Escape') {
        dispatch(modalVisionChange({ modalIsOpen: false, children: 'default' }));
      }
    };
    document.body.addEventListener('keydown', modalListener);
    return () => {
      if (container) document.body.removeEventListener('keydown', modalListener);
    };
  }, [dispatch]);
  return (
    <div ref={refModal}>
      <Modal open={modal.modalIsOpen}>{getChild(modal.children)}</Modal>
    </div>
  );
}

export { ModalWrapper };
