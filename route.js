import { Router } from "express";
import { loginUser, registerUser } from "./controllers/User.controller.js";
import { createRacer, deleteRacer, getAllRacers, getRacerById, updateRacer } from "./controllers/Racer.controler.js";
import { bulkCreateTracks, createTrack, deleteTrack, getAllTracks, getTrackById, getTracksByDifficulty, updateTrack } from "./controllers/Track.controller.js";
import { createRace, deleteRace, getAllRaces, getCompletedRaces, getRaceById, getRacesByStatus, getUpcomingRaces, updateRace, updateRaceStatus } from "./controllers/Race.controller.js";
import { createAuction, deleteAuction, getAuctionById, getAuctions, updateAuction } from "./controllers/Auction.controller.js";
import { createBid, deleteBid, getBidById, getBids, updateBid } from "./controllers/Bid.controller.js";
import { createRacerPerformance, deleteRacerPerformance, getRacerPerformanceById, getRacerPerformances, updateRacerPerformance } from "./controllers/racerPerformanceHistoryController.controller.js";

const router = Router()

router.get("/",(req,res)=>{
    res.send("Auth Route is working")
})
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/create-racer",createRacer)
router.get("/get-racer",getAllRacers)
router.get("/get-racer/:id",getRacerById)
router.put("/update-racer/:id",updateRacer)
router.delete("/delete-racer/:id",deleteRacer)
router.get('/tracks', getAllTracks);
router.get('/tracks/:id', getTrackById);
router.get('/tracks/difficulty/:level', getTracksByDifficulty);

// Admin/protected routes (add authentication middleware as needed)
router.post('/create-tracks', createTrack);
router.put('/update-tracks/:id', updateTrack);
router.delete('/delete-tracks/:id', deleteTrack);
router.post('/bulk-tracks', bulkCreateTracks);

router.get('/race', getAllRaces);
router.get('race/upcoming', getUpcomingRaces);
router.get('race/completed', getCompletedRaces);
router.get('race/status/:status', getRacesByStatus);
router.get('race/:id', getRaceById);

// Admin/protected routes
router.post('/create-race', createRace);
router.put('race/:id', updateRace);
router.patch('race/:id/status', updateRaceStatus);
router.delete('race/:id', deleteRace);

router.post("/auction", createAuction);
router.get("/auction", getAuctions);
router.get("/auction/:id", getAuctionById);
router.put("/auction/:id", updateAuction);
router.delete("/auction/:id", deleteAuction);
router.post("/bid", createBid)
router.get("/bid", getBids)
router.get("/bid/:id", getBidById)
router.put("/bid/:id", updateBid)
router.delete("/bid/:id", deleteBid)
router.post("/racer-performance", createRacerPerformance);
router.get("/racer-performance", getRacerPerformances);
router.get("/racer-performance/:id", getRacerPerformanceById);
router.put("/racer-performance/:id", updateRacerPerformance);
router.delete("/racer-performance/:id", deleteRacerPerformance);

export default router