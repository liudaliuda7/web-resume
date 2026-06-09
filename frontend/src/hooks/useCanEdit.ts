import { useCollaborationStore } from '@/store/useCollaborationStore';

export function useCanEdit(): boolean {
  const myRole = useCollaborationStore((s) => s.myRole);
  if (myRole === null) return true;
  return myRole === 'OWNER' || myRole === 'EDITOR';
}
