import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../../src/types';
import { db } from '../database';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-123';

export interface AuthRequest extends Request {
    user?: Pick<User, 'id' | 'email' | 'role' | 'name'>;
}

declare module 'express-session' {
    interface SessionData {
        user: Pick<User, 'id' | 'email' | 'role' | 'name'>;
    }
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
    // 1. Проверяваме първо сесията
    if (req.session && req.session.user) {
        req.user = req.session.user as Pick<User, 'id' | 'email' | 'role' | 'name'>;
        return next();
    }

    // 2. Резервен вариант с JWT
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Изисква се удостоверяване' });

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) return res.status(403).json({ message: 'Невалиден или изтекъл токен' });
        const user = decoded as Pick<User, 'id' | 'email' | 'role' | 'name'>;
        req.user = user;
        next();
    });
};

export const isAdmin = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        if (!req.user?.id) return res.status(401).json({ message: 'Изисква се удостоверяване' });
        
        // Винаги проверяваме актуалната роля в базата данни за по-голяма сигурност
        const user = await db.get('SELECT role FROM users WHERE id = ?', [req.user.id]);
        
        if (user && user.role === 'admin') {
            next();
        } else {
            res.status(403).json({ message: 'Достъпът за администратори е ограничен' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Грешка при проверка на правата' });
    }
};
