import { useContext, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loadAssessment } from './store.js';
import { ExpiryContext } from './WorkspaceProvider.jsx';

export function useAssessment(path, delay = 0) {
  const dispatch = useDispatch();
  const expire = useContext(ExpiryContext);
  const result = useSelector(state => state.assessment);
  const [attempt, retry] = useState(0);

  useEffect(() => {
    let task;
    const timer = setTimeout(() => {
      task = dispatch(loadAssessment(path));
    }, delay);
    return () => {
      clearTimeout(timer);
      task?.abort();
    };
  }, [path, delay, attempt, dispatch]);

  useEffect(() => {
    if (result.path === path && result.error?.status === 401) expire();
  }, [result, path, expire]);

  // During debounce, never show the previous route's payload under a new URL.
  if (result.path !== path || result.status === 'idle') return { status: 'loading' };
  return { ...result, retry: () => retry(n => n + 1) };
}
