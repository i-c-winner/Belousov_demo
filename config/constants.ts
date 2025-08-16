const CONSTANTS = {
  ERROR: {
    JWT_ERROR: 'JWT_ERROR',
    AUTH_FAILED: 'AUTH_FAILED',
    MY_ERROR: 'MY_ERROR',
    TOO_MANY_REQS: 'TOO_MANY_REQS',
    UNAVAIL_SVC: 'UNAVAIL_SVC',
  },
  RESPONCE: {
    LOGIN_USER_SUCCESS: 'loginUser success',
    LOGIN_USER_ERROR: 'loginUser error',
    LOGOUT_USER_SUCCESS: 'logoutUser success',
    ACCESS_TOKEN_EXPIRED: 'accessToken expired',
    ACCESS_TOKEN_SUCCESS: 'accessToken success',
    REFRESH_TOKEN_USED_FOR_FIRST_TIME: 'refreshToken used for the first time',
    REFRESH_TOKEN_USED_FOR_SECOND_TIME: 'Create new scratch file from selection',
    ACCESS_TOKEN_IS_NOT_VALID: 'accessToken is not valid',
    REFRESH_TOKEN_IS_NOT_VALID: 'refreshToken is not valid',
    SERVER_HAS_ERROR: 'server has error',
  },
} as const;

export { CONSTANTS };
