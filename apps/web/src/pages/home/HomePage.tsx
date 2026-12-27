import { SetupStatusSection } from './sections/SetupStatusSection';

export function HomePage({ confirmed, onConfirm }: { confirmed: boolean; onConfirm: () => void }) {
  return <SetupStatusSection confirmed={confirmed} onConfirm={onConfirm} />;
}
