type TTypeError = 'JWT_ERROR' | '';
type TErrorValue = 'JWT error';
type TAddTokens = {
  accessToken: string;
  refreshToken: string;
  sessionId: string;
  userId: number;
};
type TLogoutUser = {
  sessionId: string;
  userId: number;
};
type TCurrentUser = {
  sessionId: string;
  userId: number;
  userName: string;
};
export type TError = {
  error: TErrorValue;
  errorType: TTypeError;
};
type TSectionGroups = {
  panelType: string;
  sectionGroups: {
    groupName: string;
    sectionIds: number[];
  }[];
};

type TResponseType =
  | 'getPanelData'
  | 'getPanelSectionGroups'
  | 'getPanels'
  | 'getCurrentUser'
  | 'getUsers'
  | 'refreshTokens'
  | 'logoutUser'
  | 'loginUser'
  | 'submitComment';

type TResponseSpecificSuccessValue = {
  getPanelData: TSectionGroups;
  getPanelSectionGroups: TSectionGroups;
  getPanels: TSectionGroups;
  getCurrentUser: TCurrentUser;
  getUsers: TCurrentUser; // Предполагаем, что getUsers возвращает одного пользователя или структуру, аналогичную TCurrentUser
  refreshTokens: TAddTokens;
  logoutUser: TLogoutUser;
  loginUser: TAddTokens;
  submitComment: TSectionGroups; // Предполагаем, что submitComment возвращает обновленную группу или подтверждение
};

// Шаг 2: Создаем IResponseSuccess как объединение объектов с одним ключом
// Например, { getPanelData: TSectionGroups } | { getCurrentUser: TCurrentUser } | ...
type IResponseSuccess = {
  [K in TResponseType]: Record<K, TResponseSpecificSuccessValue[K]>;
}[TResponseType];

// Также, если IResponseError должен иметь только один ключ (как следует из processResponse),
// то его нужно изменить аналогично IResponseSuccess.
type IResponseError = {
  [K in TResponseType]: Record<K, TError>;
}[TResponseType];

interface IProcessResponseResponse {
  status: 'success' | 'error';
  data: IResponseSuccess | IResponseError;
  description: TError | 'success response';
}
interface IBody {
  variables: Record<string, unknown>;
  typeResponse: 'PanelSectionGroupsResponse' | 'PanelData';
  gqlString: string;
  method: 'query' | 'mutate';
  typeRequire: TResponseType;
}

export {
  IResponseError,
  IResponseSuccess,
  TResponseType,
  TAddTokens,
  TErrorValue,
  TTypeError,
  IProcessResponseResponse,
  TSectionGroups,
  IBody,
};
