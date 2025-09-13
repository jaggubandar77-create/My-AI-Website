// Booking system functionality
let currentStep = 1;
let bookingData = {
    ticketType: '',
    numPeople: 0,
    pricePerPerson: 0,
    people: [],
    totalAmount: 0
};

// Initialize booking system
document.addEventListener('DOMContentLoaded', function() {
    initializeBooking();
    // Check for pre-selected package from URL
    checkForPreselectedPackage();
});

function checkForPreselectedPackage() {
    const urlParams = new URLSearchParams(window.location.search);
    const packageType = urlParams.get('package');
    
    if (packageType) {
        // Pre-select the package
        const packageInput = document.getElementById(packageType);
        if (packageInput) {
            packageInput.checked = true;
            // Trigger validation to enable the next button
            validateStep1();
        }
    }
}

function initializeBooking() {
    // Step 1 event listeners
    const ticketOptions = document.querySelectorAll('input[name="ticket-type"]');
    const numPeopleSelect = document.getElementById('num-people');
    const nextStep1Btn = document.getElementById('next-step1');

    ticketOptions.forEach(option => {
        option.addEventListener('change', validateStep1);
    });

    numPeopleSelect.addEventListener('change', validateStep1);
    nextStep1Btn.addEventListener('click', goToStep2);

    // Step 2 event listeners
    document.getElementById('next-step2').addEventListener('click', goToStep3);

    // Step 3 event listeners
    document.getElementById('pay-now').addEventListener('click', processPayment);

    // Mobile menu functionality
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        document.querySelectorAll('.nav-menu a').forEach(n => n.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        }));
    }
}

function validateStep1() {
    const selectedTicket = document.querySelector('input[name="ticket-type"]:checked');
    const numPeople = document.getElementById('num-people').value;
    const nextBtn = document.getElementById('next-step1');

    if (selectedTicket && numPeople) {
        nextBtn.disabled = false;
        nextBtn.style.opacity = '1';
        nextBtn.style.cursor = 'pointer';
    } else {
        nextBtn.disabled = true;
        nextBtn.style.opacity = '0.5';
        nextBtn.style.cursor = 'not-allowed';
    }
}

function goToStep2() {
    // Save step 1 data
    const selectedTicket = document.querySelector('input[name="ticket-type"]:checked');
    const numPeople = parseInt(document.getElementById('num-people').value);

    bookingData.ticketType = selectedTicket.value;
    bookingData.pricePerPerson = parseFloat(selectedTicket.dataset.price);
    bookingData.numPeople = numPeople;
    bookingData.totalAmount = bookingData.pricePerPerson * numPeople;

    // Generate forms for each person
    generatePersonForms();

    // Show step 2
    showStep(2);
}

function generatePersonForms() {
    const formsContainer = document.getElementById('people-forms');
    formsContainer.innerHTML = '';

    for (let i = 0; i < bookingData.numPeople; i++) {
        const personForm = document.createElement('div');
        personForm.className = 'person-form';
        personForm.innerHTML = `
            <h4>Person ${i + 1} Details</h4>
            <div class="form-row">
                <div class="form-group">
                    <label for="name-${i}">Full Name *</label>
                    <input type="text" id="name-${i}" name="name-${i}" required>
                </div>
                <div class="form-group">
                    <label for="age-${i}">Age *</label>
                    <input type="number" id="age-${i}" name="age-${i}" min="1" max="120" required>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="gender-${i}">Gender *</label>
                    <select id="gender-${i}" name="gender-${i}" required>
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="phone-${i}">Phone Number *</label>
                    <input type="tel" id="phone-${i}" name="phone-${i}" required>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="state-${i}">State *</label>
                    <input type="text" id="state-${i}" name="state-${i}" required>
                </div>
                <div class="form-group">
                    <label for="city-${i}">City *</label>
                    <input type="text" id="city-${i}" name="city-${i}" required>
                </div>
            </div>
        `;
        formsContainer.appendChild(personForm);
    }
}

function goToStep3() {
    // Validate all forms
    if (!validatePersonForms()) {
        alert('Please fill in all required fields for all people.');
        return;
    }

    // Save person data
    savePersonData();

    // Generate summary
    generateBookingSummary();

    // Show step 3
    showStep(3);
}

function validatePersonForms() {
    for (let i = 0; i < bookingData.numPeople; i++) {
        const requiredFields = [
            `name-${i}`, `age-${i}`, `gender-${i}`, 
            `phone-${i}`, `state-${i}`, `city-${i}`
        ];

        for (let field of requiredFields) {
            const input = document.getElementById(field);
            if (!input.value.trim()) {
                return false;
            }
        }
    }
    return true;
}

function savePersonData() {
    bookingData.people = [];
    
    for (let i = 0; i < bookingData.numPeople; i++) {
        const person = {
            name: document.getElementById(`name-${i}`).value.trim(),
            age: document.getElementById(`age-${i}`).value,
            gender: document.getElementById(`gender-${i}`).value,
            phone: document.getElementById(`phone-${i}`).value.trim(),
            state: document.getElementById(`state-${i}`).value.trim(),
            city: document.getElementById(`city-${i}`).value.trim()
        };
        bookingData.people.push(person);
    }
}

function generateBookingSummary() {
    const summaryContainer = document.getElementById('summary-details');
    const totalPriceElement = document.getElementById('total-price');

    let ticketTypeName = '';
    switch(bookingData.ticketType) {
        case 'day-pass':
            ticketTypeName = 'Day Pass';
            break;
        case 'family-pack':
            ticketTypeName = 'Family Pack';
            break;
        case 'season-pass':
            ticketTypeName = 'Season Pass';
            break;
    }

    let summaryHTML = `
        <div class="summary-item">
            <strong>Ticket Type:</strong> ${ticketTypeName}
        </div>
        <div class="summary-item">
            <strong>Number of People:</strong> ${bookingData.numPeople}
        </div>
        <div class="summary-item">
            <strong>Price per Person:</strong> $${bookingData.pricePerPerson.toFixed(2)}
        </div>
        <div class="people-summary">
            <h4>People Details:</h4>
    `;

    bookingData.people.forEach((person, index) => {
        summaryHTML += `
            <div class="person-summary">
                <strong>Person ${index + 1}:</strong> ${person.name}, Age: ${person.age}, ${person.gender}, ${person.phone}, ${person.city}, ${person.state}
            </div>
        `;
    });

    summaryHTML += '</div>';
    summaryContainer.innerHTML = summaryHTML;
    totalPriceElement.textContent = bookingData.totalAmount.toFixed(2);
}

async function processPayment() {
    const payBtn = document.getElementById('pay-now');
    payBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    payBtn.disabled = true;

    try {
        console.log('Sending booking data:', bookingData);
        
        const response = await fetch('/api/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ bookingData })
        });

        const result = await response.json();
        console.log('Server response:', result);

        if (response.ok && result.success) {
            // Display booking reference
            document.getElementById('booking-ref').textContent = result.bookingReference;
            
            // Show success message
            showStep(4);
        } else {
            throw new Error(result.error || `Server error: ${response.status}`);
        }
    } catch (error) {
        console.error('Error saving booking:', error);
        alert(`Booking failed: ${error.message}. Please check your internet connection and try again.`);
        
        // Reset button
        payBtn.innerHTML = '💳 Pay Now';
        payBtn.disabled = false;
    }
}

function showStep(stepNumber) {
    // Hide all steps
    const steps = document.querySelectorAll('.booking-step');
    steps.forEach(step => {
        step.classList.remove('active');
    });

    // Show current step
    if (stepNumber === 4) {
        document.getElementById('success-message').classList.add('active');
    } else {
        document.getElementById(`step${stepNumber}`).classList.add('active');
    }
    currentStep = stepNumber;

    // Scroll to top
    window.scrollTo(0, 0);
}