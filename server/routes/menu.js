import { Router } from 'express';
import { SIZES, CRUSTS, EXTRAS } from '../utils/menuConfig.js';
const r = Router();
r.get('/options', (_q, res) => res.json({ sizes: SIZES, crusts: CRUSTS, extras: EXTRAS }));
export default r;
