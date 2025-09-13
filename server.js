const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('.'));

// Initialize SQLite database
const db = new sqlite3.Database('wonderwhirl.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database.');
        initializeDatabase();
    }
});

// Create tables if they don't exist
function initializeDatabase() {
    // Bookings table
    db.run(`CREATE TABLE IF NOT EXISTS bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        booking_reference TEXT UNIQUE NOT NULL,
        ticket_type TEXT NOT NULL,
        num_people INTEGER NOT NULL,
        price_per_person REAL NOT NULL,
        total_amount REAL NOT NULL,
        booking_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'confirmed'
    )`);

    // People table (for storing individual person details)
    db.run(`CREATE TABLE IF NOT EXISTS people (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        booking_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        age INTEGER NOT NULL,
        gender TEXT NOT NULL,
        phone TEXT NOT NULL,
        state TEXT NOT NULL,
        city TEXT NOT NULL,
        FOREIGN KEY (booking_id) REFERENCES bookings (id)
    )`);

    console.log('Database tables initialized.');
}

// API Routes

// Save booking data
app.post('/api/bookings', (req, res) => {
    const { bookingData } = req.body;
    
    // Generate booking reference
    const bookingRef = 'WW' + Date.now().toString().slice(-8);
    
    // Insert booking
    const bookingQuery = `INSERT INTO bookings 
        (booking_reference, ticket_type, num_people, price_per_person, total_amount) 
        VALUES (?, ?, ?, ?, ?)`;
    
    db.run(bookingQuery, [
        bookingRef,
        bookingData.ticketType,
        bookingData.numPeople,
        bookingData.pricePerPerson,
        bookingData.totalAmount
    ], function(err) {
        if (err) {
            console.error('Error inserting booking:', err.message);
            return res.status(500).json({ error: 'Failed to save booking' });
        }
        
        const bookingId = this.lastID;
        
        // Insert people data
        const peopleQuery = `INSERT INTO people 
            (booking_id, name, age, gender, phone, state, city) 
            VALUES (?, ?, ?, ?, ?, ?, ?)`;
        
        let peopleInserted = 0;
        const totalPeople = bookingData.people.length;
        
        bookingData.people.forEach((person) => {
            db.run(peopleQuery, [
                bookingId,
                person.name,
                person.age,
                person.gender,
                person.phone,
                person.state,
                person.city
            ], (err) => {
                if (err) {
                    console.error('Error inserting person:', err.message);
                } else {
                    peopleInserted++;
                    if (peopleInserted === totalPeople) {
                        res.json({ 
                            success: true, 
                            bookingReference: bookingRef,
                            message: 'Booking saved successfully!' 
                        });
                    }
                }
            });
        });
    });
});

// Get all bookings (for admin purposes)
app.get('/api/bookings', (req, res) => {
    const query = `
        SELECT b.*, 
               GROUP_CONCAT(
                   p.name || ' (' || p.age || ', ' || p.gender || ', ' || p.phone || ', ' || p.city || ', ' || p.state || ')'
                   SEPARATOR '; '
               ) as people_details
        FROM bookings b
        LEFT JOIN people p ON b.id = p.booking_id
        GROUP BY b.id
        ORDER BY b.booking_date DESC
    `;
    
    db.all(query, [], (err, rows) => {
        if (err) {
            console.error('Error fetching bookings:', err.message);
            return res.status(500).json({ error: 'Failed to fetch bookings' });
        }
        res.json(rows);
    });
});

// Get booking by reference
app.get('/api/bookings/:reference', (req, res) => {
    const reference = req.params.reference;
    
    const bookingQuery = 'SELECT * FROM bookings WHERE booking_reference = ?';
    const peopleQuery = 'SELECT * FROM people WHERE booking_id = ?';
    
    db.get(bookingQuery, [reference], (err, booking) => {
        if (err) {
            console.error('Error fetching booking:', err.message);
            return res.status(500).json({ error: 'Failed to fetch booking' });
        }
        
        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        
        db.all(peopleQuery, [booking.id], (err, people) => {
            if (err) {
                console.error('Error fetching people:', err.message);
                return res.status(500).json({ error: 'Failed to fetch booking details' });
            }
            
            res.json({ ...booking, people });
        });
    });
});

// Serve static files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/booking', (req, res) => {
    res.sendFile(path.join(__dirname, 'booking.html'));
});

// Admin dashboard route
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err.message);
        } else {
            console.log('Database connection closed.');
        }
        process.exit(0);
    });
});