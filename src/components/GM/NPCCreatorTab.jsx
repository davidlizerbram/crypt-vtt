import CustomCreatureForm from './CustomCreatureForm';
import { useGameDispatch } from '../../context/GameContext';

export default function NPCCreatorTab({ onComplete }) {
  const dispatch = useGameDispatch();

  const handleSubmit = (npc) => {
    dispatch({
      type: 'ADD_CUSTOM_NPC',
      payload: npc
    });

    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        type: 'system',
        content: `Custom NPC "${npc.name}" created and saved to library.`
      }
    });

    if (onComplete) onComplete();
  };

  return (
    <div className="p-3">
      <div className="section-header mb-4">
        <h2 className="text-xs">Create NPC</h2>
      </div>
      <CustomCreatureForm
        mode="npc"
        onSubmit={handleSubmit}
      />
    </div>
  );
}
