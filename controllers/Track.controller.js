// src/controllers/trackController.js
import Track from '../models/Track.model.js';

// @desc    Create a new track
// @route   POST /api/tracks
// @access  Public/Admin
export const createTrack = async (req, res) => {
  try {
    const { name, difficulty, lap_count } = req.body;

    // Validation
    if (!name || !difficulty || !lap_count) {
      return res.status(400).json({
        success: false,
        message: 'Name, difficulty, and lap_count are required'
      });
    }

    if (typeof lap_count !== 'number' || lap_count < 1) {
      return res.status(400).json({
        success: false,
        message: 'Lap count must be a positive number'
      });
    }

    // Check if track already exists
    const existingTrack = await Track.findOne({ where: { name } });
    if (existingTrack) {
      return res.status(409).json({
        success: false,
        message: 'Track with this name already exists'
      });
    }

    // Create track
    const track = await Track.create({
      name,
      difficulty,
      lap_count
    });

    res.status(201).json({
      success: true,
      message: 'Track created successfully',
      data: track
    });

  } catch (error) {
    console.error('Create Track Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create track',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get all tracks
// @route   GET /api/tracks
// @access  Public
export const getAllTracks = async (req, res) => {
  try {
    const { difficulty, page = 1, limit = 10 } = req.query;

    // Build where clause
    const whereClause = {};
    if (difficulty) {
      whereClause.difficulty = difficulty;
    }

    // Pagination
    const offset = (page - 1) * limit;

    const { count, rows: tracks } = await Track.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['track_id', 'ASC']]
    });

    res.status(200).json({
      success: true,
      message: 'Tracks retrieved successfully',
      data: tracks,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get All Tracks Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve tracks',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get single track by ID
// @route   GET /api/tracks/:id
// @access  Public
export const getTrackById = async (req, res) => {
  try {
    const { id } = req.params;

    const track = await Track.findByPk(id);

    if (!track) {
      return res.status(404).json({
        success: false,
        message: 'Track not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Track retrieved successfully',
      data: track
    });

  } catch (error) {
    console.error('Get Track By ID Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve track',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update track
// @route   PUT /api/tracks/:id
// @access  Public/Admin
export const updateTrack = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, difficulty, lap_count } = req.body;

    // Find track
    const track = await Track.findByPk(id);
    if (!track) {
      return res.status(404).json({
        success: false,
        message: 'Track not found'
      });
    }

    // Check if name is being changed and if it already exists
    if (name && name !== track.name) {
      const existingTrack = await Track.findOne({ where: { name } });
      if (existingTrack) {
        return res.status(409).json({
          success: false,
          message: 'Track with this name already exists'
        });
      }
    }

    // Update track
    const updateData = {};
    if (name) updateData.name = name;
    if (difficulty) updateData.difficulty = difficulty;
    if (lap_count) updateData.lap_count = lap_count;

    await track.update(updateData);

    res.status(200).json({
      success: true,
      message: 'Track updated successfully',
      data: track
    });

  } catch (error) {
    console.error('Update Track Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update track',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete track
// @route   DELETE /api/tracks/:id
// @access  Public/Admin
export const deleteTrack = async (req, res) => {
  try {
    const { id } = req.params;

    const track = await Track.findByPk(id);
    if (!track) {
      return res.status(404).json({
        success: false,
        message: 'Track not found'
      });
    }

    await track.destroy();

    res.status(200).json({
      success: true,
      message: 'Track deleted successfully'
    });

  } catch (error) {
    console.error('Delete Track Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete track',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get tracks by difficulty
// @route   GET /api/tracks/difficulty/:level
// @access  Public
export const getTracksByDifficulty = async (req, res) => {
  try {
    const { level } = req.params;

    const tracks = await Track.findAll({
      where: { difficulty: level },
      order: [['track_id', 'ASC']]
    });

    res.status(200).json({
      success: true,
      message: `Tracks with difficulty ${level} retrieved successfully`,
      data: tracks
    });

  } catch (error) {
    console.error('Get Tracks By Difficulty Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve tracks by difficulty',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Bulk create tracks (for seeding)
// @route   POST /api/tracks/bulk
// @access  Admin
export const bulkCreateTracks = async (req, res) => {
  try {
    const { tracks } = req.body;

    if (!Array.isArray(tracks) || tracks.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Tracks array is required'
      });
    }

    // Validate each track
    for (const track of tracks) {
      if (!track.name || !track.difficulty || !track.lap_count) {
        return res.status(400).json({
          success: false,
          message: 'Each track must have name, difficulty, and lap_count'
        });
      }
    }

    const createdTracks = await Track.bulkCreate(tracks, {
      validate: true
    });

    res.status(201).json({
      success: true,
      message: `${createdTracks.length} tracks created successfully`,
      data: createdTracks
    });

  } catch (error) {
    console.error('Bulk Create Tracks Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create tracks',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};