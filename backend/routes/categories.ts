import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../database';
import { authenticateToken, isAdmin } from '../middleware/auth';

const router = Router();

router.get('/', async (req, res) => {
    const categories = await db.all('SELECT * FROM categories ORDER BY name ASC');
    res.json(categories);
});

router.post('/', authenticateToken, isAdmin, async (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Името е задължително' });
    try {
        const id = uuidv4();
        await db.run('INSERT INTO categories (id, name) VALUES (?, ?)', [id, name]);
        const newCategory = await db.get('SELECT * FROM categories WHERE id = ?', [id]);
        res.status(201).json(newCategory);
    } catch (error) {
        res.status(500).json({ message: 'Грешка при създаване на категорията' });
    }
});

router.patch('/:id', authenticateToken, isAdmin, async (req, res) => {
    const { id } = req.params;
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Името е задължително' });
    try {
        await db.run('UPDATE categories SET name = ? WHERE id = ?', [name, id]);
        const updatedCategory = await db.get('SELECT * FROM categories WHERE id = ?', [id]);
        res.json(updatedCategory);
    } catch (error) {
        res.status(500).json({ message: 'Грешка при обновяване на категорията' });
    }
});

router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
    try {
        await db.run('DELETE FROM categories WHERE id = ?', [req.params.id]);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: 'Грешка при изтриване на категорията' });
    }
});

export default router;
