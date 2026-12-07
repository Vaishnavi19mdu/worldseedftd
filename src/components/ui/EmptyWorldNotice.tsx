import { useNavigate } from 'react-router-dom';
import { useWorld } from '../../hooks';
import { Button } from './Button';
import { Panel } from './Panel';

interface EmptyWorldNoticeProps {
  screenTitle: string;
}

export function EmptyWorldNotice({ screenTitle }: EmptyWorldNoticeProps) {
  const navigate = useNavigate();
  const { createWorld } = useWorld();

  const handleQuickStart = () => {
    createWorld({
      name: 'Fernhollow',
      seedPhrase: 'clover-tide-01',
      biomeId: 'verdant',
    });
  };

  return (
    <Panel tone="linen" className="max-w-xl">
      <h2 className="font-display text-2xl font-semibold text-[#030001]">
        No active island yet
      </h2>
      <p className="mt-2 text-sm text-[#3B352C]">
        Begin the World Creation ceremony to unlock {screenTitle}, or launch a sample Verdant island right away.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button onClick={handleQuickStart}>Start Demo Island</Button>
        <Button variant="secondary" onClick={() => navigate('/create')}>
          Open World Creation
        </Button>
      </div>
    </Panel>
  );
}
