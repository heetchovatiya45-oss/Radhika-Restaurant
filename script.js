document.addEventListener('DOMContentLoaded', () => {

    // Register GSAP plugins
    gsap.registerPlugin(ScrollTrigger);

    // 1. Smooth Scrolling with Lenis
    const lenis = new Lenis({
        lerp: 0.08,
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        smoothTouch: false,
        touchMultiplier: 2,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Sync Lenis with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);

    // 2. Custom Cursor
    const cursor = document.querySelector('.cursor');
    const follower = document.querySelector('.cursor-follower');
    
    let mouseX = 0, mouseY = 0;
    let followerX = 0, followerY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Instant cursor move
        gsap.to(cursor, {
            x: mouseX,
            y: mouseY,
            duration: 0
        });
    });

    // Smooth follower animation loop
    gsap.ticker.add(() => {
        followerX += (mouseX - followerX) * 0.1;
        followerY += (mouseY - followerY) * 0.1;
        gsap.set(follower, { x: followerX, y: followerY });
    });

    // Cursor hover effects
    const hoverElements = document.querySelectorAll('a, button, .magnetic, .menu-card');
    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.classList.add('hover');
            follower.classList.add('hover');
        });
        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('hover');
            follower.classList.remove('hover');
        });
    });

    // 3. Magnetic Effect
    const magneticEls = document.querySelectorAll('.magnetic');
    magneticEls.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const strength = el.dataset.strength || 20;
            const x = (e.clientX - rect.left - rect.width / 2) / rect.width * strength;
            const y = (e.clientY - rect.top - rect.height / 2) / rect.height * strength;
            
            gsap.to(el, { x: x, y: y, duration: 0.3, ease: "power2.out" });
        });
        
        el.addEventListener('mouseleave', () => {
            gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.3)" });
        });
    });

    // 4. Wrap inner text for primary button
    document.querySelectorAll('.btn-primary').forEach(btn => {
        if(!btn.querySelector('span')) {
            const text = btn.textContent;
            btn.textContent = '';
            const span = document.createElement('span');
            span.textContent = text;
            btn.appendChild(span);
        }
    });

    // 5. Preloader Animation
    const preloaderText = new SplitType('.loader-text', { types: 'chars' });
    gsap.set(preloaderText.chars, { y: 100 });

    const tlLoader = gsap.timeline();
    let counter = { value: 0 };
    
    // Set initial SVG stroke state
    gsap.set(['.cloche-base', '.cloche-dome', '.cloche-handle'], { 
        strokeDasharray: 200, 
        strokeDashoffset: 200 
    });
    
    // Steam starting position
    gsap.set('.steam', { y: 15, opacity: 0 });

    tlLoader
    // Draw the cloche
    .to(['.cloche-base', '.cloche-dome', '.cloche-handle'], {
        strokeDashoffset: 0,
        duration: 1.2,
        ease: "power2.inOut",
        stagger: 0.1
    })
    // Lift the dome
    .to(['.cloche-dome', '.cloche-handle'], {
        y: -15,
        duration: 0.8,
        ease: "back.out(1.5)"
    }, "-=0.3")
    // Steam rises
    .to('.steam', {
        y: 0,
        opacity: 0.8,
        duration: 1,
        stagger: 0.15,
        ease: "power2.out"
    }, "-=0.6")
    // Steam floats continuously
    .to('.steam', {
        y: -10,
        opacity: 0,
        duration: 1.5,
        stagger: 0.2,
        ease: "power1.inOut",
        repeat: 1
    }, "-=0.5")
    // Animate text up
    .to(preloaderText.chars, {
        y: 0,
        stagger: 0.05,
        duration: 1,
        ease: "power4.out"
    }, "-=2")
    .to(counter, {
        value: 100,
        duration: 2.5,
        ease: "power3.inOut",
        onUpdate: () => {
            let val = Math.round(counter.value).toString().padStart(3, '0');
            document.querySelector('.loader-counter').textContent = val;
        }
    }, 0)
    .to('.loader-content', {
        y: -50,
        opacity: 0,
        scale: 0.9,
        duration: 0.8,
        ease: "power4.in"
    })
    .to('.panel-left', {
        xPercent: -100,
        duration: 1.2,
        ease: "power4.inOut"
    }, "-=0.2")
    .to('.panel-right', {
        xPercent: 100,
        duration: 1.2,
        ease: "power4.inOut"
    }, "<")
    .set('.loader', { display: 'none' })
    .call(() => {
        document.body.classList.remove('loading');
        initHeroAnimations();
    });

    // 6. Split Text & Hero Animations
    const splitTexts = document.querySelectorAll('.split-text');
    splitTexts.forEach(text => {
        new SplitType(text, { types: 'words, chars' });
        gsap.set(text.querySelectorAll('.char'), { yPercent: 110, opacity: 0 });
    });

    function initHeroAnimations() {
        const tlHero = gsap.timeline();
        
        tlHero.fromTo('.hero-bg', {
            scale: 1.15
        }, {
            scale: 1,
            duration: 2.5,
            ease: "expo.out"
        }, 0)
        .to('.hero .char', {
            yPercent: 0,
            opacity: 1,
            stagger: 0.03,
            duration: 1.2,
            ease: "power4.out"
        }, "-=2")
        .to('.hero-subtitle', {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: "power3.out"
        }, "-=1")
        .to('.hero-btns', {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: "power3.out"
        }, "-=0.8")
        .to('.scroll-indicator', {
            opacity: 1,
            duration: 1
        }, "-=0.5")
        .to('.hero-badge', {
            opacity: 1,
            scale: 1,
            duration: 1.5,
            ease: "elastic.out(1, 0.5)"
        }, "-=0.8");
    }

    // 7. Scroll Animations
    // Header Scroll
    const header = document.getElementById('navbar');
    ScrollTrigger.create({
        start: 'top -50',
        end: 99999,
        toggleClass: { className: 'scrolled', targets: header }
    });

    // Section Titles & Fade Texts
    document.querySelectorAll('section:not(.hero)').forEach(section => {
        const chars = section.querySelectorAll('.split-text .char');
        if(chars.length) {
            gsap.to(chars, {
                scrollTrigger: {
                    trigger: section,
                    start: "top 80%",
                },
                yPercent: 0,
                opacity: 1,
                stagger: 0.02,
                duration: 1.2,
                ease: "expo.out"
            });
        }

        const fadeTexts = section.querySelectorAll('.fade-text');
        if(fadeTexts.length) {
            gsap.fromTo(fadeTexts, 
                { opacity: 0, y: 30 },
                {
                    scrollTrigger: { trigger: section, start: "top 80%" },
                    opacity: 1, y: 0, duration: 1, stagger: 0.2, ease: "power3.out"
                }
            );
        }
    });

    // Fade Up Elements
    gsap.utils.toArray('.fade-up').forEach(elem => {
        gsap.fromTo(elem, 
            { opacity: 0, y: 50 },
            {
                scrollTrigger: {
                    trigger: elem,
                    start: "top 85%",
                },
                opacity: 1, y: 0, duration: 1, ease: "power3.out"
            }
        );
    });

    // Image Parallax
    gsap.utils.toArray('.parallax-img').forEach(imgContainer => {
        const img = imgContainer.querySelector('img');
        gsap.to(img, {
            scrollTrigger: {
                trigger: imgContainer,
                start: "top bottom",
                end: "bottom top",
                scrub: true
            },
            yPercent: 20,
            ease: "none"
        });
    });

    // Image Scale Reveal
    gsap.utils.toArray('.scale-img').forEach(img => {
        gsap.fromTo(img, 
            { scale: 1.4 },
            {
                scrollTrigger: {
                    trigger: img,
                    start: "top 90%",
                },
                scale: 1,
                duration: 1.5,
                ease: "power4.out"
            }
        );
    });

    // Hero Background Parallax
    gsap.to('.hero-bg-wrapper', {
        scrollTrigger: {
            trigger: '.hero',
            start: "top top",
            end: "bottom top",
            scrub: true
        },
        yPercent: 30,
        ease: "none"
    });

    // Marquee Scroll Effect
    gsap.to('.marquee-section', {
        scrollTrigger: {
            trigger: '.marquee-section',
            start: "top bottom",
            end: "bottom top",
            scrub: true
        },
        rotation: 2,
        ease: "none"
    });

    // --- Login Modal Logic ---
    const loginTrigger = document.getElementById('login-trigger');
    const loginModal = document.getElementById('login-modal');
    const closeModal = document.getElementById('close-modal');
    const modalOverlay = document.querySelector('.modal-overlay');

    if(loginTrigger && loginModal) {
        loginTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            loginModal.classList.add('active');
            lenis.stop(); // Stop scroll when modal is open
        });

        const closeFunc = () => {
            loginModal.classList.remove('active');
            lenis.start();
        };

        closeModal.addEventListener('click', closeFunc);
        modalOverlay.addEventListener('click', closeFunc);
    }

    // --- Menu Data (30+ Veg Items) ---
    const menuData = [
        { name: "Kathiyawadi Thali", price: "₹450", desc: "Authentic full thali with sev tameta, ringan olo, bajra rotla, dal, rice, and sweet.", category: "main", img: "gujarati_thali.png" },
        { name: "Sev Tameta Nu Shaak", price: "₹220", desc: "Spicy and tangy tomato curry topped with crispy besan sev.", category: "main", img: "sev_tameta.png" },
        { name: "Khaman Dhokla", price: "₹120", desc: "Soft and spongy steamed gram flour cakes tempered with mustard seeds.", category: "starters", img: "khaman_dhokla.png" },
        { name: "Khandvi", price: "₹140", desc: "Delicate gram flour rolls garnished with fresh coconut and coriander.", category: "starters", img: "khandvi.png" },
        { name: "Ringan No Olo", price: "₹240", desc: "Smoked eggplant mash cooked with garlic, onions, and traditional spices.", category: "main", img: "dish1.png" },
        { name: "Bajra Na Rotla", price: "₹60", desc: "Thick pearl millet flatbreads cooked on a clay tawa, served with white butter.", category: "breads", img: "dish2_veg.png" },
        { name: "Fafda Jalebi", price: "₹180", desc: "Crispy besan fafda paired with hot, sweet jalebis.", category: "desserts", img: "dish3.png" },
        { name: "Rajwadi Mohanthal", price: "₹160", desc: "Rich gram flour fudge made with pure ghee and dry fruits.", category: "desserts", img: "dish1.png" },
        { name: "Masala Chaas", price: "₹80", desc: "Refreshing spiced buttermilk, a must-have with Kathiyawadi food.", category: "beverages", img: "dish2_veg.png" },
        { name: "Vaghareli Khichdi", price: "₹190", desc: "Spiced rice and lentil porridge tempered with garlic and ghee.", category: "main", img: "dish3.png" },
        { name: "Undhiyu", price: "₹280", desc: "Classic mixed vegetable delicacy cooked with muthiya and traditional spices.", category: "main", img: "gujarati_thali.png" },
        { name: "Lasaniya Batata", price: "₹210", desc: "Baby potatoes cooked in a fiery garlic and red chili gravy.", category: "main", img: "sev_tameta.png" },
        { name: "Methi Na Gota", price: "₹130", desc: "Crispy fenugreek fritters served with sweet Kadhi.", category: "starters", img: "khaman_dhokla.png" },
        { name: "Dal Dhokli", price: "₹200", desc: "Whole wheat dumplings simmered in sweet and spicy lentil stew.", category: "main", img: "dish1.png" },
        { name: "Shrikhand", price: "₹150", desc: "Strained yogurt dessert flavored with cardamom and saffron.", category: "desserts", img: "khandvi.png" },
        { name: "Puran Poli (Vedmi)", price: "₹170", desc: "Sweet flatbread stuffed with lentil and jaggery.", category: "desserts", img: "dish2_veg.png" },
        { name: "Thepla", price: "₹90", desc: "Spiced fenugreek flatbreads, perfect with pickle and curd.", category: "breads", img: "dish3.png" },
        { name: "Bhakri", price: "₹80", desc: "Crispy and thick whole wheat biscuit-like bread.", category: "breads", img: "dish1.png" },
        { name: "Handvo", price: "₹160", desc: "Savory vegetable cake made from rice and lentils.", category: "starters", img: "khaman_dhokla.png" },
        { name: "Patra", price: "₹140", desc: "Colocasia leaves coated with spiced gram flour paste and steamed.", category: "starters", img: "khandvi.png" },
        { name: "Khichu", price: "₹110", desc: "Steamed rice flour dough served with raw oil and pickle masala.", category: "starters", img: "dish2_veg.png" },
        { name: "Kaju Gathiya", price: "₹250", desc: "Rich curry made with cashew nuts and thick gram flour sev.", category: "main", img: "sev_tameta.png" },
        { name: "Dahi Tikhari", price: "₹180", desc: "Spicy tempered yogurt, a Kathiyawadi specialty.", category: "main", img: "dish3.png" },
        { name: "Gulab Jamun", price: "₹120", desc: "Soft milk solid dumplings soaked in rose-scented syrup.", category: "desserts", img: "dish1.png" },
        { name: "Gajar Halwa", price: "₹140", desc: "Warm carrot pudding cooked in ghee and milk.", category: "desserts", img: "dish2_veg.png" },
        { name: "Jaljeera", price: "₹70", desc: "Tangy and spicy cumin-flavored digestive drink.", category: "beverages", img: "dish3.png" },
        { name: "Aam Panna", price: "₹90", desc: "Raw mango cooler flavored with mint and roasted cumin.", category: "beverages", img: "dish1.png" },
        { name: "Puri", price: "₹70", desc: "Deep-fried, puffed whole wheat bread.", category: "breads", img: "dish2_veg.png" },
        { name: "Rotli", price: "₹50", desc: "Thin, soft, round whole wheat bread smeared with ghee.", category: "breads", img: "dish3.png" },
        { name: "Kadhi", price: "₹120", desc: "Sweet and tangy yogurt-based soup.", category: "main", img: "dish1.png" }
    ];

    const menuGrid = document.getElementById('menu-grid-container');
    const filterBtns = document.querySelectorAll('.filter-btn');

    function renderMenu(filter = "all") {
        if(!menuGrid) return;
        menuGrid.innerHTML = '';
        
        const filteredData = filter === "all" ? menuData : menuData.filter(item => item.category === filter);
        
        filteredData.forEach(item => {
            const card = document.createElement('div');
            card.className = 'menu-card show magnetic';
            card.dataset.strength = 10;
            card.innerHTML = `
                <div class="card-img-wrapper">
                    <img src="${item.img}" alt="${item.name}" class="scale-img">
                </div>
                <div class="card-content">
                    <div class="card-header">
                        <h3>${item.name}</h3>
                        <span class="price">${item.price}</span>
                    </div>
                    <p>${item.desc}</p>
                </div>
            `;
            menuGrid.appendChild(card);
        });

        // Re-initialize 3D hover effects
        init3DTilt();
    }

    if(menuGrid) {
        renderMenu();

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                renderMenu(btn.dataset.filter);
            });
        });
    }

    // 8. 3D Tilt Effect for Menu Cards (Dynamic)
    function init3DTilt() {
        const cards = document.querySelectorAll('.menu-card');
        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const rotateX = ((y - centerY) / centerY) * -12;
                const rotateY = ((x - centerX) / centerX) * 12;
                
                gsap.to(card, {
                    rotationX: rotateX,
                    rotationY: rotateY,
                    transformPerspective: 1200,
                    ease: "power2.out",
                    duration: 0.4
                });
                
                cursor.classList.add('hover');
                follower.classList.add('hover');
            });

            card.addEventListener('mouseleave', () => {
                gsap.to(card, {
                    rotationX: 0,
                    rotationY: 0,
                    ease: "elastic.out(1, 0.4)",
                    duration: 1.5
                });
                cursor.classList.remove('hover');
                follower.classList.remove('hover');
            });
        });
    }

    // Mobile Menu Toggle
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');

    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        // Simple animation logic for hamburger lines
        const spans = hamburger.querySelectorAll('span');
        if (navLinks.classList.contains('active')) {
            gsap.to(spans[0], { y: 9, rotate: 45, duration: 0.3 });
            gsap.to(spans[1], { opacity: 0, duration: 0.3 });
            gsap.to(spans[2], { y: -9, rotate: -45, duration: 0.3 });
        } else {
            gsap.to(spans[0], { y: 0, rotate: 0, duration: 0.3 });
            gsap.to(spans[1], { opacity: 1, duration: 0.3 });
            gsap.to(spans[2], { y: 0, rotate: 0, duration: 0.3 });
        }
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            const spans = hamburger.querySelectorAll('span');
            gsap.to(spans[0], { y: 0, rotate: 0, duration: 0.3 });
            gsap.to(spans[1], { opacity: 1, duration: 0.3 });
            gsap.to(spans[2], { y: 0, rotate: 0, duration: 0.3 });
        });
    });

    // --- Custom Notification Helpers ---
    const notifOverlay = document.getElementById('notif-overlay');
    const notifCloseBtn = document.getElementById('notif-close');
    const notifToast   = document.getElementById('notif-toast');
    const notifToastMsg = document.getElementById('notif-toast-msg');

    function spawnConfetti() {
        const container = document.getElementById('notif-confetti');
        if (!container) return;
        container.innerHTML = '';
        const colors = ['#cfaa60', '#e0be75', '#fff8e1', '#a07830', '#f5deb3', '#ffecb3'];
        for (let i = 0; i < 55; i++) {
            const el = document.createElement('div');
            el.className = 'confetti-piece';
            el.style.left     = Math.random() * 100 + '%';
            el.style.background = colors[Math.floor(Math.random() * colors.length)];
            el.style.width    = (Math.random() * 7 + 4) + 'px';
            el.style.height   = (Math.random() * 7 + 4) + 'px';
            el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
            el.style.animationDuration = (Math.random() * 1.5 + 1.2) + 's';
            el.style.animationDelay   = (Math.random() * 0.8) + 's';
            container.appendChild(el);
        }
    }

    function showNotif(reservation) {
        // Fill details
        document.getElementById('notif-booking-id').textContent = reservation.id;
        document.getElementById('notif-name').textContent       = reservation.name;
        document.getElementById('notif-datetime').textContent   = reservation.date + ' at ' + reservation.time;
        document.getElementById('notif-guests').textContent     = reservation.guests + (reservation.guests == 1 ? ' Guest' : ' Guests');

        // Restart CSS animations on icon
        const iconEl = document.querySelector('.notif-icon');
        const svgEl  = document.querySelector('.notif-icon svg');
        iconEl.style.animation = 'none';
        svgEl.style.animation  = 'none';
        void iconEl.offsetWidth; // reflow
        iconEl.style.animation = '';
        svgEl.style.animation  = '';

        notifOverlay.classList.add('active');
        lenis.stop();
        spawnConfetti();
    }

    function closeNotif() {
        notifOverlay.classList.remove('active');
        lenis.start();
    }

    function showToast(msg, duration = 4000) {
        notifToastMsg.textContent = msg;
        notifToast.classList.add('show');
        setTimeout(() => notifToast.classList.remove('show'), duration);
    }

    if (notifCloseBtn)  notifCloseBtn.addEventListener('click', closeNotif);
    if (notifOverlay)   notifOverlay.addEventListener('click', (e) => { if (e.target === notifOverlay) closeNotif(); });


    // --- Reservation Form Submission to Backend ---
    const resForm = document.getElementById('reservation-form');
    if (resForm) {
        resForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = resForm.querySelector('button[type="submit"]');
            const originalText = btn.textContent;
            
            // Show loading state
            btn.innerHTML = '<span>Processing...</span>';
            btn.style.pointerEvents = 'none';

            const formData = new FormData(resForm);
            const data = Object.fromEntries(formData.entries());

            try {
                const response = await fetch('/api/reservations', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                
                const result = await response.json();
                
                if (result.success) {
                    resForm.reset();
                    showNotif(result.reservation);
                } else {
                    showToast('Error making reservation. Please try again.');
                }
            } catch (err) {
                console.error('Reservation Error:', err);
                showToast('Connection error. Please ensure the server is running.');
            } finally {
                // Restore button state
                btn.innerHTML = `<span>${originalText.trim()}</span>`;
                btn.style.pointerEvents = 'auto';
            }
        });
    }

    // --- Check Status Modal Logic ---
    const statusTrigger = document.getElementById('status-trigger');
    const statusModal = document.getElementById('status-modal');
    const closeStatusModal = document.getElementById('close-status-modal');
    const statusOverlay = document.getElementById('status-overlay');
    const statusForm = document.getElementById('status-form');

    if(statusTrigger && statusModal) {
        statusTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            statusModal.classList.add('active');
            if(typeof lenis !== 'undefined') lenis.stop();
        });

        const closeStatusFunc = () => {
            statusModal.classList.remove('active');
            if(typeof lenis !== 'undefined') lenis.start();
            document.getElementById('status-result').style.display = 'none';
            if(statusForm) statusForm.reset();
        };

        closeStatusModal.addEventListener('click', closeStatusFunc);
        statusOverlay.addEventListener('click', closeStatusFunc);
    }

    if(statusForm) {
        statusForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const bid = document.getElementById('booking-id-input').value.trim().toUpperCase();
            const btn = statusForm.querySelector('button');
            const originalTxt = btn.textContent;
            btn.innerHTML = '<span>Checking...</span>';
            btn.style.pointerEvents = 'none';
            
            try {
                const res = await fetch(`/api/reservations/${bid}`);
                const data = await res.json();
                
                const resultDiv = document.getElementById('status-result');
                if (data.success) {
                    const r = data.reservation;
                    document.getElementById('res-name').textContent = r.name;
                    document.getElementById('res-datetime').textContent = `${r.date} at ${r.time}`;
                    document.getElementById('res-guests').textContent = r.guests;
                    
                    const statusSpan = document.getElementById('res-status');
                    statusSpan.textContent = r.status;
                    statusSpan.style.color = '#fff';
                    if (r.status === 'Confirmed') statusSpan.style.backgroundColor = '#2ecc71';
                    else if (r.status === 'Cancelled') statusSpan.style.backgroundColor = '#e74c3c';
                    else statusSpan.style.backgroundColor = '#f39c12'; // Pending
                    
                    resultDiv.style.display = 'block';
                } else {
                    alert('Reservation not found. Please check your Booking ID.');
                    resultDiv.style.display = 'none';
                }
            } catch (err) {
                alert('Connection Error. Please try again.');
            } finally {
                btn.innerHTML = `<span>${originalTxt.trim()}</span>`;
                btn.style.pointerEvents = 'auto';
            }
        });
    }

});
