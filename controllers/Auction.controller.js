import Auction from "../models/Auction.model.js";

import logger from "../utils/logger.js";


// Helper: validate required fields for creation
const requiredCreateFields = [
  "race_id",
  "seller_wallet",
  "starting_price",
  "min_increment",
  "start_time",
  "end_time"
];

// CREATE Auction
export const createAuction = async (req, res) => {
  try {
    // Check required fields
    const missing = requiredCreateFields.filter(f => !req.body[f]);

    if (missing.length > 0) {
      logger.info(`Auction Create Failed — Missing fields: ${missing.join(", ")}`);
      return res.status(400).json({
        success: false,
        error: `Missing required fields: ${missing.join(", ")}`
      });
    }

    const auction = await Auction.create(req.body);

    logger.info(`Auction Created: ID ${auction.auction_id}`);
    return res.status(201).json({
      success: true,
      message: "Auction created successfully",
      data: auction
    });

  } catch (err) {
    logger.error(`Auction Create Error: ${err.message}`);
    return res.status(500).json({ success: false, error: err.message });
  }
};

// GET ALL
export const getAuctions = async (req, res) => {
  try {
    const auctions = await Auction.findAll();

    logger.info("Fetched all auctions");
    return res.status(200).json({ success: true, data: auctions });

  } catch (err) {
    logger.error(`Get Auctions Error: ${err.message}`);
    return res.status(500).json({ success: false, error: err.message });
  }
};

// GET BY ID
export const getAuctionById = async (req, res) => {
  try {
    const { id } = req.params;

    const auction = await Auction.findByPk(id);
    if (!auction) {
      logger.info(`Auction Not Found — ID: ${id}`);
      return res.status(404).json({ success: false, error: "Auction not found" });
    }

    logger.info(`Fetched Auction ID ${id}`);
    return res.status(200).json({ success: true, data: auction });

  } catch (err) {
    logger.error(`Get Auction Error: ${err.message}`);
    return res.status(500).json({ success: false, error: err.message });
  }
};

// UPDATE Auction
export const updateAuction = async (req, res) => {
  try {
    const { id } = req.params;

    const auction = await Auction.findByPk(id);
    if (!auction) {
      logger.info(`Auction Update Failed — Not Found ID: ${id}`);
      return res.status(404).json({ success: false, error: "Auction not found" });
    }

    // Prevent editing immutable fields
    const immutable = ["auction_id", "seller_wallet", "start_time"];
    immutable.forEach(field => delete req.body[field]);

    await auction.update(req.body);

    logger.info(`Auction Updated: ID ${id}`);
    return res.status(200).json({
      success: true,
      message: "Auction updated successfully",
      data: auction
    });

  } catch (err) {
    logger.error(`Update Auction Error: ${err.message}`);
    return res.status(400).json({ success: false, error: err.message });
  }
};

// DELETE Auction
export const deleteAuction = async (req, res) => {
  try {
    const { id } = req.params;

    const auction = await Auction.findByPk(id);
    if (!auction) {
      logger.info(`Auction Delete Failed — Not Found ID: ${id}`);
      return res.status(404).json({ success: false, error: "Auction not found" });
    }

    await auction.destroy();

    logger.info(`Auction Deleted: ID ${id}`);
    return res.status(200).json({
      success: true,
      message: "Auction deleted successfully"
    });

  } catch (err) {
    logger.error(`Delete Auction Error: ${err.message}`);
    return res.status(500).json({ success: false, error: err.message });
  }
};
