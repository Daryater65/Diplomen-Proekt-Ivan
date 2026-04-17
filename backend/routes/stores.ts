import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../database';
import { authenticateToken, isAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/', async (req, res) => {
    const stores = await db.all('SELECT * FROM stores ORDER BY createdAt DESC');
    res.json(stores);
});

router.get('/:id', async (req, res) => {
    const store = await db.get('SELECT * FROM stores WHERE id = ?', [req.params.id]);
    if (!store) return res.status(404).json({ message: 'Магазинът не е намерен' });
    res.json(store);
});

router.post('/', authenticateToken, async (req: AuthRequest, res: Response) => {
    const { name, description, logo, coverImage, ownerName, school, category } = req.body;
    
    if (!name || (!ownerName && !req.user?.name)) {
        return res.status(400).json({ message: 'Липсват задължителни полета за магазина' });
    }

    const storeId = uuidv4();
    const userId = (req.user?.role === 'admin' && req.body.userId) ? req.body.userId : req.user?.id;
    const resolvedOwnerName = ownerName || req.user?.name;
    const createdAt = new Date().toISOString().split('T')[0];

    try {
        await db.run(
            'INSERT INTO stores (id, userId, name, description, logo, coverImage, ownerName, school, category, isApproved, createdAt, rating, productCount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [storeId, userId, name, description, logo, coverImage, resolvedOwnerName, school, category, 0, createdAt, 0, 0]
        );
        const newStore = await db.get('SELECT * FROM stores WHERE id = ?', [storeId]);
        res.status(201).json(newStore);
    } catch (error) {
        console.error('Store creation error:', error);
        res.status(500).json({ message: 'Грешка при създаване на магазина' });
    }
});

router.patch('/:id/status', authenticateToken, isAdmin, async (req, res) => {
    const { isApproved } = req.body;
    const { id } = req.params;

    try {
        const store = await db.get('SELECT * FROM stores WHERE id = ?', [id]);
        if (!store) return res.status(404).json({ message: 'Магазинът не е намерен' });

        await db.run('UPDATE stores SET isApproved = ? WHERE id = ?', [isApproved ? 1 : 0, id]);
        
        const updatedStore = await db.get('SELECT * FROM stores WHERE id = ?', [id]);
        res.json(updatedStore);
    } catch (error) {
        res.status(500).json({ message: 'Грешка при обновяване на статуса на магазина' });
    }
});

router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
    try {
        await db.run('DELETE FROM stores WHERE id = ?', [req.params.id]);
        await db.run('DELETE FROM products WHERE storeId = ?', [req.params.id]);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: 'Грешка при изтриване на магазина' });
    }
});

router.patch('/:id', authenticateToken, isAdmin, async (req, res) => {
    const { id } = req.params;
    const { name, description, logo, coverImage, ownerName, school, category, userId } = req.body;

    try {
        const store = await db.get('SELECT * FROM stores WHERE id = ?', [id]);
        if (!store) return res.status(404).json({ message: 'Магазинът не е намерен' });

        await db.run(
            'UPDATE stores SET name = ?, description = ?, logo = ?, coverImage = ?, ownerName = ?, school = ?, category = ?, userId = ? WHERE id = ?',
            [name || store.name, description || store.description, logo || store.logo, coverImage || store.coverImage, ownerName || store.ownerName, school || store.school, category || store.category, userId || store.userId, id]
        );

        const updatedStore = await db.get('SELECT * FROM stores WHERE id = ?', [id]);
        res.json(updatedStore);
    } catch (error) {
        res.status(500).json({ message: 'Грешка при обновяване на магазина' });
    }
});

export default router;
