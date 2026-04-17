import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../database';
import { authenticateToken, isAdmin } from '../middleware/auth';

const router = Router();

router.get('/', async (req, res) => {
    const { storeId, category } = req.query;
    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (storeId) {
        query += ' AND storeId = ?';
        params.push(storeId);
    }
    if (category && category !== 'Всички') {
        query += ' AND category = ?';
        params.push(category);
    }

    const products = await db.all(query, params);
    res.json(products);
});

router.get('/:id', async (req, res) => {
    const product = await db.get('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!product) return res.status(404).json({ message: 'Продуктът не е намерен' });
    res.json(product);
});

router.post('/', authenticateToken, isAdmin, async (req, res) => {
    const { storeId, name, description, price, image, category } = req.body;

    if (!storeId || !name || !price) {
        return res.status(400).json({ message: 'Липсват задължителни полета за продукта' });
    }

    try {
        const productId = uuidv4();
        await db.run(
            'INSERT INTO products (id, storeId, name, description, price, image, category, rating, reviewCount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [productId, storeId, name, description, price, image, category, 0, 0]
        );
        
        await db.run('UPDATE stores SET productCount = productCount + 1 WHERE id = ?', [storeId]);
        
        const newProduct = await db.get('SELECT * FROM products WHERE id = ?', [productId]);
        res.status(201).json(newProduct);
    } catch (error) {
        res.status(500).json({ message: 'Грешка при създаване на продукта' });
    }
});

router.patch('/:id', authenticateToken, isAdmin, async (req, res) => {
    const { id } = req.params;
    const { name, description, price, image, category } = req.body;

    try {
        const product = await db.get('SELECT * FROM products WHERE id = ?', [id]);
        if (!product) return res.status(404).json({ message: 'Продуктът не е намерен' });

        await db.run(
            'UPDATE products SET name = ?, description = ?, price = ?, image = ?, category = ? WHERE id = ?',
            [name || product.name, description || product.description, price || product.price, image || product.image, category || product.category, id]
        );

        const updatedProduct = await db.get('SELECT * FROM products WHERE id = ?', [id]);
        res.json(updatedProduct);
    } catch (error) {
        res.status(500).json({ message: 'Грешка при обновяване на продукта' });
    }
});

router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        const product = await db.get('SELECT * FROM products WHERE id = ?', [id]);
        if (!product) return res.status(404).json({ message: 'Продуктът не е намерен' });

        await db.run('DELETE FROM products WHERE id = ?', [id]);
        await db.run('DELETE FROM reviews WHERE productId = ?', [id]);
        
        // Обновяване на броя продукти и рейтинга на магазина
        await db.run('UPDATE stores SET productCount = productCount - 1 WHERE id = ?', [product.storeId]);
        
        const storeStats = await db.get('SELECT AVG(rating) as avgRating FROM products WHERE storeId = ? AND reviewCount > 0', [product.storeId]);
        const finalRating = storeStats?.avgRating !== null ? storeStats.avgRating : 0;
        await db.run('UPDATE stores SET rating = ? WHERE id = ?', [finalRating, product.storeId]);

        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: 'Грешка при изтриване на продукта' });
    }
});

export default router;
