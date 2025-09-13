from flask import Flask, request, jsonify, render_template, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from datetime import datetime
import os
import time

app = Flask(__name__)

# Database configuration
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{os.path.join(basedir, "wonderwhirl.db")}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'your-secret-key-here'

# Initialize extensions
db = SQLAlchemy(app)
CORS(app)

# Data Models
class Booking(db.Model):
    __tablename__ = 'bookings'
    
    id = db.Column(db.Integer, primary_key=True)
    booking_reference = db.Column(db.String(20), unique=True, nullable=False)
    ticket_type = db.Column(db.String(50), nullable=False)
    num_people = db.Column(db.Integer, nullable=False)
    price_per_person = db.Column(db.Float, nullable=False)
    total_amount = db.Column(db.Float, nullable=False)
    booking_date = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(20), default='confirmed')
    
    # Relationship with people
    people = db.relationship('Person', backref='booking', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'booking_reference': self.booking_reference,
            'ticket_type': self.ticket_type,
            'num_people': self.num_people,
            'price_per_person': self.price_per_person,
            'total_amount': self.total_amount,
            'booking_date': self.booking_date.isoformat(),
            'status': self.status,
            'people': [person.to_dict() for person in self.people]
        }

class Person(db.Model):
    __tablename__ = 'people'
    
    id = db.Column(db.Integer, primary_key=True)
    booking_id = db.Column(db.Integer, db.ForeignKey('bookings.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    age = db.Column(db.Integer, nullable=False)
    gender = db.Column(db.String(20), nullable=False)
    phone = db.Column(db.String(20), nullable=False)
    state = db.Column(db.String(50), nullable=False)
    city = db.Column(db.String(50), nullable=False)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'age': self.age,
            'gender': self.gender,
            'phone': self.phone,
            'state': self.state,
            'city': self.city
        }

# Routes
@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/booking')
def booking():
    return send_from_directory('.', 'booking.html')

@app.route('/admin')
def admin():
    return send_from_directory('.', 'admin.html')

# Serve static files
@app.route('/<path:filename>')
def serve_static(filename):
    return send_from_directory('.', filename)

# API Routes
@app.route('/api/bookings', methods=['POST'])
def create_booking():
    try:
        data = request.get_json()
        print(f"Received data: {data}")  # Debug log
        
        if not data or 'bookingData' not in data:
            print("Error: Invalid request data")
            return jsonify({'error': 'Invalid request data'}), 400
        
        booking_data = data['bookingData']
        print(f"Booking data: {booking_data}")  # Debug log
        
        # Validate required fields
        required_fields = ['ticketType', 'numPeople', 'pricePerPerson', 'totalAmount', 'people']
        for field in required_fields:
            if field not in booking_data:
                print(f"Error: Missing required field: {field}")
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Generate unique booking reference
        booking_ref = f"WW{int(time.time() * 1000) % 100000000}"
        print(f"Generated booking reference: {booking_ref}")
        
        # Create booking
        booking = Booking(
            booking_reference=booking_ref,
            ticket_type=booking_data['ticketType'],
            num_people=int(booking_data['numPeople']),
            price_per_person=float(booking_data['pricePerPerson']),
            total_amount=float(booking_data['totalAmount'])
        )
        
        print(f"Created booking object: {booking.booking_reference}")
        
        # Add people
        for i, person_data in enumerate(booking_data['people']):
            print(f"Processing person {i+1}: {person_data}")
            person = Person(
                name=person_data['name'],
                age=int(person_data['age']),
                gender=person_data['gender'],
                phone=person_data['phone'],
                state=person_data['state'],
                city=person_data['city']
            )
            booking.people.append(person)
        
        print(f"Added {len(booking.people)} people to booking")
        
        # Save to database
        db.session.add(booking)
        db.session.flush()  # Flush to get the ID
        print(f"Booking added to session with ID: {booking.id}")
        
        db.session.commit()
        print(f"Booking committed successfully: {booking_ref}")
        
        return jsonify({
            'success': True,
            'bookingReference': booking_ref,
            'message': 'Booking saved successfully!'
        }), 201
        
    except Exception as e:
        db.session.rollback()
        print(f"Error creating booking: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': f'Failed to save booking: {str(e)}'}), 500

@app.route('/api/bookings', methods=['GET'])
def get_all_bookings():
    try:
        bookings = Booking.query.order_by(Booking.booking_date.desc()).all()
        print(f"Found {len(bookings)} bookings")
        return jsonify([booking.to_dict() for booking in bookings])
    except Exception as e:
        print(f"Error fetching bookings: {str(e)}")
        return jsonify({'error': 'Failed to fetch bookings'}), 500

@app.route('/api/bookings/<booking_reference>', methods=['GET'])
def get_booking(booking_reference):
    try:
        booking = Booking.query.filter_by(booking_reference=booking_reference).first()
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        return jsonify(booking.to_dict())
    except Exception as e:
        print(f"Error fetching booking: {str(e)}")
        return jsonify({'error': 'Failed to fetch booking'}), 500

# Health check endpoint
@app.route('/api/health')
def health_check():
    return jsonify({'status': 'healthy', 'message': 'WonderWhirl API is running!'})

# Initialize database
def init_db():
    """Initialize the database with tables"""
    try:
        db.create_all()
        print("✅ Database tables created successfully!")
        
        # Test database connection
        test_query = db.session.execute(db.text("SELECT name FROM sqlite_master WHERE type='table';"))
        tables = [row[0] for row in test_query]
        print(f"✅ Database tables found: {tables}")
        
    except Exception as e:
        print(f"❌ Error initializing database: {e}")
        raise

if __name__ == '__main__':
    with app.app_context():
        init_db()
    
    print("🚀 Starting WonderWhirl Flask Server...")
    print("📍 Server will be available at: http://localhost:5000")
    print("🔗 API endpoints:")
    print("   - POST /api/bookings (create booking)")
    print("   - GET /api/bookings (get all bookings)")
    print("   - GET /api/health (health check)")
    
    app.run(debug=True, host='0.0.0.0', port=5000)