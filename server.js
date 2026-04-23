const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'reservations.json');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname)); 

// Initialize data file
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([]));
}

// Routes
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index2.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'admin-login.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'admin.html')));

// --- Auth API ---
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    // Hardcoded simple auth for demo
    if (email === 'admin@radhika.com' && password === 'admin123') {
        res.json({ success: true, token: 'secret-admin-token-12345' });
    } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
});

// --- Reservations API ---
const getReservations = () => {
    try {
        return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    } catch(e) {
        return [];
    }
};

const saveReservations = (data) => fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

app.get('/api/reservations', (req, res) => {
    res.json(getReservations());
});

// Get Single Reservation by ID
app.get('/api/reservations/:id', (req, res) => {
    try {
        const reservations = getReservations();
        const r = reservations.find(x => x.id === req.params.id.toUpperCase());
        if (r) {
            res.json({ success: true, reservation: { id: r.id, name: r.name, date: r.date, time: r.time, status: r.status, guests: r.guests } });
        } else {
            res.status(404).json({ success: false, message: 'Reservation not found' });
        }
    } catch (e) {
        res.status(500).json({ error: "Server error" });
    }
});

app.post('/api/reservations', (req, res) => {
    try {
        const reservations = getReservations();
        const newReservation = {
            id: 'RES-' + Math.floor(1000 + Math.random() * 9000),
            name: req.body.name,
            email: req.body.email,
            date: req.body.date,
            time: req.body.time,
            guests: req.body.guests || 2,
            status: 'Pending',
            createdAt: new Date().toISOString()
        };
        reservations.unshift(newReservation);
        saveReservations(reservations);
        res.json({ success: true, reservation: newReservation });
    } catch (err) {
        res.status(500).json({ error: "Failed to save reservation" });
    }
});

// Update Status (Confirm / Cancel)
app.put('/api/reservations/:id', (req, res) => {
    try {
        const reservations = getReservations();
        const index = reservations.findIndex(r => r.id === req.params.id);
        if (index !== -1) {
            reservations[index].status = req.body.status;
            saveReservations(reservations);
            res.json({ success: true });
        } else {
            res.status(404).json({ success: false, message: "Not found" });
        }
    } catch (err) {
        res.status(500).json({ error: "Failed to update" });
    }
});

// Delete Reservation
app.delete('/api/reservations/:id', (req, res) => {
    try {
        let reservations = getReservations();
        reservations = reservations.filter(r => r.id !== req.params.id);
        saveReservations(reservations);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: "Failed to delete" });
    }
});

app.listen(PORT, () => {
    console.log(`\n==============================================`);
    console.log(`✅ Server is Running Successfully!`);
    console.log(`🌍 Main Website: http://localhost:${PORT}`);
    console.log(`🔐 Admin Portal: http://localhost:${PORT}/login`);
    console.log(`==============================================\n`);
});
