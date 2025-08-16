'use client';
import Button from '@mui/material/Button';
import { useRouter } from 'next/navigation';
import React from 'react';
import { useDispatch } from 'react-redux';
import { modalVisionChange } from '@/lib/store/slicer/modalSlice';
import './ui.scss';

interface IProps {
  action: () => void;
  text: string | React.JSX.Element;
  icons: {
    startIcon?: React.JSX.Element;
    endIcon?: React.JSX.Element;
  };
  path: string;
  variant: string;
  openModal: boolean;
  classes: string;
  disabled: boolean;
}

/**
 * Компонент оборачивает <Button> в CSRender обертку
 * @param props
 * @constructor
 */
function MyButton(props: Partial<IProps>) {
  const dispatch = useDispatch();
  const router = useRouter();

  function handleClick() {
    if (props.openModal) dispatch(modalVisionChange({ modalIsOpen: true, children: 'loader' }));
    if (props.action) props.action();
    if (props.path) {
      router.push(props.path);
    }
  }

  const variant = (props.variant || 'contained') as 'contained' | 'outlined' | 'text';

  return (
    <Button
      disabled={props.disabled}
      className={props.classes}
      variant={variant}
      size="medium"
      onClick={handleClick}
    >
      {props.text}
    </Button>
  );
}

export { MyButton };
