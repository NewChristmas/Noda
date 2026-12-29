import { useContext, type ReactNode } from 'react';
import { FieldErrorContext } from 'react-aria-components';
import { HelperText, type HelperTextProps } from './HelperText';

export interface FieldSuccessProps {
  /** The value was checked and is right: a green border and `successMessage`. An error wins over it. */
  isSuccess?: boolean;
  /** Shown in place of the description while `isSuccess`. Colour alone says nothing to some people, so always give it. */
  successMessage?: ReactNode;
}

interface FieldMessagesProps extends FieldSuccessProps {
  description?: ReactNode;
  errorMessage?: HelperTextProps['children'];
}

/** The line under a field: the error, else the success message, else the description. */
export function FieldMessages({ description, isSuccess, successMessage, errorMessage }: FieldMessagesProps) {
  const isInvalid = useContext(FieldErrorContext)?.isInvalid;
  return (
    <>
      {isSuccess && successMessage && !isInvalid ? (
        <HelperText type="success" size="sm" className="enter-rise">
          {successMessage}
        </HelperText>
      ) : (
        description && <HelperText size="sm">{description}</HelperText>
      )}
      <HelperText type="error" size="sm">
        {errorMessage}
      </HelperText>
    </>
  );
}
