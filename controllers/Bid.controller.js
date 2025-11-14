import Bid from "../models/Bid.model.js";
import logger from "../utils/logger.js";

const requiredFields = [
  "auction_id",
  "race_id",
  "racer_id",
  "bidder_wallet",
  "bid_amount"
];

export const createBid = async (req, res) => {
  try {
    const missing = requiredFields.filter(f => !req.body[f]);

    if (missing.length > 0) {
      logger.info(`Bid Create Failed — Missing fields: ${missing.join(", ")}`);
      return res.status(400).json({
        success: false,
        error: `Missing required fields: ${missing.join(", ")}`
      });
    }

    const bid = await Bid.create(req.body);

    logger.info(`Bid Created: ID ${bid.bid_id}`);
    return res.status(201).json({
      success: true,
      message: "Bid created successfully",
      data: bid
    });

  } catch (err) {
    logger.error(`Bid Create Error: ${err.message}`);
    return res.status(500).json({ success: false, error: err.message });
  }
};

export const getBids = async (req, res) => {
  try {
    const bids = await Bid.findAll();

    logger.info("Fetched all bids");
    return res.status(200).json({ success: true, data: bids });

  } catch (err) {
    logger.error(`Get Bids Error: ${err.message}`);
    return res.status(500).json({ success: false, error: err.message });
  }
};

export const getBidById = async (req, res) => {
  try {
    const { id } = req.params;

    const bid = await Bid.findByPk(id);
    if (!bid) {
      logger.info(`Bid Not Found — ID ${id}`);
      return res.status(404).json({ success: false, error: "Bid not found" });
    }

    logger.info(`Fetched Bid ID ${id}`);
    return res.status(200).json({ success: true, data: bid });

  } catch (err) {
    logger.error(`Get Bid Error: ${err.message}`);
    return res.status(500).json({ success: false, error: err.message });
  }
};

export const updateBid = async (req, res) => {
  try {
    const { id } = req.params;

    const bid = await Bid.findByPk(id);
    if (!bid) {
      logger.info(`Bid Update Failed — Not Found ID ${id}`);
      return res.status(404).json({ success: false, error: "Bid not found" });
    }

    const immutable = ["bid_id", "auction_id", "race_id", "racer_id", "bidder_wallet"];
    immutable.forEach(f => delete req.body[f]);

    await bid.update(req.body);

    logger.info(`Bid Updated: ID ${id}`);
    return res.status(200).json({
      success: true,
      message: "Bid updated successfully",
      data: bid
    });

  } catch (err) {
    logger.error(`Update Bid Error: ${err.message}`);
    return res.status(400).json({ success: false, error: err.message });
  }
};

export const deleteBid = async (req, res) => {
  try {
    const { id } = req.params;

    const bid = await Bid.findByPk(id);
    if (!bid) {
      logger.info(`Bid Delete Failed — Not Found ID ${id}`);
      return res.status(404).json({ success: false, error: "Bid not found" });
    }

    await bid.destroy();

    logger.info(`Bid Deleted: ID ${id}`);
    return res.status(200).json({
      success: true,
      message: "Bid deleted successfully"
    });

  } catch (err) {
    logger.error(`Delete Bid Error: ${err.message}`);
    return res.status(500).json({ success: false, error: err.message });
  }
};
