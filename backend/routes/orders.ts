import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../database';
import { authenticateToken } from '../middleware/auth';
import { Order } from '../../src/types';

const router = Router();

router.post('/', async (req, res) => {
    const { items, customerName, customerEmail, customerPhone } = req.body;

    if (!items || !customerName || !customerEmail || !customerPhone) {
        return res.status(400).json({ message: 'Липсват задължителни полета' });
    }

    const orderId = uuidv4();
    const createdAt = new Date().toISOString();

    let total = 0;
    for (const item of items) {
        const product = await db.get('SELECT price FROM products WHERE id = ?', [item.productId]);
        if (product) {
            total += product.price * item.quantity;
        }
    }

    await db.run(
        'INSERT INTO orders (id, customerName, customerEmail, customerPhone, status, createdAt, total) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [orderId, customerName, customerEmail, customerPhone, 'pending', createdAt, total]
    );

    for (const item of items) {
        await db.run(
            'INSERT INTO order_items (id, orderId, productId, quantity) VALUES (?, ?, ?, ?)',
            [uuidv4(), orderId, item.productId, item.quantity]
        );
    }

    const newOrder = await db.get('SELECT * FROM orders WHERE id = ?', [orderId]);
    res.status(201).json(newOrder);
});

router.get('/', authenticateToken, async (req, res) => {
    const { customerEmail } = req.query;
    let query = 'SELECT * FROM orders';
    const params = [];
    
    if (customerEmail) {
        query += ' WHERE customerEmail = ?';
        params.push(customerEmail);
    }
    
    query += ' ORDER BY createdAt DESC';
    
    try {
        const orders = await db.all<Order[]>(query, params);
        const ordersWithItems = await Promise.all(orders.map(async (order: Order) => {
            const items = await db.all(`
                SELECT oi.*, p.name, p.price, p.image 
                FROM order_items oi 
                JOIN products p ON oi.productId = p.id 
                WHERE oi.orderId = ?
            `, [order.id]);
            return { ...order, items };
        }));
        res.json(ordersWithItems);
    } catch (error) {
        res.status(500).json({ message: 'Грешка при извличане на поръчките' });
    }
});

export default router;
