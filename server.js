require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
});

// 1. GET SEMUA DATA
app.get('/api/menus', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM menus WHERE is_deleted = false');
        res.json({ data: result.rows });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. GET DATA BERDASARKAN ID
app.get('/api/menus/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM menus WHERE id = $1 AND is_deleted = false', [id]);
        if (result.rows.length === 0) return res.status(404).json({ message: "Menu tidak ditemukan" });
        res.json({ data: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. POST BUAT DATA BARU
app.post('/api/menus', async (req, res) => {
    try {
        const { name, description, price } = req.body;
        const result = await pool.query(
            'INSERT INTO menus (name, description, price) VALUES ($1, $2, $3) RETURNING *',
            [name, description, price]
        );
        res.status(201).json({ message: "Menu berhasil ditambahkan", data: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. PUT UPDATE DATA BY ID
app.put('/api/menus/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, price, is_available } = req.body;
        const result = await pool.query(
            'UPDATE menus SET name = $1, description = $2, price = $3, is_available = $4 WHERE id = $5 RETURNING *',
            [name, description, price, is_available, id]
        );
        res.json({ message: "Menu berhasil diupdate", data: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. DELETE HAPUS DATA BY ID (Soft Delete)
app.delete('/api/menus/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('UPDATE menus SET is_deleted = true WHERE id = $1', [id]);
        res.json({ message: "Menu berhasil dihapus" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});