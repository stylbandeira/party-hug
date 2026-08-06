export type ViewState = 'loading' | 'error' | 'empty' | 'content';

type ViewStateInput = {
  hasError: boolean;
  isEmpty: boolean;
  isLoading: boolean;
};

export function resolveViewState({ hasError, isEmpty, isLoading }: ViewStateInput): ViewState {
  if (isLoading) return 'loading';
  if (hasError) return 'error';
  if (isEmpty) return 'empty';

  return 'content';
}
