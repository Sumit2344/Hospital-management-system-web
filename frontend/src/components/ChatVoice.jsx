import React, { useState, useRef } from 'react';

export default function ChatVoice() {
  const [text, setText] = useState('');
  const [reply, setReply] = useState('');
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  function startListening() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert('Browser does not support SpeechRecognition');
    const recog = new SpeechRecognition();
    recog.lang = 'hi-IN';
    recog.interimResults = false;
    recog.onresult = (e) => {
      const spoken = e.results[0][0].transcript;
      setText(spoken);
      sendMessage(spoken);
    };
    recog.onend = () => setListening(false);
    recognitionRef.current = recog;
    setListening(true);
    recog.start();
  }

  function stopListening() {
    if (recognitionRef.current) recognitionRef.current.stop();
    setListening(false);
  }

  async function sendMessage(messageToSend = text) {
    if (!messageToSend) return;
    try {
      const res = await fetch('/api/v1/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: messageToSend }),
      });

      if (res.status === 503) {
        const data = await res.json();
        setReply(data.error || 'AI unavailable');
        return;
      }

      const data = await res.json();
      const aiReply = data.reply || 'Kuch error hua.';
      setReply(aiReply);

      const utter = new SpeechSynthesisUtterance(aiReply);
      utter.lang = 'hi-IN';
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utter);
    } catch (err) {
      console.error(err);
      setReply('Server error. Check console.');
    }
  }

  return (
    <div>
      <h3>AI Voice Chat</h3>
      <div>
        <button onClick={listening ? stopListening : startListening}>
          {listening ? 'Stop' : 'Speak'}
        </button>
      </div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} />
      <div>
        <button onClick={() => sendMessage()}>Send</button>
      </div>
      <h4>Assistant:</h4>
      <div>{reply}</div>
    </div>
  );
}
