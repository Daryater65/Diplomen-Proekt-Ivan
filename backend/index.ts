import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import session from 'express-session';
import { initDb } from './database';
import { User } from '../src/types';

// Импорти на маршрути
import authRoutes from './routes/auth';
import storeRoutes from './routes/stores';
import productRoutes from './routes/products';
import reviewRoutes from './routes/reviews';
import orderRoutes from './routes/orders';
import userRoutes from './routes/users';
import categoryRoutes from './routes/categories';

declare module 'express-session' {
  interface SessionData {
    user: Pick<User, 'id' | 'email' | 'role' | 'name'>;
  }
}

const app = express();
const port = process.env.PORT || 3001;

// Междинен слой
app.use(cors({
    origin: ['http://localhost:8080', 'http://localhost:5173', 'http://localhost:3001'],
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS']
}));
app.use(express.json());
app.use(morgan('dev'));

app.use(session({
    secret: 'your-session-secret-999',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Използвайте true само при HTTPS
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 24 часа
        sameSite: 'lax'
    }
}));

// Маршрути
app.use('/auth', authRoutes);
app.use('/stores', storeRoutes);
app.use('/products', productRoutes);
app.use('/reviews', reviewRoutes);
app.use('/orders', orderRoutes);
app.use('/users', userRoutes);
app.use('/categories', categoryRoutes);

// Инициализация на базата данни и стартиране на сървъра
initDb().then(() => {
    app.listen(port, () => {
        console.log(`Сървърът работи на http://localhost:${port}`);
    });
}).catch(err => {
    console.error('Неуспешна инициализация на базата данни:', err);
});
