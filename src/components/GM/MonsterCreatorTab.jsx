import CustomCreatureForm from './CustomCreatureForm';
import { useGameDispatch } from '../../context/GameContext';

export default function MonsterCreatorTab({ onComplete }) {
  const dispatch = useGameDispatch();

  const handleSubmit = (monster) => {
    dispatch({
      type: 'ADD_CUSTOM_MONSTER',
      payload: monster
    });

    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        type: 'system',
        content: `Custom monster "${monster.name}" created and saved to library.`
      }
    });

    if (onComplete) onComplete();
  };

  return (
    <div className="p-3">
      <div className="section-header mb-4">
        <h2 className="text-xs">Create Monster</h2>
      </div>
      <CustomCreatureForm
        mode="monster"
        onSubmit={handleSubmit}
      />
    </div>
  );
}
