import RacerPerformanceHistory from "../models/RacerPerformanceHistory.model.js";
import logger from "../utils/logger.js";

const requiredFields = ["racer_id", "race_id"];

export const createRacerPerformance = async (req, res) => {
  try {
    const missing = requiredFields.filter(f => !req.body[f]);

    if (missing.length > 0) {
      logger.info(`Racer Performance Create Failed — Missing: ${missing.join(", ")}`);
      return res.status(400).json({
        success: false,
        error: `Missing required fields: ${missing.join(", ")}`
      });
    }

    const data = await RacerPerformanceHistory.create(req.body);

    logger.info(`Racer Performance Created — ID ${data.id}`);
    return res.status(201).json({
      success: true,
      message: "Racer performance record created successfully",
      data
    });

  } catch (err) {
    logger.error(`Create Racer Performance Error: ${err.message}`);
    return res.status(500).json({ success: false, error: err.message });
  }
};

export const getRacerPerformances = async (req, res) => {
  try {
    const records = await RacerPerformanceHistory.findAll();

    logger.info("Fetched all racer performance records");
    return res.status(200).json({ success: true, data: records });

  } catch (err) {
    logger.error(`Get Racer Performance Error: ${err.message}`);
    return res.status(500).json({ success: false, error: err.message });
  }
};

export const getRacerPerformanceById = async (req, res) => {
  try {
    const { id } = req.params;

    const record = await RacerPerformanceHistory.findByPk(id);

    if (!record) {
      logger.info(`Racer Performance Not Found — ID ${id}`);
      return res.status(404).json({ success: false, error: "Record not found" });
    }

    logger.info(`Fetched Racer Performance — ID ${id}`);
    return res.status(200).json({ success: true, data: record });

  } catch (err) {
    logger.error(`Get Racer Performance By ID Error: ${err.message}`);
    return res.status(500).json({ success: false, error: err.message });
  }
};

export const updateRacerPerformance = async (req, res) => {
  try {
    const { id } = req.params;

    const record = await RacerPerformanceHistory.findByPk(id);

    if (!record) {
      logger.info(`Update Failed — Record Not Found ID ${id}`);
      return res.status(404).json({ success: false, error: "Record not found" });
    }

    const immutable = ["id", "racer_id", "race_id"];
    immutable.forEach(f => delete req.body[f]);

    await record.update(req.body);

    logger.info(`Racer Performance Updated — ID ${id}`);
    return res.status(200).json({
      success: true,
      message: "Record updated successfully",
      data: record
    });

  } catch (err) {
    logger.error(`Update Racer Performance Error: ${err.message}`);
    return res.status(400).json({ success: false, error: err.message });
  }
};

export const deleteRacerPerformance = async (req, res) => {
  try {
    const { id } = req.params;

    const record = await RacerPerformanceHistory.findByPk(id);

    if (!record) {
      logger.info(`Delete Failed — Record Not Found ID ${id}`);
      return res.status(404).json({ success: false, error: "Record not found" });
    }

    await record.destroy();

    logger.info(`Racer Performance Deleted — ID ${id}`);
    return res.status(200).json({
      success: true,
      message: "Record deleted successfully"
    });

  } catch (err) {
    logger.error(`Delete Racer Performance Error: ${err.message}`);
    return res.status(500).json({ success: false, error: err.message });
  }
};
