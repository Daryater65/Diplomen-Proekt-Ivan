import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../database';

const router = Router();

router.get('/', async (req, res) => {
    const { productId } = req.query;
    if (!productId) return res.status(400).json({ message: 'productId е задължителен' });
    const reviews = await db.all('SELECT * FROM reviews WHERE productId = ?', [productId]);
    res.json(reviews);
});

router.post('/', async (req, res) => {
    const { productId, authorName, rating, comment } = req.body;

    if (!productId || !authorName || rating === undefined) {
        return res.status(400).json({ message: 'Липсват полета за отзива' });
    }

    try {
        const reviewId = uuidv4();
        const date = new Date().toISOString().split('T')[0];

        await db.run(
            'INSERT INTO reviews (id, productId, authorName, rating, comment, date) VALUES (?, ?, ?, ?, ?, ?)',
            [reviewId, productId, authorName, rating, comment, date]
        );

        const stats = await db.get('SELECT AVG(rating) as avgRating, COUNT(*) as count FROM reviews WHERE productId = ?', [productId]);
        await db.run('UPDATE products SET rating = ?, reviewCount = ? WHERE id = ?', [stats.avgRating, stats.count, productId]);

        // Обновяване на рейтинга на магазина
        const product = await db.get('SELECT storeId FROM products WHERE id = ?', [productId]);
        if (product) {
            const storeStats = await db.get('SELECT AVG(rating) as avgRating FROM products WHERE storeId = ? AND reviewCount > 0', [product.storeId]);
            if (storeStats.avgRating !== null) {
                await db.run('UPDATE stores SET rating = ? WHERE id = ?', [storeStats.avgRating, product.storeId]);
            }
        }

        const newReview = await db.get('SELECT * FROM reviews WHERE id = ?', [reviewId]);
        res.status(201).json(newReview);
    } catch (error) {
        console.error('Review creation error:', error);
        res.status(500).json({ message: 'Грешка при създаване на отзива' });
    }
});

export default router;
