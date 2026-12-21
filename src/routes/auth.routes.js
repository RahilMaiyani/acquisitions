import { signup } from '#controllers/auth.controller.js';
import express from 'express';

const router = express.Router();

router.post('/sign-up', signup);

router.post('/sign-in', (req, res) => {
    res.status(200).json({ message: 'Sign-in route' });
});

router.post('/sign-out', (req, res) => {
    res.status(200).json({ message: 'Sign-out route' });
});

export default router ;