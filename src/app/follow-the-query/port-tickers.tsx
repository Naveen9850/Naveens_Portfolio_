'use client';

import { useState } from 'react';
import { Pause, Play } from 'lucide-react';

const tracks = [
  ['Deep learning', 'Generative AI', 'Python', 'TensorFlow', 'LangChain', 'AWS', 'RAG systems', 'FastAPI', 'React Native'],
  ['ChromaDB', 'Ollama', 'Prompt engineering', 'MobileNetV2', 'Blockchain', 'Solidity', 'Smart contracts', 'Object detection', 'Model evaluation'],
] as const;

export function PortTickers() {
  const [paused, setPaused] = useState(false);
  return <div className="port-tickers" data-port-paused={paused}>
    <div aria-hidden="true" className="port-ticker-strips">
      {tracks.map((track, index) => <div className={`port-ticker ${index ? 'port-ticker-reverse' : ''}`} key={track[0]}>
        <div className="port-ticker-track">
          {[0, 1].map(copy => <div className="port-ticker-words" key={copy}>
            {track.map(word => <span key={word}>{word}<b>✦</b></span>)}
          </div>)}
        </div>
      </div>)}
    </div>
    <button type="button" className="port-ticker-control" aria-label={paused ? 'Play skill tickers' : 'Pause skill tickers'}
      onClick={() => setPaused(value => !value)}>{paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}</button>
  </div>;
}
