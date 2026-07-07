(function () {
    // ─────────────────────────────────────
    // DOM References
    // ─────────────────────────────────────
    const navbar = document.getElementById('navbar');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileNavOverlay = document.getElementById('mobileOverlay');
    const navLinks = document.getElementById('navLinks');
    const allNavLinks = document.querySelectorAll('.nav-links a');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-links a[data-mobile-nav]');
    const heroWatchImage = document.getElementById('heroWatchImage');
    const particlesCanvas = document.getElementById('particles-canvas');
    const ctx = particlesCanvas.getContext('2d');
    const filterBar = document.getElementById('filterBar');
    const collectionsGrid = document.getElementById('collectionsGrid');
    const watchCards = document.querySelectorAll('.watch-card');
    const detailWatchImage = document.getElementById('detailWatchImage');
    const detailWatchName = document.getElementById('detailWatchName');
    const detailWatchPrice = document.getElementById('detailWatchPrice');
    const specMovement = document.getElementById('specMovement');
    const specCase = document.getElementById('specCase');
    const specWater = document.getElementById('specWater');
    const specPower = document.getElementById('specPower');
    const watchSelectorButtons = document.getElementById('watchSelectorBtns');
    const customPreviewImage = document.getElementById('customPreviewImage');
    const customSummary = document.getElementById('customSummary');
    const customPrice = document.getElementById('customPrice');
    const newsletterForm = document.getElementById('newsletterForm');
    const revealElements = document.querySelectorAll('.reveal');

    // ─────────────────────────────────────
    // Watch Data
    // ─────────────────────────────────────
    const watchData = {
        'classic-gold': {
            name: 'Classic Gold Edition',
            price: '$18,500',
            image: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800&q=85',
            movement: 'Caliber CR-88 Automatic',
            case: '18K Rose Gold',
            water: '50m / 5 ATM',
            power: '72 Hours',
        },
        'ocean-diver': {
            name: 'Ocean Diver',
            price: '$12,900',
            image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800&q=85',
            movement: 'Caliber CR-300 Automatic',
            case: 'Grade 5 Titanium',
            water: '300m / 30 ATM',
            power: '60 Hours',
        },
        'royal-chronograph': {
            name: 'Royal Chronograph',
            price: '$24,200',
            image: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&q=85',
            movement: 'Caliber CR-C01 Flyback',
            case: '18K White Gold',
            water: '100m / 10 ATM',
            power: '65 Hours',
        },
        'heritage': {
            name: 'Heritage Collection',
            price: '$31,000',
            image: 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=800&q=85',
            movement: 'Caliber CR-H77 Hand-Wound',
            case: 'Platinum 950',
            water: '30m / 3 ATM',
            power: '80 Hours',
        },
    };

    // Custom watch price multipliers
    const casePriceMap = {
        'stainless-steel': 14800,
        'rose-gold': 22800,
        'yellow-gold': 24500,
    };
    const strapPriceAdjust = {
        'brown-leather': 0,
        'black-leather': 300,
        'steel-bracelet': 1200,
    };
    const dialPriceAdjust = {
        'silver': 0,
        'black': 400,
        'blue': 600,
    };

    let currentCustomConfig = {
        dial: 'silver',
        strap: 'brown-leather',
        case: 'stainless-steel',
    };

    // Custom watch images, keyed by BOTH case material and dial color so every
    // combination shows a genuinely different photo (previously keyed by case
    // only, so changing the dial or strap never changed the preview image).
    const customImages = {
        'stainless-steel_silver': 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=700&q=85',
        'stainless-steel_black': 'https://images.unsplash.com/photo-1600003014637-ff82a275e191?w=700&q=85',
        'stainless-steel_blue': 'https://images.unsplash.com/photo-1636639818651-d97365346a5c?w=700&q=85',
        'rose-gold_silver': 'https://images.unsplash.com/photo-1600003014755-ba31aa59c4b6?w=700&q=85',
        'rose-gold_black': 'https://images.unsplash.com/photo-1600003014608-c2ccc1570a65?w=700&q=85',
        'rose-gold_blue': 'https://images.unsplash.com/photo-1541778480-fc1752bbc2a9?w=700&q=85',
        'yellow-gold_silver': 'https://images.unsplash.com/photo-1604242692760-2f7b0c26856d?w=700&q=85',
        'yellow-gold_black': 'https://images.unsplash.com/photo-1618215650201-8d552591218d?w=700&q=85',
        'yellow-gold_blue': 'https://images.unsplash.com/photo-1618215649514-c73c18549d63?w=700&q=85',
    };
    const dialSwatchColors = { silver: '#e8e4dc', black: '#1a1a1a', blue: '#1a3a5c' };
    const strapSwatchStyles = {
        'brown-leather': 'linear-gradient(135deg,#6b4226,#8a5a34)',
        'black-leather': 'linear-gradient(135deg,#1a1a1a,#333)',
        'steel-bracelet': 'linear-gradient(135deg,#9aa0a6,#d8dce0)',
    };

    // ─────────────────────────────────────
    // Particle System
    // ─────────────────────────────────────
    function initParticles() {
        particlesCanvas.width = window.innerWidth;
        particlesCanvas.height = window.innerHeight;
        const particles = [];
        const particleCount = 60;

        class Particle {
            constructor() {
                this.reset();
                this.y = Math.random() * particlesCanvas.height;
            }
            reset() {
                this.x = Math.random() * particlesCanvas.width;
                this.y = particlesCanvas.height + Math.random() * 200;
                this.size = Math.random() * 1.5 + 0.4;
                this.speedY = -(Math.random() * 0.35 + 0.15);
                this.speedX = (Math.random() - 0.5) * 0.3;
                this.opacity = Math.random() * 0.5 + 0.15;
                this.flicker = Math.random() * 0.03;
            }
            update() {
                this.y += this.speedY;
                this.x += this.speedX;
                this.opacity += (Math.random() - 0.5) * this.flicker;
                this.opacity = Math.max(0.05, Math.min(0.7, this.opacity));
                if (this.y < -20 || this.x < -20 || this.x > particlesCanvas.width + 20) {
                    this.reset();
                    this.y = particlesCanvas.height + Math.random() * 100;
                }
            }
            draw(ctx) {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(201,168,108,${this.opacity})`;
                ctx.fill();
                // Subtle glow
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size * 2.5, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(201,168,108,${this.opacity * 0.2})`;
                ctx.fill();
            }
        }

        for (let i = 0; i < particleCount; i++) {
            const p = new Particle();
            p.y = Math.random() * particlesCanvas.height;
            particles.push(p);
        }

        function animate() {
            ctx.clearRect(0, 0, particlesCanvas.width, particlesCanvas.height);
            particles.forEach(p => {
                p.update();
                p.draw(ctx);
            });
            requestAnimationFrame(animate);
        }
        animate();

        window.addEventListener('resize', () => {
            particlesCanvas.width = window.innerWidth;
            particlesCanvas.height = window.innerHeight;
        });
    }

    // ─────────────────────────────────────
    // Parallax Effect
    // ─────────────────────────────────────
    function handleParallax() {
        const scrollY = window.scrollY;
        if (heroWatchImage && scrollY < window.innerHeight) {
            const parallaxValue = scrollY * 0.25;
            heroWatchImage.style.transform = `translateY(calc(-50% + ${parallaxValue}px))`;
        }
    }

    // ─────────────────────────────────────
    // Navbar Scroll Effect
    // ─────────────────────────────────────
    function handleNavbarScroll() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Update active nav link based on scroll position
        const sections = document.querySelectorAll('section[id]');
        let currentSection = 'hero';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 150;
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('id');
            }
        });
        allNavLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + currentSection) {
                link.classList.add('active');
            }
        });
    }

    // ─────────────────────────────────────
    // Mobile Menu
    // ─────────────────────────────────────
    function toggleMobileMenu() {
        mobileMenuBtn.classList.toggle('active');
        mobileNavOverlay.classList.toggle('active');
        document.body.style.overflow = mobileNavOverlay.classList.contains('active') ? 'hidden' : '';
    }

    function closeMobileMenu() {
        mobileMenuBtn.classList.remove('active');
        mobileNavOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            closeMobileMenu();
        });
    });
    mobileNavOverlay.addEventListener('click', (e) => {
        if (e.target === mobileNavOverlay) closeMobileMenu();
    });

    // ─────────────────────────────────────
    // Smooth Scroll for all anchor links
    // ─────────────────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                e.preventDefault();
                const navHeight = navbar.offsetHeight;
                const targetPosition = targetEl.offsetTop - navHeight + 10;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth',
                });
            }
        });
    });

    // ─────────────────────────────────────
    // Filter System
    // ─────────────────────────────────────
    filterBar.addEventListener('click', function (e) {
        if (e.target.classList.contains('filter-btn')) {
            const filterValue = e.target.getAttribute('data-filter');
            // Update active button
            filterBar.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
            // Filter cards
            watchCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filterValue === 'all' || category === filterValue) {
                    card.style.display = '';
                    card.style.animation = 'fadeInUp 0.5s ease forwards';
                } else {
                    card.style.display = 'none';
                }
            });
        }
    });

    // Card "View Details" links scroll to watch-details and select the watch
    collectionsGrid.addEventListener('click', function (e) {
        const link = e.target.closest('.watch-card-link');
        if (link) {
            const watchKey = link.getAttribute('data-watch');
            if (watchKey && watchData[watchKey]) {
                e.preventDefault();
                selectWatch(watchKey);
                const detailsSection = document.getElementById('watch-details');
                const navHeight = navbar.offsetHeight;
                window.scrollTo({
                    top: detailsSection.offsetTop - navHeight + 10,
                    behavior: 'smooth',
                });
            }
        }
    });

    // ─────────────────────────────────────
    // Watch Detail Switcher
    // ─────────────────────────────────────
    function selectWatch(watchKey) {
        const data = watchData[watchKey];
        if (!data) return;
        // Animate image
        detailWatchImage.style.opacity = '0';
        detailWatchImage.style.transform = 'scale(0.95)';
        setTimeout(() => {
            detailWatchImage.src = data.image;
            detailWatchImage.style.opacity = '1';
            detailWatchImage.style.transform = 'scale(1)';
        }, 250);
        // Update text
        detailWatchName.textContent = data.name;
        detailWatchPrice.textContent = data.price;
        specMovement.textContent = data.movement;
        specCase.textContent = data.case;
        specWater.textContent = data.water;
        specPower.textContent = data.power;
        // Update active selector button
        watchSelectorButtons.querySelectorAll('.watch-select-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.getAttribute('data-watch-key') === watchKey) {
                btn.classList.add('active');
            }
        });
    }

    watchSelectorButtons.addEventListener('click', function (e) {
        if (e.target.classList.contains('watch-select-btn')) {
            const watchKey = e.target.getAttribute('data-watch-key');
            selectWatch(watchKey);
        }
    });

    // ─────────────────────────────────────
    // Custom Watch Experience
    // ─────────────────────────────────────
    function updateCustomWatch() {
        const { dial, strap, case: caseMat } = currentCustomConfig;
        // Update image — keyed by case + dial so it actually changes for every selector
        const comboKey = `${caseMat}_${dial}`;
        const newImage = customImages[comboKey] || customImages['stainless-steel_silver'];
        customPreviewImage.style.opacity = '0';
        customPreviewImage.style.transform = 'scale(0.93)';
        setTimeout(() => {
            customPreviewImage.src = newImage;
            customPreviewImage.style.opacity = '1';
            customPreviewImage.style.transform = 'scale(1)';
        }, 220);

        // Dial indicator badge + strap swatch (visible even when two photos look similar)
        const dialIndicator = document.getElementById('dialIndicator');
        if (dialIndicator) dialIndicator.style.background = dialSwatchColors[dial] || dialSwatchColors.silver;
        const strapSwatch = document.getElementById('strapSwatch');
        if (strapSwatch) strapSwatch.style.background = strapSwatchStyles[strap] || strapSwatchStyles['brown-leather'];
        const strapPreviewLabel = document.getElementById('strapPreviewLabel');
        // Calculate price
        const basePrice = casePriceMap[caseMat] || 14800;
        const strapAdj = strapPriceAdjust[strap] || 0;
        const dialAdj = dialPriceAdjust[dial] || 0;
        const totalPrice = basePrice + strapAdj + dialAdj;
        customPrice.textContent = '$' + totalPrice.toLocaleString();
        // Update summary text
        const dialNames = { silver: 'Silver Opaline', black: 'Deep Onyx', blue: 'Midnight Blue' };
        const strapNames = {
            'brown-leather': 'Brown Alligator', 'black-leather': 'Black Alligator',
            'steel-bracelet': 'Steel Bracelet'
        };
        const caseNames = {
            'stainless-steel': 'Stainless Steel', 'rose-gold': '18K Rose Gold',
            'yellow-gold': '18K Yellow Gold'
        };
        customSummary.innerHTML =
            `<strong>Your Configuration:</strong> ${dialNames[dial]} dial &bull; ${strapNames[strap]} strap &bull; ${caseNames[caseMat]} case<br><strong>Estimated Price:</strong> <span id="customPrice">$${totalPrice.toLocaleString()}</span>`;
        if (strapPreviewLabel) strapPreviewLabel.textContent = `${strapNames[strap]} Strap`;
    }

    document.getElementById('dialSelector').addEventListener('click', function (e) {
        const btn = e.target.closest('.option-btn');
        if (!btn) return;
        document.querySelectorAll('#dialSelector .option-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        currentCustomConfig.dial = btn.getAttribute('data-value');
        updateCustomWatch();
    });
    document.getElementById('strapSelector').addEventListener('click', function (e) {
        const btn = e.target.closest('.option-btn');
        if (!btn) return;
        document.querySelectorAll('#strapSelector .option-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        currentCustomConfig.strap = btn.getAttribute('data-value');
        updateCustomWatch();
    });
    document.getElementById('caseSelector').addEventListener('click', function (e) {
        const btn = e.target.closest('.option-btn');
        if (!btn) return;
        document.querySelectorAll('#caseSelector .option-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        currentCustomConfig.case = btn.getAttribute('data-value');
        updateCustomWatch();
    });

    // ─────────────────────────────────────
    // Scroll Reveal (Intersection Observer)
    // ─────────────────────────────────────
    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
    }
    );
    revealElements.forEach(el => revealObserver.observe(el));

    // ─────────────────────────────────────
    // Newsletter Form
    // ─────────────────────────────────────
    newsletterForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const emailInput = this.querySelector('input[type="email"]');
        const email = emailInput.value.trim();
        if (email && email.includes('@') && email.includes('.')) {
            const btn = this.querySelector('button');
            const originalText = btn.textContent;
            btn.textContent = '✓ Subscribed';
            btn.style.background = '#2e7d32';
            emailInput.value = '';
            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.background = '';
            }, 2500);
        } else {
            emailInput.style.borderColor = '#c0392b';
            emailInput.focus();
            setTimeout(() => {
                emailInput.style.borderColor = '';
            }, 2000);
        }
    });

    // ─────────────────────────────────────
    // Global Scroll Handler
    // ─────────────────────────────────────
    function onScroll() {
        handleNavbarScroll();
        handleParallax();
    }

    // ─────────────────────────────────────
    // Resize Handler
    // ─────────────────────────────────────
    function onResize() {
        particlesCanvas.width = window.innerWidth;
        particlesCanvas.height = window.innerHeight;
    }

    // ─────────────────────────────────────
    // Initialize
    // ─────────────────────────────────────
    function init() {
        initParticles();
        handleNavbarScroll();
        handleParallax();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onResize, { passive: true });
        // Set initial active nav
        const heroLink = document.querySelector('.nav-links a[href="#hero"]');
        if (heroLink) heroLink.classList.add('active');
    }

    // ─────────────────────────────────────
    // Keyboard shortcut: Escape closes mobile menu
    // ─────────────────────────────────────
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && mobileNavOverlay.classList.contains('active')) {
            closeMobileMenu();
        }
    });

    // Start everything
    init();

    console.log('%c⌚ Chronos Royale %c— Masterpiece of Time %c| Ready',
        'font-size:1.2em;color:#c9a86c;',
        'color:#f0ede8;',
        'color:#7a7772;');
})();