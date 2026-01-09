import { useState, useRef, useEffect } from 'react';
import { useGame, useGameDispatch } from '../../context/GameContext';
import { parseDiceExpression } from '../../utils/diceParser';

export default function ChatPanel() {
  const game = useGame();
  const dispatch = useGameDispatch();
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [game.messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    // Check if it's a dice roll command
    if (message.startsWith('/roll ') || message.startsWith('/r ')) {
      const diceExpr = message.replace(/^\/(roll|r)\s+/, '');
      const result = parseDiceExpression(diceExpr);

      dispatch({
        type: 'ADD_MESSAGE',
        payload: {
          type: 'roll',
          sender: game.playerName,
          expression: result.expression,
          total: result.total,
          breakdown: result.breakdown,
          rolls: result.rolls,
          natural20: result.natural20,
          natural1: result.natural1
        }
      });
    } else {
      // Regular message
      dispatch({
        type: 'ADD_MESSAGE',
        payload: {
          type: 'chat',
          sender: game.playerName,
          content: message,
          isGM: game.isGM
        }
      });
    }

    setMessage('');
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="h-full flex flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {game.messages.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-slate-600 text-4xl mb-2">&#9878;</div>
            <div className="text-slate-500 text-sm font-body">No messages yet</div>
            <div className="text-slate-600 text-xs mt-1 font-body">Type /roll 1d20 to roll dice</div>
          </div>
        ) : (
          game.messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} formatTime={formatTime} />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-3 border-t border-slate-700 bg-slate-800/50">
        <div className="flex gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type message or /roll 1d20..."
            className="flex-1 input-fantasy text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 btn-fantasy font-display text-sm"
          >
            Send
          </button>
        </div>
        <div className="text-xs text-slate-600 mt-2 font-body">
          <span className="text-amber-400/60">/roll</span> or <span className="text-amber-400/60">/r</span> for dice
        </div>
      </form>
    </div>
  );
}

function ChatMessage({ message, formatTime }) {
  if (message.type === 'roll') {
    return (
      <div className={`rounded-lg p-3 border ${
        message.natural20 ? 'bg-green-900/20 border-green-600/50' :
        message.natural1 ? 'bg-red-900/20 border-red-600/50' :
        'bg-slate-800/80 border-slate-700'
      }`}>
        <div className="flex justify-between items-start text-xs mb-2">
          <span className="font-display text-slate-300 tracking-wide">{message.sender}</span>
          <span className="text-slate-500 font-body">{formatTime(message.timestamp)}</span>
        </div>
        <div className="text-sm font-body">
          <span className="text-slate-500">Rolling </span>
          <span className="text-amber-400 font-display">{message.expression}</span>
        </div>
        <div className={`text-3xl font-bold mt-2 font-display ${
          message.natural20 ? 'text-green-400 text-glow-gold' :
          message.natural1 ? 'text-red-400' :
          'text-amber-400'
        }`}>
          {message.total}
        </div>
        <div className="text-slate-400 text-xs mt-1 font-body">{message.breakdown}</div>
        {message.natural20 && (
          <div className="text-green-400 text-xs mt-2 font-display tracking-wider uppercase">
            &#9733; Critical Success! &#9733;
          </div>
        )}
        {message.natural1 && (
          <div className="text-red-400 text-xs mt-2 font-display tracking-wider uppercase">
            &#9888; Critical Failure
          </div>
        )}
      </div>
    );
  }

  if (message.type === 'system') {
    return (
      <div className="text-center py-2">
        <span className="text-xs text-slate-500 font-body italic px-3 py-1 bg-slate-800/50 rounded-full">
          {message.content}
        </span>
      </div>
    );
  }

  return (
    <div className="group">
      <div className="flex justify-between items-baseline text-xs mb-1">
        <span className={`font-display tracking-wide ${message.isGM ? 'text-amber-400' : 'text-slate-300'}`}>
          {message.sender}
          {message.isGM && <span className="text-amber-400/50 ml-1 text-[10px]">(GM)</span>}
        </span>
        <span className="text-slate-600 font-body opacity-0 group-hover:opacity-100 transition-opacity">
          {formatTime(message.timestamp)}
        </span>
      </div>
      <div className="text-sm text-slate-200 font-body leading-relaxed pl-0.5">
        {message.content}
      </div>
    </div>
  );
}
