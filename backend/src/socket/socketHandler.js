const handleWebSocketConnection = (socket) => {
    console.log('New WebSocket connection', socket.id);

    // Handle joining interview room
    socket.on('joinInterview', (interviewId) => {
        socket.join(interviewId);
        console.log(`User joined interview: ${interviewId}`);
    });

    // Handle audio stream
    socket.on('audioStream', (data) => {
        const { interviewId, audioChunk } = data;
        // Process audio chunk and emit transcription
        // TODO: Implement STT processing
        socket.to(interviewId).emit('transcription', {
            text: 'Transcription will appear here',
            timestamp: Date.now()
        });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        console.log('Client disconnected', socket.id);
    });
};

module.exports = { handleWebSocketConnection };