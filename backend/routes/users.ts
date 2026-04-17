import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { db } from '../database';
import { authenticateToken, isAdmin } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, isAdmin, async (req, res) => {
    try {
        const users = await db.all('SELECT id, email, name, role, createdAt FROM users ORDER BY createdAt DESC');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Грешка при извличане на потребителите' });
    }
});

router.post('/', authenticateToken, isAdmin, async (req, res) => {
    const { email, password, name, role } = req.body;
    if (!email || !password || !name) return res.status(400).json({ message: 'Липсват полета' });
    try {
        const id = uuidv4();
        const createdAt = new Date().toISOString();
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.run('INSERT INTO users (id, email, password, name, role, createdAt) VALUES (?, ?, ?, ?, ?, ?)', [id, email, hashedPassword, name, role || 'user', createdAt]);
        const newUser = await db.get('SELECT id, email, name, role, createdAt FROM users WHERE id = ?', [id]);
        res.status(201).json(newUser);
    } catch (error) {
        res.status(500).json({ message: 'Грешка при създаване на потребителя' });
    }
});

router.patch('/:id', authenticateToken, isAdmin, async (req, res) => {
    const { id } = req.params;
    const { email, name, role, password } = req.body;
    try {
        if (password) {
            const hashedPassword = await bcrypt.hash(password, 10);
            await db.run('UPDATE users SET email = ?, name = ?, role = ?, password = ? WHERE id = ?', [email, name, role, hashedPassword, id]);
        } else {
            await db.run('UPDATE users SET email = ?, name = ?, role = ? WHERE id = ?', [email, name, role, id]);
        }
        const updatedUser = await db.get('SELECT id, email, name, role, createdAt FROM users WHERE id = ?', [id]);
        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: 'Грешка при обновяване на потребителя' });
    }
});

router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
    try {
        await db.run('DELETE FROM users WHERE id = ?', [req.params.id]);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: 'Грешка при изтриване на потребителя' });
    }
});

export default router;
