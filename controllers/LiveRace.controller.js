// src/controllers/liveRaceController.js
import LiveRaceUpdate from '../models/LiveRaceUpdate.model.js';
import NftRacer from '../models/NftRacer.model.js';
import Race from '../models/Race.model.js';
import { getIO } from '../utils/websocket.js';



// @desc    Create live race update and broadcast to connected clients
// @route   POST /api/live-updates
// @access  Public/Admin
export const createLiveUpdate = async (req, res) => {
  try {
    const { race_id, racer_id, speed, position, lap, event_type } = req.body;

    // Validation
    if (!race_id || !racer_id) {
      return res.status(400).json({
        success: false,
        message: 'Race ID and Racer ID are required'
      });
    }

    // Verify race exists and is in progress
    const race = await Race.findByPk(race_id);
    if (!race) {
      return res.status(404).json({
        success: false,
        message: 'Race not found'
      });
    }

    if (race.status !== 'in_progress') {
      return res.status(400).json({
        success: false,
        message: 'Race is not in progress'
      });
    }

    // Verify racer exists
    const racer = await NftRacer.findByPk(racer_id, {
      include: ['owner']
    });
    if (!racer) {
      return res.status(404).json({
        success: false,
        message: 'Racer not found'
      });
    }

    // Create live update
    const liveUpdate = await LiveRaceUpdate.create({
      race_id,
      racer_id,
      speed,
      position,
      lap,
      event_type: event_type || 'position_update'
    });

    // Get updated leaderboard
    const leaderboard = await getRaceLeaderboard(race_id);
    
    // Broadcast to all clients in this race room
    const io = getIO();
    io.to(`race_${race_id}`).emit('live_update', {
      update: liveUpdate,
      leaderboard,
      racer_info: {
        racer_id: racer.racer_id,
        racer_name: `Racer ${racer.racer_id}`,
        owner: racer.owner?.username || 'Unknown',
        image_url: racer.image_url
      }
    });

    // Check if race should be completed
    await checkRaceCompletion(race_id, leaderboard);

    res.status(201).json({
      success: true,
      message: 'Live update created and broadcasted',
      data: liveUpdate,
      leaderboard
    });

  } catch (error) {
    console.error('Create Live Update Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create live update',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get current race leaderboard
// @route   GET /api/races/:raceId/leaderboard
// @access  Public
export const getRaceLeaderboard = async (req, res) => {
  try {
    const { raceId } = req.params;

    const leaderboard = await getRaceLeaderboardData(raceId);

    res.status(200).json({
      success: true,
      message: 'Leaderboard retrieved successfully',
      data: leaderboard
    });

  } catch (error) {
    console.error('Get Leaderboard Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve leaderboard',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get live updates for a specific race
// @route   GET /api/live-updates/race/:raceId
// @access  Public
export const getRaceLiveUpdates = async (req, res) => {
  try {
    const { raceId } = req.params;
    const { limit = 50 } = req.query;

    const updates = await LiveRaceUpdate.findAll({
      where: { race_id: raceId },
      include: [{
        model: NFTRacer,
        as: 'racer',
        attributes: ['racer_id', 'image_url'],
        include: ['owner']
      }],
      order: [['update_timestamp', 'DESC']],
      limit: parseInt(limit)
    });

    const leaderboard = await getRaceLeaderboardData(raceId);

    res.status(200).json({
      success: true,
      message: 'Live updates retrieved successfully',
      data: {
        updates,
        leaderboard,
        race_id: parseInt(raceId)
      }
    });

  } catch (error) {
    console.error('Get Live Updates Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve live updates',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Simulate race progress (for testing)
// @route   POST /api/live-updates/simulate/:raceId
// @access  Admin
export const simulateRaceProgress = async (req, res) => {
  try {
    const { raceId } = req.params;
    const { racers } = req.body; // Array of racer IDs in the race

    if (!racers || !Array.isArray(racers)) {
      return res.status(400).json({
        success: false,
        message: 'Racers array is required'
      });
    }

    // Start simulation
    simulateRace(raceId, racers);

    res.status(200).json({
      success: true,
      message: 'Race simulation started',
      race_id: raceId
    });

  } catch (error) {
    console.error('Simulate Race Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to simulate race',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Helper function to get race leaderboard
export const getRaceLeaderboardData = async (raceId) => {
  // Get the latest update for each racer in the race
  const latestUpdates = await LiveRaceUpdate.findAll({
    where: { race_id: raceId },
    attributes: [
      'racer_id',
      [LiveRaceUpdate.sequelize.fn('MAX', LiveRaceUpdate.sequelize.col('update_timestamp')), 'latest_timestamp']
    ],
    group: ['racer_id'],
    raw: true
  });

  const leaderboard = [];

  for (const update of latestUpdates) {
    const latestData = await LiveRaceUpdate.findOne({
      where: {
        race_id: raceId,
        racer_id: update.racer_id,
        update_timestamp: update.latest_timestamp
      },
      include: [{
        model: NFTRacer,
        as: 'racer',
        attributes: ['racer_id', 'base_speed', 'rarity', 'image_url'],
        include: [{
          model: 'User',
          as: 'owner',
          attributes: ['username', 'wallet_address']
        }]
      }],
      order: [['lap', 'DESC'], ['position', 'ASC']]
    });

    if (latestData) {
      leaderboard.push({
        position: latestData.position,
        racer_id: latestData.racer_id,
        racer_name: `Racer ${latestData.racer_id}`,
        owner: latestData.racer.owner?.username || 'Unknown',
        speed: latestData.speed,
        lap: latestData.lap,
        image_url: latestData.racer.image_url,
        rarity: latestData.racer.rarity,
        last_update: latestData.update_timestamp
      });
    }
  }

  // Sort by position (1st, 2nd, 3rd, etc.)
  return leaderboard.sort((a, b) => a.position - b.position);
};

// Helper function to check if race should be completed
const checkRaceCompletion = async (raceId, leaderboard) => {
  const race = await Race.findByPk(raceId);
  const totalLaps = race.total_laps;

  // Check if any racer has completed all laps
  const winner = leaderboard.find(racer => racer.lap >= totalLaps);

  if (winner && race.status === 'in_progress') {
    // Race completed!
    await race.update({
      status: 'completed',
      end_time: new Date()
    });

    const io = getIO();
    io.to(`race_${raceId}`).emit('race_completed', {
      winner: {
        position: winner.position,
        racer_id: winner.racer_id,
        racer_name: winner.racer_name,
        owner: winner.owner,
        final_lap: winner.lap
      },
      leaderboard,
      message: `🏆 Race completed! Winner: ${winner.racer_name}`
    });

    console.log(`🏁 Race ${raceId} completed! Winner: ${winner.racer_name}`);
  }
};

// Simulation function for testing
const simulateRace = async (raceId, racers) => {
  const race = await Race.findByPk(raceId);
  if (!race || race.status !== 'in_progress') {
    console.log('Race not found or not in progress');
    return;
  }

  let lap = 1;
  const totalLaps = race.total_laps;

  const simulationInterval = setInterval(async () => {
    if (lap > totalLaps) {
      clearInterval(simulationInterval);
      return;
    }

    // Shuffle positions for simulation
    const shuffledRacers = [...racers].sort(() => Math.random() - 0.5);
    
    for (let i = 0; i < shuffledRacers.length; i++) {
      const racerId = shuffledRacers[i];
      const speed = 80 + Math.random() * 40; // Random speed between 80-120
      const position = i + 1;
      const currentLap = Math.min(lap, totalLaps);

      // Create live update
      await LiveRaceUpdate.create({
        race_id: parseInt(raceId),
        racer_id: racerId,
        speed: parseFloat(speed.toFixed(2)),
        position,
        lap: currentLap,
        event_type: 'position_update'
      });

      // Get updated leaderboard and broadcast
      const leaderboard = await getRaceLeaderboardData(raceId);
      const io = getIO();
      
      io.to(`race_${raceId}`).emit('live_update', {
        update: {
          race_id: raceId,
          racer_id: racerId,
          speed: parseFloat(speed.toFixed(2)),
          position,
          lap: currentLap,
          event_type: 'position_update',
          update_timestamp: new Date()
        },
        leaderboard
      });
    }

    lap++;
  }, 1500); // Update every 1.5 seconds
};