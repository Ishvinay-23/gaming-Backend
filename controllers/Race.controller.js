// src/controllers/raceController.js
import Race from '../models/Race.model.js';
import Track from '../models/Track.model.js';


export const createRace = async (req, res) => {
  try {
    const { track_id, total_laps, start_time, end_time, status = 'scheduled' } = req.body;

    // Validation
    if (!track_id || !total_laps) {
      return res.status(400).json({
        success: false,
        message: 'Track ID and total laps are required'
      });
    }

    // Verify track exists
    const track = await Track.findByPk(track_id);
    if (!track) {
      return res.status(404).json({
        success: false,
        message: 'Track not found'
      });
    }

    // Validate total_laps
    if (total_laps < 1) {
      return res.status(400).json({
        success: false,
        message: 'Total laps must be at least 1'
      });
    }

    // Create race with track name
    const race = await Race.create({
      track_id,
      track_name: track.name, // Auto-populate track name
      total_laps,
      start_time: start_time || new Date(),
      end_time,
      status
    });

    res.status(201).json({
      success: true,
      message: 'Race created successfully',
      data: race
    });

  } catch (error) {
    console.error('Create Race Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create race',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get all races with optional filters
// @route   GET /api/races
// @access  Public
export const getAllRaces = async (req, res) => {
  try {
    const { 
      status, 
      track_id, 
      page = 1, 
      limit = 10,
      sortBy = 'start_time',
      sortOrder = 'DESC'
    } = req.query;

    // Build where clause
    const whereClause = {};
    if (status) whereClause.status = status;
    if (track_id) whereClause.track_id = track_id;

    // Pagination
    const offset = (page - 1) * limit;

    const { count, rows: races } = await Race.findAndCountAll({
      where: whereClause,
      include: [{
        model: Track,
        as: 'track',
        attributes: ['name', 'difficulty', 'lap_count']
      }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.status(200).json({
      success: true,
      message: 'Races retrieved successfully',
      data: races,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get All Races Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve races',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get single race by ID
// @route   GET /api/races/:id
// @access  Public
export const getRaceById = async (req, res) => {
  try {
    const { id } = req.params;

    const race = await Race.findByPk(id, {
      include: [{
        model: Track,
        as: 'track',
        attributes: ['name', 'difficulty', 'lap_count']
      }]
    });

    if (!race) {
      return res.status(404).json({
        success: false,
        message: 'Race not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Race retrieved successfully',
      data: race
    });

  } catch (error) {
    console.error('Get Race By ID Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve race',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update race
// @route   PUT /api/races/:id
// @access  Public/Admin
export const updateRace = async (req, res) => {
  try {
    const { id } = req.params;
    const { track_id, total_laps, start_time, end_time, status } = req.body;

    // Find race
    const race = await Race.findByPk(id);
    if (!race) {
      return res.status(404).json({
        success: false,
        message: 'Race not found'
      });
    }

    // If track_id is being updated, verify new track exists
    if (track_id && track_id !== race.track_id) {
      const track = await Track.findByPk(track_id);
      if (!track) {
        return res.status(404).json({
          success: false,
          message: 'Track not found'
        });
      }
    }

    // Update race data
    const updateData = {};
    if (track_id) updateData.track_id = track_id;
    if (total_laps) updateData.total_laps = total_laps;
    if (start_time) updateData.start_time = start_time;
    if (end_time) updateData.end_time = end_time;
    if (status) updateData.status = status;

    // If track_id changed, update track_name as well
    if (track_id && track_id !== race.track_id) {
      const track = await Track.findByPk(track_id);
      updateData.track_name = track.name;
    }

    await race.update(updateData);

    res.status(200).json({
      success: true,
      message: 'Race updated successfully',
      data: race
    });

  } catch (error) {
    console.error('Update Race Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update race',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete race
// @route   DELETE /api/races/:id
// @access  Public/Admin
export const deleteRace = async (req, res) => {
  try {
    const { id } = req.params;

    const race = await Race.findByPk(id);
    if (!race) {
      return res.status(404).json({
        success: false,
        message: 'Race not found'
      });
    }

    await race.destroy();

    res.status(200).json({
      success: true,
      message: 'Race deleted successfully'
    });

  } catch (error) {
    console.error('Delete Race Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete race',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get races by status
// @route   GET /api/races/status/:status
// @access  Public
export const getRacesByStatus = async (req, res) => {
  try {
    const { status } = req.params;

    const validStatuses = ['scheduled', 'in_progress', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Valid statuses: scheduled, in_progress, completed, cancelled'
      });
    }

    const races = await Race.findAll({
      where: { status },
      include: [{
        model: Track,
        as: 'track',
        attributes: ['name', 'difficulty', 'lap_count']
      }],
      order: [['start_time', 'ASC']]
    });

    res.status(200).json({
      success: true,
      message: `Races with status ${status} retrieved successfully`,
      data: races
    });

  } catch (error) {
    console.error('Get Races By Status Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve races by status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update race status
// @route   PATCH /api/races/:id/status
// @access  Public/Admin
export const updateRaceStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const validStatuses = ['scheduled', 'in_progress', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Valid statuses: scheduled, in_progress, completed, cancelled'
      });
    }

    const race = await Race.findByPk(id);
    if (!race) {
      return res.status(404).json({
        success: false,
        message: 'Race not found'
      });
    }

    // If completing race, set end_time
    const updateData = { status };
    if (status === 'completed' && !race.end_time) {
      updateData.end_time = new Date();
    }

    // If starting race, set start_time
    if (status === 'in_progress' && !race.start_time) {
      updateData.start_time = new Date();
    }

    await race.update(updateData);

    res.status(200).json({
      success: true,
      message: `Race status updated to ${status}`,
      data: race
    });

  } catch (error) {
    console.error('Update Race Status Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update race status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get upcoming races
// @route   GET /api/races/upcoming
// @access  Public
export const getUpcomingRaces = async (req, res) => {
  try {
    const { limit = 5 } = req.query;

    const races = await Race.findAll({
      where: {
        status: 'scheduled',
        start_time: {
          [Op.gte]: new Date() // Only future races
        }
      },
      include: [{
        model: Track,
        as: 'track',
        attributes: ['name', 'difficulty', 'lap_count']
      }],
      order: [['start_time', 'ASC']],
      limit: parseInt(limit)
    });

    res.status(200).json({
      success: true,
      message: 'Upcoming races retrieved successfully',
      data: races
    });

  } catch (error) {
    console.error('Get Upcoming Races Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve upcoming races',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get completed races
// @route   GET /api/races/completed
// @access  Public
export const getCompletedRaces = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows: races } = await Race.findAndCountAll({
      where: { status: 'completed' },
      include: [{
        model: Track,
        as: 'track',
        attributes: ['name', 'difficulty', 'lap_count']
      }],
      order: [['end_time', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.status(200).json({
      success: true,
      message: 'Completed races retrieved successfully',
      data: races,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get Completed Races Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve completed races',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};