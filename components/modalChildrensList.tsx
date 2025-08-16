import { Loader } from '@/components/UI/loader';

/**
 * список дочерних компонентов модального окна
 * передаются затем в Modal компонент
 */
const modalChildrensList: TModalChildrenList = {
  loader: <Loader />,
  default: <></>,
};

export { modalChildrensList };
