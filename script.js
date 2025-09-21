 document.addEventListener('DOMContentLoaded', function() {
        // --- ICONS ---
        const icons = {
            delete: `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>`,
            creditCard: `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" /><path fill-rule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm3 0a1 1 0 011-1h1a1 1 0 110 2H8a1 1 0 01-1-1z" clip-rule="evenodd" /></svg>`,
            upi: `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /></svg>`
        };
        
        // --- STATE MANAGEMENT ---
        const appState = {
            users: [
                { email: 'admin@email.com', password: 'admin', role: 'admin', name: 'Admin' },
                { email: 'user@email.com', password: 'user', role: 'user', name: 'John Smith', vehicleNumber: 'TN-09-AB-1234', phone: '9876543210' }
            ],
            loggedInUser: null,
            upcomingBookings: [],
            parkingLots: {
                "City Center Mall": { lanes: ["A-1", "A-2", "B-1", "B-2", "C-1", "C-2"], rate: 25 },
                "Downtown Plaza": { lanes: ["P-01", "P-02", "P-03"], rate: 30 }
            },
            currentBooking: {}
        };

        // --- DOM SELECTORS ---
        const authView = document.getElementById('authView');
        const appView = document.getElementById('appView');
        const loginForm = document.getElementById('loginForm');
        const signupForm = document.getElementById('signupForm');
        const showSignupLink = document.getElementById('showSignupLink');
        const showLoginLink = document.getElementById('showLoginLink');
        const loginBtn = document.getElementById('loginBtn');
        const signupBtn = document.getElementById('signupBtn');
        const logoutBtn = document.getElementById('logoutBtn');
        const welcomeMsg = document.getElementById('welcomeMsg');
        const dashboardBtn = document.getElementById('dashboardBtn');
        const bookingBtn = document.getElementById('bookingBtn');
        const adminPanelBtn = document.getElementById('adminPanelBtn');
        const dashboardView = document.getElementById('dashboardView');
        const bookingView = document.getElementById('bookingView');
        const adminView = document.getElementById('adminView');
        const addLocationBtn = document.getElementById('addLocationBtn');
        const addSlotBtn = document.getElementById('addSlotBtn');
        const bookingLocation = document.getElementById('bookingLocation');
        const manageSlotsLocation = document.getElementById('manageSlotsLocation');
        const bookingDate = document.getElementById('bookingDate');
        const bookingTime = document.getElementById('bookingTime');
        const bookingDuration = document.getElementById('bookingDuration');
        const parkingLanes = document.getElementById('parkingLanes');
        const bookingSummary = document.getElementById('bookingSummary');
        const proceedToPaymentBtn = document.getElementById('proceedToPaymentBtn');


        // --- INITIALIZATION ---
        function init() {
            // **FIXED**: Restored all authentication event listeners
            showSignupLink.addEventListener('click', (e) => { e.preventDefault(); toggleAuthForms(true); });
            showLoginLink.addEventListener('click', (e) => { e.preventDefault(); toggleAuthForms(false); });
            loginBtn.addEventListener('click', handleLogin);
            signupBtn.addEventListener('click', handleSignup);
            logoutBtn.addEventListener('click', handleLogout);

            bookingDate.min = new Date().toISOString().split("T")[0];
        }

        // --- AUTHENTICATION LOGIC ---
        function toggleAuthForms(showSignup) {
            loginForm.classList.toggle('hidden', showSignup);
            signupForm.classList.toggle('hidden', !showSignup);
        }

        function handleLogin() {
            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value.trim();
            const user = appState.users.find(u => u.email === email && u.password === password);

            if (user) {
                appState.loggedInUser = user;
                authView.classList.add('hidden');
                appView.classList.remove('hidden');
                initializeAppView();
                showToast(`Welcome back, ${user.name}!`, 'success');
            } else {
                showToast('Invalid email or password.', 'error');
            }
        }

        function handleSignup() {
            const newUser = {
                name: document.getElementById('signupName').value,
                email: document.getElementById('signupEmail').value,
                password: document.getElementById('signupPassword').value,
                vehicleNumber: document.getElementById('signupVehicle').value,
                phone: document.getElementById('signupPhone').value,
                role: 'user'
            };
            
            if (!newUser.name || !newUser.email || !newUser.password || !newUser.vehicleNumber) {
                showToast('Please fill all required fields.', 'error'); return;
            }
            if (appState.users.some(u => u.email === newUser.email)) {
                showToast('An account with this email already exists.', 'error'); return;
            }

            appState.users.push(newUser);
            showToast('Account created successfully! Please login.', 'success');
            toggleAuthForms(false);
            document.getElementById('signupForm').querySelectorAll('input').forEach(input => input.value = '');
        }

        function handleLogout() {
            appState.loggedInUser = null;
            appView.classList.add('hidden');
            authView.classList.remove('hidden');
            document.getElementById('loginEmail').value = '';
            document.getElementById('loginPassword').value = '';
        }

        // --- APPLICATION INITIALIZATION (POST-LOGIN) ---
        function initializeAppView() {
            const user = appState.loggedInUser;
            welcomeMsg.textContent = `Welcome, ${user.name}`;
            adminPanelBtn.classList.toggle('hidden', user.role !== 'admin');
            
            dashboardBtn.addEventListener('click', () => switchView('dashboard'));
            bookingBtn.addEventListener('click', () => switchView('booking'));
            if(user.role === 'admin') adminPanelBtn.addEventListener('click', () => switchView('admin'));

            // Admin listeners
            addLocationBtn.addEventListener('click', handleAddLocation);
            addSlotBtn.addEventListener('click', handleAddSlot);
            manageSlotsLocation.addEventListener('change', () => renderSlotsList(manageSlotsLocation.value));

            // User booking listeners
            [bookingLocation, bookingDate, bookingTime, bookingDuration].forEach(el => el.addEventListener('change', renderParkingLanes));
            proceedToPaymentBtn.addEventListener('click', initiatePaymentProcess);

            switchView('dashboard');
        }

        function switchView(viewName) {
            [dashboardView, bookingView, adminView].forEach(v => v.classList.add('hidden'));
            [dashboardBtn, bookingBtn, adminPanelBtn].forEach(btn => btn.classList.remove('bg-blue-600', 'text-white'));
            
            const viewMap = {
                dashboard: { view: dashboardView, btn: dashboardBtn, render: renderUserDashboard },
                booking: { view: bookingView, btn: bookingBtn, render: initializeBookingForm },
                admin: { view: adminView, btn: adminPanelBtn, render: renderAdminDashboard }
            };

            const selected = viewMap[viewName];
            if (selected) {
                if (viewName === 'admin' && appState.loggedInUser.role !== 'admin') return;
                selected.view.classList.remove('hidden');
                selected.btn.classList.add('bg-blue-600', 'text-white');
                selected.render();
            }
        }
        
        // --- USER DASHBOARD RENDERING ---
        function renderUserDashboard() {
            const userBookings = appState.upcomingBookings
                .filter(b => b.userEmail === appState.loggedInUser.email)
                .sort((a,b) => new Date(a.date + 'T' + a.time) - new Date(b.date + 'T' + b.time));

            let bookingsHtml = userBookings.map(book => `
                <div class="flex justify-between items-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div>
                        <p class="font-semibold text-blue-800">${book.lane} at ${book.location}</p>
                        <p class="text-sm text-blue-600">${new Date(book.date + 'T' + book.time).toLocaleString()} for ${book.duration} hr(s)</p>
                        <p class="text-sm font-bold text-green-700 mt-1">Paid: ₹${book.cost}</p>
                    </div>
                    <button class="p-2 text-red-600 hover:bg-red-200 rounded-full" onclick="cancelBooking('${book.id}')" title="Cancel Booking">${icons.delete}</button>
                </div>
            `).join('');

            dashboardView.innerHTML = `
                <div class="bg-white rounded-xl shadow-lg p-6">
                    <h2 class="text-xl font-bold text-gray-800 mb-4">My Upcoming Bookings</h2>
                    <div class="space-y-3">${bookingsHtml || '<p class="text-gray-500">No bookings found.</p>'}</div>
                </div>`;
        }
        
        // --- BOOKING LOGIC (USER) ---
        function initializeBookingForm() {
            const user = appState.loggedInUser;
            document.getElementById('bookName').value = user.name;
            document.getElementById('bookVehicle').value = user.vehicleNumber;
            document.getElementById('bookPhone').value = user.phone || '';
            
            populateLocationDropdowns();
            bookingDuration.innerHTML = Array.from({length: 8}, (_, i) => `<option value="${i+1}">${i+1} hour${i > 0 ? 's' : ''}</option>`).join('');
            
            resetBookingSelection();
        }
        
        function resetBookingSelection() {
            appState.currentBooking = {};
            parkingLanes.innerHTML = `<p class="col-span-4 text-center text-gray-500">Please select all booking details.</p>`;
            bookingSummary.classList.add('hidden');
            proceedToPaymentBtn.disabled = true;
            document.querySelectorAll('.parking-spot').forEach(btn => btn.classList.remove('selected'));
        }

        function renderParkingLanes() {
            const locationName = bookingLocation.value;
            const date = bookingDate.value;
            const time = bookingTime.value;

            resetBookingSelection();
            if (!locationName || !date || !time) return;

            const lot = appState.parkingLots[locationName];
            const bookedLanes = appState.upcomingBookings.filter(b => b.location === locationName && b.date === date).map(b => b.lane);

            parkingLanes.innerHTML = lot.lanes.map(lane => {
                const isTaken = bookedLanes.includes(lane);
                return `<button class="parking-spot p-2 border-2 rounded-lg text-sm font-semibold ${isTaken ? 'slot-taken' : 'border-gray-300'}" ${isTaken ? 'disabled' : ''} onclick="handleSlotSelection(this, '${lane}')">${lane}</button>`;
            }).join('');
        }

        window.handleSlotSelection = (btnElement, lane) => {
            appState.currentBooking.lane = lane;
            document.querySelectorAll('.parking-spot').forEach(btn => btn.classList.remove('selected'));
            btnElement.classList.add('selected');
            updateBookingSummary();
        }

        function updateBookingSummary() {
            if (!appState.currentBooking.lane) {
                resetBookingSelection();
                return;
            }

            const locationName = bookingLocation.value;
            const duration = parseInt(bookingDuration.value, 10);
            const rate = appState.parkingLots[locationName].rate;
            const totalCost = duration * rate;

            appState.currentBooking.cost = totalCost;

            bookingSummary.innerHTML = `
                <h4 class="font-bold text-gray-800">Booking Summary</h4>
                <div class="mt-2 text-sm space-y-1">
                    <p><strong>Slot:</strong> <span class="font-semibold text-blue-700">${appState.currentBooking.lane}</span> at ${locationName}</p>
                    <p><strong>Duration:</strong> ${duration} hour(s)</p>
                    <p class="font-bold text-lg"><strong>Total Cost:</strong> ₹${totalCost}</p>
                </div>`;
            bookingSummary.classList.remove('hidden');
            proceedToPaymentBtn.disabled = false;
        }
        
        // --- PAYMENT WORKFLOW ---
        function initiatePaymentProcess() {
            if (!appState.currentBooking.lane) {
                showToast('Please select a parking slot first.', 'error');
                return;
            }
            const bookingDetails = {
                id: `booking_${Date.now()}`,
                userEmail: appState.loggedInUser.email,
                userPhone: document.getElementById('bookPhone').value.trim() || appState.loggedInUser.phone,
                location: bookingLocation.value,
                lane: appState.currentBooking.lane,
                date: bookingDate.value,
                time: bookingTime.value,
                duration: parseInt(bookingDuration.value, 10),
                cost: appState.currentBooking.cost
            };
            appState.currentBooking = bookingDetails;
            showPaymentModal();
        }

        function showPaymentModal() {
            const booking = appState.currentBooking;
            const modalContent = `
                <div class="modal-content">
                    <h3 class="text-xl font-bold mb-2 text-gray-800">Complete Your Payment</h3>
                    <p class="text-sm text-gray-600 mb-4">Booking slot <span class="font-bold">${booking.lane}</span> at <span class="font-bold">${booking.location}</span>.</p>
                    <div class="bg-gray-100 p-3 rounded-lg mb-4"><p class="text-lg font-bold text-center text-blue-700">Total Amount: ₹${booking.cost}</p></div>
                    <div class="flex border-b mb-4">
                        <div id="cardTab" class="payment-tab active" onclick="switchPaymentTab('card')">Card</div>
                        <div id="upiTab" class="payment-tab" onclick="switchPaymentTab('upi')">UPI</div>
                    </div>
                    <div id="cardPaymentForm" class="space-y-3">
                        <div>
                            <label class="text-sm font-medium text-gray-700">Card Number</label>
                            <input id="cardNumber" type="text" placeholder="1234 5678 9101 1121" class="w-full p-2 border rounded mt-1">
                        </div>
                        <div class="grid grid-cols-2 gap-3">
                            <div><label class="text-sm font-medium text-gray-700">Expiry (MM/YY)</label><input id="cardExpiry" type="text" placeholder="MM/YY" class="w-full p-2 border rounded mt-1"></div>
                            <div><label class="text-sm font-medium text-gray-700">CVV</label><input id="cardCvv" type="text" placeholder="123" class="w-full p-2 border rounded mt-1"></div>
                        </div>
                    </div>
                    <div id="upiPaymentForm" class="hidden space-y-3">
                        <div><label class="text-sm font-medium text-gray-700">Your UPI ID</label><input id="upiId" type="text" placeholder="yourname@bank" class="w-full p-2 border rounded mt-1"></div>
                        <p class="text-xs text-gray-500 text-center">A payment request will be sent to your UPI app.</p>
                    </div>
                    <div class="mt-6 flex justify-end gap-3">
                        <button id="cancelPaymentBtn" class="px-4 py-2 rounded-lg font-medium bg-gray-200 hover:bg-gray-300">Cancel</button>
                        <button id="payNowBtn" class="px-6 py-2 rounded-lg font-medium bg-green-600 text-white hover:bg-green-700 flex items-center gap-2">
                           <span id="payIcon">${icons.creditCard}</span><span id="payNowBtnText">Pay Now</span>
                        </button>
                    </div>
                </div>`;
            showModal(modalContent);
            document.getElementById('payNowBtn').onclick = handleFinalPayment;
            document.getElementById('cancelPaymentBtn').onclick = closeModal;
        }
        
        window.switchPaymentTab = (tabName) => {
            const [cardTab, upiTab] = [document.getElementById('cardTab'), document.getElementById('upiTab')];
            const [cardForm, upiForm] = [document.getElementById('cardPaymentForm'), document.getElementById('upiPaymentForm')];
            document.getElementById('payIcon').innerHTML = tabName === 'card' ? icons.creditCard : icons.upi;
            cardTab.classList.toggle('active', tabName === 'card');
            upiTab.classList.toggle('active', tabName === 'upi');
            cardForm.classList.toggle('hidden', tabName !== 'card');
            upiForm.classList.toggle('hidden', tabName !== 'upi');
        }

        function handleFinalPayment() {
            const isCardPayment = !document.getElementById('cardPaymentForm').classList.contains('hidden');
            let isValid = isCardPayment
                ? (document.getElementById('cardNumber').value && document.getElementById('cardExpiry').value && document.getElementById('cardCvv').value)
                : (document.getElementById('upiId').value && document.getElementById('upiId').value.includes('@'));

            if (!isValid) {
                showToast('Please fill in valid payment details.', 'error');
                return;
            }

            const payNowBtn = document.getElementById('payNowBtn');
            payNowBtn.disabled = true;
            payNowBtn.querySelector('#payNowBtnText').innerHTML = `<span class="spinner"></span> Processing...`;

            setTimeout(() => {
                appState.upcomingBookings.push(appState.currentBooking);
                closeModal();
                showToast('Payment successful! Booking confirmed.', 'success');
                sendSimulatedNotifications(appState.currentBooking);
                switchView('dashboard');
            }, 2000);
        }
        
        function sendSimulatedNotifications(booking) {
             setTimeout(() => showToast(`Email confirmation sent to ${booking.userEmail}`, 'info'), 500);
            if (booking.userPhone) {
                 setTimeout(() => showToast(`SMS notification sent to ${booking.userPhone}`, 'info'), 1000);
            }
        }

        // --- ADMIN DASHBOARD LOGIC ---
        function renderAdminDashboard() {
            renderAdminStats();
            renderLocationsList();
            populateLocationDropdowns();
            renderSlotsList(manageSlotsLocation.value);
            renderAllBookingsList();
        }

        function renderAdminStats() {
            const totalLocations = Object.keys(appState.parkingLots).length;
            const totalSlots = Object.values(appState.parkingLots).reduce((sum, lot) => sum + lot.lanes.length, 0);
            const activeBookings = appState.upcomingBookings.length;
            
            document.getElementById('adminStats').innerHTML = `
                <div class="bg-blue-100 p-4 rounded-lg"><p class="font-bold text-blue-800 text-2xl">${totalLocations}</p><p class="text-blue-700">Total Locations</p></div>
                <div class="bg-green-100 p-4 rounded-lg"><p class="font-bold text-green-800 text-2xl">${totalSlots}</p><p class="text-green-700">Total Parking Slots</p></div>
                <div class="bg-yellow-100 p-4 rounded-lg"><p class="font-bold text-yellow-800 text-2xl">${activeBookings}</p><p class="text-yellow-700">Active Bookings</p></div>`;
        }

        function renderLocationsList() {
            const listContainer = document.getElementById('locationsList');
            const locationsHtml = Object.entries(appState.parkingLots).map(([name, lot]) => `
                <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg border">
                    <div><p class="font-semibold text-gray-800">${name}</p><p class="text-sm text-gray-500">${lot.lanes.length} slots</p></div>
                    <span class="font-semibold text-green-600">₹${lot.rate}/hr</span>
                </div>`).join('');
            listContainer.innerHTML = locationsHtml || `<p class="text-gray-500">No locations added yet.</p>`;
        }
        
        function renderSlotsList(locationName) {
            const slotsContainer = document.getElementById('slotsList');
            slotsContainer.innerHTML = !locationName ? `<p class="col-span-6 text-center text-gray-500">Please select a location.</p>`
                : appState.parkingLots[locationName].lanes.map(lane => `<div class="bg-gray-200 p-2 rounded text-center font-mono">${lane}</div>`).join('');
        }

        function handleAddLocation() {
            const modalContent = `
                <div class="modal-content w-full max-w-sm">
                    <h3 class="text-xl font-bold mb-4">Add New Location</h3>
                    <div class="space-y-3">
                        <input type="text" id="newLocationName" placeholder="Location Name" class="w-full p-2 border rounded">
                        <input type="number" id="newLocationRate" placeholder="Rate per hour" class="w-full p-2 border rounded">
                    </div>
                    <div class="mt-6 flex justify-end gap-3">
                        <button id="cancelAddLocation" class="px-4 py-2 rounded-lg font-medium bg-gray-200 hover:bg-gray-300">Cancel</button>
                        <button id="saveNewLocation" class="px-4 py-2 rounded-lg font-medium bg-blue-600 text-white hover:bg-blue-700">Save</button>
                    </div>
                </div>`;
            showModal(modalContent);
            
            document.getElementById('saveNewLocation').onclick = () => {
                const name = document.getElementById('newLocationName').value.trim();
                const rate = parseInt(document.getElementById('newLocationRate').value, 10);
                if (name && rate > 0) {
                    if(appState.parkingLots[name]) {
                        showToast(`Location "${name}" already exists.`, 'error');
                        return;
                    }
                    appState.parkingLots[name] = { lanes: [], rate: rate };
                    showToast('Location added!', 'success');
                    renderAdminDashboard();
                    closeModal();
                } else {
                    showToast('Please enter a valid name and rate.', 'error');
                }
            };
            document.getElementById('cancelAddLocation').onclick = closeModal;
        }

        function handleAddSlot() {
            const locationName = manageSlotsLocation.value;
            const newSlotName = document.getElementById('newSlotName').value.trim().toUpperCase();
            if (!locationName || !newSlotName) {
                showToast('Please select a location and enter a slot name.', 'error'); return;
            }
            if (appState.parkingLots[locationName].lanes.includes(newSlotName)) {
                 showToast(`Slot "${newSlotName}" already exists here.`, 'error'); return;
            }
            appState.parkingLots[locationName].lanes.push(newSlotName);
            appState.parkingLots[locationName].lanes.sort();
            showToast(`Slot ${newSlotName} added to ${locationName}.`, 'success');
            document.getElementById('newSlotName').value = '';
            renderAdminDashboard();
        }

        function renderAllBookingsList() {
            const listContainer = document.getElementById('allBookingsList');
            const sortedBookings = [...appState.upcomingBookings].sort((a,b) => new Date(a.date + 'T' + a.time) - new Date(b.date + 'T' + b.time));
            if(sortedBookings.length === 0) {
                listContainer.innerHTML = `<p class="text-gray-500">No bookings across the system.</p>`;
                return;
            }
            listContainer.innerHTML = sortedBookings.map(book => {
                const user = appState.users.find(u => u.email === book.userEmail);
                return `
                <div class="grid grid-cols-5 gap-4 items-center p-2 bg-gray-50 rounded border">
                    <span><strong>${user.name}</strong><br><span class="text-sm text-gray-600">${user.vehicleNumber}</span></span>
                    <span>${book.lane} @ ${book.location}</span>
                    <span>${new Date(book.date + 'T' + book.time).toLocaleString()}</span>
                    <span class="font-semibold">₹${book.cost}</span>
                    <button class="p-2 text-red-600 hover:bg-red-100 rounded-full justify-self-end" onclick="adminCancelBooking('${book.id}')">${icons.delete}</button>
                </div>`;
            }).join('');
        }
        
        window.cancelBooking = (bookingId) => {
            appState.upcomingBookings = appState.upcomingBookings.filter(b => b.id !== bookingId);
            showToast('Booking cancelled successfully. Refund simulated.', 'success');
            renderUserDashboard();
            if(bookingView.offsetParent !== null) renderParkingLanes();
        };
        window.adminCancelBooking = (bookingId) => {
            appState.upcomingBookings = appState.upcomingBookings.filter(b => b.id !== bookingId);
            showToast('Booking removed by admin.', 'success');
            renderAdminDashboard();
        };

        // --- UTILITY FUNCTIONS ---
        function populateLocationDropdowns() {
            [bookingLocation, manageSlotsLocation].forEach(dropdown => {
                const currentValue = dropdown.value;
                dropdown.innerHTML = '<option value="">-- Select a Location --</option>' + Object.keys(appState.parkingLots).map(loc => `<option value="${loc}">${loc}</option>`).join('');
                if(currentValue) dropdown.value = currentValue;
            });
        }
        function showModal(content) {
            document.getElementById('modalContainer').innerHTML = content;
            document.getElementById('modalContainer').classList.add('show');
        }
        function closeModal() {
            document.getElementById('modalContainer').classList.remove('show');
        }
        function showToast(message, type = 'success') {
            const toast = document.createElement('div');
            toast.className = `toast ${type}`;
            toast.innerHTML = `<p class="font-semibold">${message}</p>`;
            document.getElementById('toastContainer').appendChild(toast);
            setTimeout(() => toast.classList.add('show'), 100);
            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => toast.remove(), 500);
            }, 3500);
        }

        // --- START THE APP ---
        init();
    });