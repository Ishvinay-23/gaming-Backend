// src/config/websocket.js
import { Server } from 'socket.io';
import LiveRaceUpdate from '../models/LiveRaceUpdate.js';
import Race from '../models/Race.js';
import NFTRacer from '../models/NFTRacer.js';
import { getRaceLeaderboard } from '../controllers/LiveRace.controller.js';

let io;

export const initializeWebSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('🔌 Client connected:', socket.id);

    // Join a specific race room
    socket.on('join_race', async (raceId) => {
      socket.join(`race_${raceId}`);
      console.log(`🏁 Socket ${socket.id} joined race ${raceId}`);
      
      // Send current race status and leaderboard
      const raceData = await getRaceLeaderboard(raceId);
      socket.emit('race_status', raceData);
    });

    // Leave race room
    socket.on('leave_race', (raceId) => {
      socket.leave(`race_${raceId}`);
      console.log(`🚪 Socket ${socket.id} left race ${raceId}`);
    });

    socket.on('disconnect', () => {
      console.log('🔌 Client disconnected:', socket.id);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!');
  }
  return io;
};