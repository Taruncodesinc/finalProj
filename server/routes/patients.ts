import { RequestHandler } from "express";
import { Patient } from "../models";
import { dbReady } from "../db/connection";
import mongoose from "mongoose";

export const getByUser: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });
  const userId = req.params.userId;
  const patient = await Patient.findOne({ userId });
  if (!patient) return res.status(404).json({ error: 'Patient not found' });
  return res.json(patient);
};

export const getPatientById: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });
  const patientId = req.params.id;
  const patient = await Patient.findById(new mongoose.Types.ObjectId(patientId));
  if (!patient) return res.status(404).json({ error: 'Patient not found' });
  return res.json(patient);
};
