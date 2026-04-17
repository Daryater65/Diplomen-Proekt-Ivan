import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../database';
import { User } from '../../src/types';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-123';

router.post('/register', async (req, res) => {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
        return res.status(400).json({ message: 'Липсват задължителни полета' });
    }

    try {
        const existingUser = await db.get('SELECT * FROM users WHERE email = ?', [email]);
        if (existingUser) {
            return res.status(409).json({ message: 'Потребителят вече съществува' });
        }

        const userId = uuidv4();
        const createdAt = new Date().toISOString();
        const hashedPassword = await bcrypt.hash(password, 10);

        await db.run(
            'INSERT INTO users (id, email, password, name, createdAt) VALUES (?, ?, ?, ?, ?)',
            [userId, email, hashedPassword, name, createdAt]
        );

        const newUser = await db.get<User>('SELECT id, email, name, role FROM users WHERE id = ?', [userId]);
        const token = jwt.sign({ id: newUser!.id, email: newUser!.email, role: newUser!.role, name: newUser!.name }, JWT_SECRET, { expiresIn: '24h' });
        
        // Запазваме сесията
        req.session.user = { id: newUser!.id, email: newUser!.email, role: newUser!.role, name: newUser!.name };
        
        res.status(201).json({ ...newUser, token });
    } catch (error) {
        res.status(500).json({ message: 'Грешка при създаване на потребителя' });
    }
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Липсват идентификационни данни' });
    }

    try {
        const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: 'Невалидни идентификационни данни' });
        }

        const { password: _, ...userWithoutPassword } = user;
        const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '24h' });
        
        // Запазваме сесията
        req.session.user = { id: user.id, email: user.email, role: user.role, name: user.name };
        
        res.json({ ...userWithoutPassword, token });
    } catch (error) {
        res.status(500).json({ message: 'Грешка при влизане' });
    }
});

router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) return res.status(500).json({ message: 'Изходът е неуспешен' });
        res.clearCookie('connect.sid');
        res.json({ message: 'Излязохте успешно' });
    });
});

router.get('/me', authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user?.id) return res.status(401).json({ message: 'Не сте удостоверени' });
        
        // Винаги взимаме най-новите данни от базата, за да сме сигурни, че ролята е актуална
        const latestUser = await db.get('SELECT id, email, name, role FROM users WHERE id = ?', [req.user.id]);
        
        if (!latestUser) {
            return res.status(404).json({ message: 'Потребителят не е намеран' });
        }

        // Обновяваме и сесията за всеки случай
        if (req.session) {
            req.session.user = latestUser;
        }
        
        res.json(latestUser);
    } catch (error) {
        res.status(500).json({ message: 'Грешка при извличане на потребителските данни' });
    }
});

// Нов ендпоинт за синхронизация на сесията с базата от данни
router.post('/refresh', authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user?.id) return res.status(401).json({ message: 'Не сте удостоверени' });
        
        const latestUser = await db.get('SELECT id, email, name, role FROM users WHERE id = ?', [req.user.id]);
        if (!latestUser) return res.status(404).json({ message: 'Потребителят не е намерен' });

        // Обновяваме сесията с новите данни (например променена роля)
        if (req.session) {
            req.session.user = {
                id: latestUser.id,
                email: latestUser.email,
                role: latestUser.role,
                name: latestUser.name
            };
            req.session.save();
        }

        res.json(latestUser);
    } catch (error) {
        res.status(500).json({ message: 'Грешка при синхронизация на сесията' });
    }
});

router.get('/user/:id', async (req, res) => {
    try {
        const user = await db.get('SELECT id, email, name, role FROM users WHERE id = ?', [req.params.id]);
        if (!user) return res.status(404).json({ message: 'Потребителят не е намерен' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Грешка при извличане на потребителя' });
    }
});

export default router;
