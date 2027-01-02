import { SetupStatusSection } from './sections/SetupStatusSection';

export function ExamplePage({
  confirmed,
  onConfirm,
}: {
  confirmed: boolean;
  onConfirm: () => void;
}) {
  return (
    <div>
      <h1>예시 페이지</h1>
      <SetupStatusSection confirmed={confirmed} onConfirm={onConfirm} />
    </div>
  );
}
