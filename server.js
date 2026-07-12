const WebSocket = require('ws');
const http = require('http');

const PORT = 4747;

const server = http.createServer();
const wss = new WebSocket.Server({ server });

let seqCounter = 0;
const streams = new Map();

function nextSeq() {
  return ++seqCounter;
}

function broadcast(ws, msg) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

function sendPing(ws) {
  const challenge = Math.random().toString(36).substring(7);
  broadcast(ws, { type: 'PING', seq: nextSeq(), challenge });
}

wss.on('connection', (ws, req) => {
  console.log('Client connected');

  // Send initial PING
  sendPing(ws);

  // Heartbeat interval
  const pingInterval = setInterval(() => sendPing(ws), 10000);

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data);
      console.log('Received:', msg.type);

      switch (msg.type) {
        case 'USER_MESSAGE': {
          const streamId = msg.streamId || `stream-${Date.now()}`;
          streams.set(streamId, { step: 0 });

          // Simulate streaming response
          const response = "I'll help you with that. Let me think...";
          const words = response.split(' ');

          let wordIndex = 0;
          const tokenInterval = setInterval(() => {
            if (wordIndex < words.length) {
              broadcast(ws, {
                type: 'TOKEN',
                seq: nextSeq(),
                text: words[wordIndex] + (wordIndex < words.length - 1 ? ' ' : ''),
                stream_id: streamId
              });
              wordIndex++;
            } else {
              clearInterval(tokenInterval);
              // Simulate tool call
              setTimeout(() => {
                const callId = `call-${Date.now()}`;
                broadcast(ws, {
                  type: 'TOOL_CALL',
                  seq: nextSeq(),
                  call_id: callId,
                  tool_name: 'search',
                  args: { query: msg.content },
                  stream_id: streamId
                });
              }, 500);
            }
          }, 50);
          break;
        }

        case 'PONG': {
          console.log('PONG received:', msg.echo);
          break;
        }

        case 'TOOL_ACK': {
          // Simulate tool result
          setTimeout(() => {
            broadcast(ws, {
              type: 'TOOL_RESULT',
              seq: nextSeq(),
              call_id: msg.call_id,
              result: { data: 'Tool executed successfully', items: [1, 2, 3] },
              stream_id: 'stream-1'
            });
          }, 300);
          break;
        }

        case 'RESUME': {
          console.log('RESUME from seq:', msg.last_seq);
          break;
        }
      }
    } catch (e) {
      console.error('Parse error:', e);
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected');
    clearInterval(pingInterval);
  });

  ws.on('error', (err) => {
    console.error('WS error:', err);
  });
});

server.listen(PORT, () => {
  console.log(`WebSocket server running on ws://localhost:${PORT}/ws`);
});