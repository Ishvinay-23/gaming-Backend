
import { NftRacer, User } from '../models/index.model.js';
import sequelize from '../config/db.js';
import { UUIDV4 } from 'sequelize';

export const createRacer = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const {
      wallet_address,       // OPTIONAL
      username,             // OPTIONAL  
      usertype = 'racer',   // DEFAULT: racer
      email,                // OPTIONAL
      password,             // OPTIONAL
      base_speed,
      base_handling,
      aggressiveness,
      rarity,
      metadata_uri,
      image_url,
      current_price
    } = req.body;

    // === VALIDATION ===
    if (!base_speed || !base_handling || !aggressiveness || !rarity) {
      return res.status(400).json({ error: 'Racer stats required' });
    }

    // === 1. CREATE/FIND USER ===
    let user;
    if (wallet_address || username || email) {
      // Find existing user
      user = await User.findOne({ 
        where: { 
          wallet_address: wallet_address || null,
          username: username || null,
          email: email || null,
        }, 
        transaction: t 
      });

      if (!user) {
        // Create new user
        user = await User.create({
            
          wallet_address,
          username,
          usertype,
          email,
          password,  // Hash in production!
          preferences: {},
        }, { transaction: t });
      }
    } else {
      // No user data → create anonymous racer owner
      user = await User.create({
        id: uuidv4(),
        usertype: 'racer',
        username: `anon_racer_${Date.now()}`,
      }, { transaction: t });
    }

    // === 2. CREATE RACER ===
    const racer = await NftRacer.create({
      user_id: user.id,  // REQUIRED UUID
      base_speed,
      base_handling,
      aggressiveness,
      rarity,
      current_speed: base_speed,
      current_price,
      metadata_uri,
      image_url,
    }, { transaction: t });

    await t.commit();

    res.status(201).json({
      message: 'Racer created successfully',
      racer: {
        racer_id: racer.racer_id,
        user_id: racer.user_id,
        base_speed: racer.base_speed,
        rarity: racer.rarity,
        image_url: racer.image_url,
      },
      owner: {
        id: user.id,
        username: user.username,
        usertype: user.usertype,
        wallet_address: user.wallet_address,
      }
    });

  } catch (err) {
    await t.rollback();
    console.error('Create Racer Error:', err);
    res.status(500).json({ error: 'Failed to create racer' });
  }
};




// =============================
// 1. VIEW ALL RACERS
// =============================
export const getAllRacers = [
  
  async (req, res) => {
    try {
      const where = {};

      // If logged in → show only user's racers
      if (req.user) {
        where.user_id = req.user.id;
      }

      const racers = await NftRacer.findAll({
        where,
        include: [
          {
            model: User,
            as: 'owner',
            attributes: ['id', 'username', 'usertype', 'wallet_address'],
          },
        ],
        order: [['racer_id', 'DESC']],
      });

      res.json({
        count: racers.length,
        racers,
      });
    } catch (err) {
      console.error('Get All Racers Error:', err);
      res.status(500).json({ error: 'Failed to fetch racers' });
    }
  },
];

// =============================
// 2. VIEW RACER BY ID
// =============================
export const getRacerById = [
  
  async (req, res) => {
    try {
      const { id } = req.params;

      const racer = await NftRacer.findByPk(id, {
        include: [
          {
            model: User,
            as: 'owner',
            attributes: ['id', 'username', 'usertype', 'wallet_address'],
          },
        ],
      });

      if (!racer) {
        return res.status(404).json({ error: 'Racer not found' });
      }

      res.json({ racer });
    } catch (err) {
      console.error('Get Racer By ID Error:', err);
      res.status(500).json({ error: 'Failed to fetch racer' });
    }
  },
];

// =============================
// 3. EDIT (UPDATE) RACER
// =============================
export const updateRacer = [
 
  async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      const racer = await NftRacer.findByPk(id);
      if (!racer) {
        return res.status(404).json({ error: 'Racer not found' });
      }

      // Only owner can edit
      if (racer.user_id !== req.user.id) {
        return res.status(403).json({ error: 'You can only edit your own racers' });
      }

      // Allowed fields to update
      const allowed = [
        'current_speed',
        'current_position',
        'current_price',
        'metadata_uri',
        'image_url',
      ];

      const updateData = {};
      allowed.forEach((field) => {
        if (updates[field] !== undefined) {
          updateData[field] = updates[field];
        }
      });

      if (Object.keys(updateData).length === 0) {
        return res.status(400).json({ error: 'No valid fields to update' });
      }

      await racer.update(updateData);

      res.json({
        message: 'Racer updated successfully',
        racer: {
          racer_id: racer.racer_id,
          user_id: racer.user_id,
          ...updateData,
        },
      });
    } catch (err) {
      console.error('Update Racer Error:', err);
      res.status(500).json({ error: 'Failed to update racer' });
    }
  },
];

// =============================
// 4. DELETE RACER
// =============================
export const deleteRacer = [
 
  async (req, res) => {
    try {
      const { id } = req.params;

      const racer = await NftRacer.findByPk(id);
      if (!racer) {
        return res.status(404).json({ error: 'Racer not found' });
      }

      // Only owner can delete
      if (racer.user_id !== req.user.id) {
        return res.status(403).json({ error: 'You can only delete your own racers' });
      }

      await racer.destroy();

      res.json({ message: 'Racer deleted successfully' });
    } catch (err) {
      console.error('Delete Racer Error:', err);
      res.status(500).json({ error: 'Failed to delete racer' });
    }
  },
];