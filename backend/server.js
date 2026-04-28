require('dotenv').config();
const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth',          require('./routes/auth'));
app.use('/api/activities',    require('./routes/activities'));
app.use('/api/registrations', require('./routes/registrations'));
app.use('/api/notifications', require('./routes/notifications'));

app.get('/', (req, res) => res.json({ message: 'Student Extracurricular Activities API running' }));

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('✅ MongoDB connected');
        app.listen(process.env.PORT, () =>
            console.log(`✅ Server running on http://localhost:${process.env.PORT}`)
        );
    })
    .catch(err => { console.error('❌ MongoDB connection failed:', err.message); process.exit(1); });
