import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

export function authMiddleware(req: Request & { user?: any }, res: Response, next: NextFunction) {
    const auth = req.headers.authorization as string | undefined;
    if(!auth) {
        return res.status(401).json({ error: 'Unauthorized or No token' });
    }
    const parts = auth.split(' ');
    if(parts.length !== 2) {
        return res.status(401).json({ error: 'Invalid token format' });
    }
    const token = parts[1];
    try {
        const payload = jwt.verify(token, JWT_SECRET) as any;
        req.user = payload;
        return next();
    } catch (e) {
        return res.status(401).json({ error: 'Invalid token' });
    }
}