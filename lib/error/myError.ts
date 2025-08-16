import { IProcessResponseResponse, IResponseError } from '@/lib/graph/types';
import { CONSTANTS } from '@/config/constants';

const { ERROR } = CONSTANTS;
class MyError extends Error {
  public description?: IProcessResponseResponse['description'];
  public code?: string;

  constructor(
    message: string,
    options?: {
      data?: IResponseError;
    }
  ) {
    super(message);
    this.code = ERROR.MY_ERROR;
    Object.setPrototypeOf(this, MyError.prototype);
  }
}

export { MyError };
