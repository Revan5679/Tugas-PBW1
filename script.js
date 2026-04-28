document.addEventListener('DOMContentLoaded', () => {
    // --- SHARED UTILITIES ---
    const currentUser = JSON.parse(localStorage.getItem('sitta_user'));
    
    // Protected Pages Check
    const protectedPages = ['dashboard.html', 'stok.html', 'tracking.html'];
    const currentPage = window.location.pathname.split('/').pop();

    if (protectedPages.includes(currentPage) && !currentUser) {
        window.location.href = 'index.html';
        return;
    }

    // Set User Name in Header & Sidebar
    const userNameEls = ['userName', 'userNameHeader', 'userNameStok', 'userNameSidebar'];
    userNameEls.forEach(id => {
        const el = document.getElementById(id);
        if (el && currentUser) el.textContent = currentUser.nama;
    });

    // Success Login Notification (Toastify)
    if (currentPage === 'dashboard.html' && currentUser && !sessionStorage.getItem('welcome_shown')) {
        Toastify({
            text: `👋 Selamat Datang, ${currentUser.nama}!`,
            duration: 4000,
            gravity: "bottom",
            position: "right",
            stopOnFocus: true,
            style: {
                background: "linear-gradient(to right, #003366, #005DAA)",
                borderRadius: "12px",
                fontWeight: "bold"
            }
        }).showToast();
        sessionStorage.setItem('welcome_shown', 'true');
    }

    // Logout Logic
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            Swal.fire({
                title: 'Konfirmasi Keluar',
                text: "Apakah Anda yakin ingin keluar dari sistem?",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#003366',
                cancelButtonColor: '#d33',
                confirmButtonText: 'Ya, Keluar',
                cancelButtonText: 'Batal'
            }).then((result) => {
                if (result.isConfirmed) {
                    localStorage.removeItem('sitta_user');
                    sessionStorage.removeItem('welcome_shown');
                    window.location.href = 'index.html';
                }
            });
        });
    }

    // Modal Handling (Vanilla)
    const modals = document.querySelectorAll('.modal-overlay');
    const closeBtns = document.querySelectorAll('.closeModal');
    
    const closeModal = (modal) => {
        modal.classList.add('modal-hidden');
    };

    const openModal = (modalId) => {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.remove('modal-hidden');
    };

    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modals.forEach(closeModal);
        });
    });

    window.addEventListener('click', (e) => {
        modals.forEach(modal => {
            if (e.target === modal) closeModal(modal);
        });
    });

    // --- LOGIN PAGE (index.html) ---
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            const user = dataPengguna.find(u => u.email === email && u.password === password);

            if (user) {
                localStorage.setItem('sitta_user', JSON.stringify(user));
                window.location.href = 'dashboard.html';
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Login Gagal',
                    text: 'Email atau Password yang Anda masukkan salah.',
                    confirmButtonColor: '#003366'
                });
            }
        });

        // Modals
        document.getElementById('lupaPasswordBtn')?.addEventListener('click', (e) => {
            e.preventDefault();
            openModal('lupaPasswordModal');
        });

        document.getElementById('daftarBtn')?.addEventListener('click', (e) => {
            e.preventDefault();
            openModal('daftarModal');
        });
    }

    // --- DASHBOARD PAGE ---
    const greetingEl = document.getElementById('greeting');
    if (greetingEl) {
        const getGreeting = (h) => {
            if (h >= 5 && h < 11) return 'Selamat Pagi';
            if (h >= 11 && h < 15) return 'Selamat Siang';
            if (h >= 15 && h < 19) return 'Selamat Sore';
            return 'Selamat Malam';
        };

        const hour = new Date().getHours();
        greetingEl.textContent = `${getGreeting(hour)}, ${currentUser.nama}!`;

        // Verification Tool for Console
        window.simulateSittaTime = (h) => {
            const simulatedGreeting = getGreeting(h);
            greetingEl.textContent = `${simulatedGreeting}, ${currentUser.nama}! (Simulated ${h}:00)`;
            console.log(`[SITTA Debug] Jam: ${h} -> Greeting: ${simulatedGreeting}`);
        };

        document.getElementById('totalBahanAjar').textContent = dataBahanAjar.length;
        document.getElementById('totalTracking').textContent = Object.keys(dataTracking).length;
        const unikLokasi = [...new Set(dataBahanAjar.map(item => item.kodeLokasi))];
        document.getElementById('totalLokasi').textContent = unikLokasi.length;
    }

    // --- TRACKING PAGE ---
    const trackBtn = document.getElementById('trackBtn');
    if (trackBtn) {
        trackBtn.addEventListener('click', () => {
            const doNo = document.getElementById('doInput').value;
            const data = dataTracking[doNo];
            
            const resultDiv = document.getElementById('trackingResult');
            const notFoundDiv = document.getElementById('trackingNotFound');

            if (data) {
                resultDiv.classList.remove('hidden');
                notFoundDiv.classList.add('hidden');

                document.getElementById('resNoDo').textContent = data.nomorDO;
                document.getElementById('resStatus').textContent = data.status;
                document.getElementById('resNama').textContent = data.nama;
                document.getElementById('resEkspedisi').textContent = data.ekspedisi;
                document.getElementById('resTanggal').textContent = data.tanggalKirim;
                document.getElementById('resTotal').textContent = data.total;
                document.getElementById('resPaket').textContent = data.paket;

                const progressBar = document.getElementById('resProgressBar');
                let width = '25%';
                let color = 'bg-primary';
                const status = data.status.toLowerCase();
                
                if (status.includes('diterima') || status.includes('selesai')) { width = '100%'; color = 'bg-green-500'; }
                else if (status.includes('perjalanan')) { width = '75%'; color = 'bg-blue-500'; }
                else if (status.includes('kirim')) { width = '50%'; color = 'bg-yellow-500'; }
                
                progressBar.style.width = width;
                progressBar.className = `${color} h-3 rounded-full transition-all duration-1000`;

                const timeline = document.getElementById('timeline');
                timeline.innerHTML = '';
                data.perjalanan.forEach((step, idx) => {
                    const item = document.createElement('div');
                    item.className = 'timeline-item timeline-line';
                    item.innerHTML = `
                        <div class="timeline-dot bg-primary"></div>
                        <div class="mb-8">
                            <p class="text-[10px] font-black text-primary uppercase tracking-widest">${step.waktu}</p>
                            <p class="text-sm text-gray-700 mt-1 font-medium">${step.keterangan}</p>
                        </div>
                    `;
                    timeline.appendChild(item);
                });

                Toastify({
                    text: `✅ Data DO ${doNo} Ditemukan`,
                    duration: 3000,
                    gravity: "bottom",
                    position: "right",
                    style: { background: "#003366", borderRadius: "10px" }
                }).showToast();

            } else {
                resultDiv.classList.add('hidden');
                notFoundDiv.classList.remove('hidden');
                Toastify({
                    text: `❌ Nomor DO ${doNo} Tidak Terdaftar`,
                    duration: 3000,
                    gravity: "bottom",
                    position: "right",
                    style: { background: "#ef4444", borderRadius: "10px" }
                }).showToast();
            }
        });
    }

    // --- STOK PAGE ---
    const stokTableBody = document.getElementById('stokTableBody');
    if (stokTableBody) {
        const renderStok = (data = dataBahanAjar) => {
            stokTableBody.innerHTML = '';
            data.forEach((item) => {
                const row = document.createElement('tr');
                row.className = 'hover:bg-gray-50 transition-colors border-b border-gray-100';
                row.innerHTML = `
                    <td class="table-cell">
                        <img src="${item.cover || 'image/placeholder.jpg'}" class="w-10 h-14 object-cover rounded shadow-sm border border-gray-200">
                    </td>
                    <td class="table-cell">
                        <p class="font-black text-primary text-xs uppercase">${item.kodeBarang}</p>
                        <p class="text-sm font-bold text-gray-800">${item.namaBarang}</p>
                    </td>
                    <td class="table-cell">
                        <p class="text-[10px] font-bold text-gray-500">${item.jenisBarang} • Edisi ${item.edisi}</p>
                    </td>
                    <td class="table-cell">
                        <span class="bg-gray-100 px-2 py-1 rounded text-[10px] font-black text-gray-600">${item.kodeLokasi}</span>
                    </td>
                    <td class="table-cell text-right font-black text-primary">${item.stok.toLocaleString()}</td>
                    <td class="table-cell text-center">
                        <button class="text-red-500 hover:text-red-700 p-2" onclick="this.closest('tr').remove()">🗑️</button>
                    </td>
                `;
                stokTableBody.appendChild(row);
            });
        };

        renderStok();

        document.getElementById('searchBahanAjar')?.addEventListener('input', (e) => {
            const q = e.target.value.toLowerCase();
            const filtered = dataBahanAjar.filter(i => i.namaBarang.toLowerCase().includes(q) || i.kodeBarang.toLowerCase().includes(q));
            renderStok(filtered);
        });

        const addStockBtn = document.getElementById('addStockBtn');
        const addStockModal = document.getElementById('addStockModal');
        const addStockForm = document.getElementById('addStockForm');

        addStockBtn?.addEventListener('click', () => openModal('addStockModal'));

        addStockForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const newItem = {
                namaBarang: document.getElementById('newNama').value,
                kodeBarang: document.getElementById('newKode').value,
                kodeLokasi: document.getElementById('newLokasi').value,
                jenisBarang: document.getElementById('newJenis').value,
                edisi: document.getElementById('newEdisi').value,
                stok: parseInt(document.getElementById('newStok').value),
                cover: document.getElementById('newCover').value || 'image/placeholder.jpg'
            };

            Swal.fire({
                title: 'Konfirmasi Penambahan',
                text: `Tambahkan ${newItem.namaBarang} ke dalam inventaris?`,
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#003366',
                cancelButtonColor: '#aaa',
                confirmButtonText: 'Ya, Tambahkan',
                cancelButtonText: 'Batal'
            }).then((result) => {
                if (result.isConfirmed) {
                    dataBahanAjar.unshift(newItem);
                    renderStok();
                    closeModal(addStockModal);
                    addStockForm.reset();
                    
                    Toastify({
                        text: "✅ Stok Berhasil Ditambahkan",
                        duration: 3000,
                        gravity: "bottom",
                        position: "right",
                        style: { background: "#003366", borderRadius: "10px" }
                    }).showToast();
                }
            });
        });
    }
});
