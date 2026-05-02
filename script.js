// ===== APP STATE =====
const state = {
    currentUser: JSON.parse(localStorage.getItem('uluk_user')) || null,
    users: JSON.parse(localStorage.getItem('uluk_users')) || [],
    galleryIndex: 0
};

// ===== DOM ELEMENTS =====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const navbar = $('#navbar');
const hamburger = $('#hamburger');
const navLinks = $('#navLinks');
const loginBtn = $('#loginBtn');
const signupBtn = $('#signupBtn');
const logoutBtn = $('#logoutBtn');
const userProfile = $('#userProfile');
const userGreeting = $('#userGreeting');
const authModal = $('#authModal');
const modalClose = $('#modalClose');
const loginForm = $('#loginForm');
const signupForm = $('#signupForm');
const subModal = $('#subModal');
const subModalClose = $('#subModalClose');
const subDone = $('#subDone');
const lightbox = $('#lightbox');
const lightboxImg = $('#lightboxImg');
const toastContainer = $('#toastContainer');

// ===== NAVBAR SCROLL =====
window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// ===== HAMBURGER MENU =====
hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    document.querySelector('.nav-actions').classList.toggle('open');
});

// Close mobile menu on link click
$$('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        document.querySelector('.nav-actions').classList.remove('open');
    });
});

// ===== SMOOTH SCROLL ACTIVE LINK =====
const sections = $$('section[id]');
window.addEventListener('scroll', () => {
    const scrollY = window.scrollY + 100;
    sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute('id');
        const link = $(`.nav-links a[href="#${id}"]`);
        if (link) {
            link.classList.toggle('active', scrollY >= top && scrollY < top + height);
        }
    });
});

// ===== COUNTER ANIMATION =====
function animateCounters() {
    $$('.stat-number').forEach(counter => {
        const target = +counter.dataset.target;
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;
        const update = () => {
            current += step;
            if (current < target) {
                counter.textContent = Math.floor(current);
                requestAnimationFrame(update);
            } else {
                counter.textContent = target;
            }
        };
        update();
    });
}

// Intersection Observer for counters
const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounters();
            heroObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.3 });
heroObserver.observe($('.hero-stats'));

// ===== SCROLL ANIMATIONS =====
const fadeElements = $$('.track-card, .gallery-item, .plan-card, .about-grid, .about-content');
fadeElements.forEach(el => el.classList.add('fade-in'));

const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            fadeObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
fadeElements.forEach(el => fadeObserver.observe(el));

// ===== PARTICLES =====
function createParticles() {
    const container = $('#particles');
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        Object.assign(particle.style, {
            position: 'absolute',
            width: Math.random() * 4 + 1 + 'px',
            height: Math.random() * 4 + 1 + 'px',
            background: `rgba(139, 92, 246, ${Math.random() * 0.5 + 0.1})`,
            borderRadius: '50%',
            left: Math.random() * 100 + '%',
            top: Math.random() * 100 + '%',
            animation: `float ${Math.random() * 6 + 4}s ease-in-out infinite`,
            animationDelay: Math.random() * 3 + 's'
        });
        container.appendChild(particle);
    }

    const style = document.createElement('style');
    style.textContent = `
        @keyframes float {
            0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.3; }
            50% { transform: translate(${Math.random() > 0.5 ? '' : '-'}${Math.random()*30+10}px, -${Math.random()*40+20}px) scale(1.5); opacity: 0.8; }
        }
    `;
    document.head.appendChild(style);
}
createParticles();

// ===== TOAST NOTIFICATIONS =====
function showToast(title, message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<div class="toast-title">${title}</div><div class="toast-message">${message}</div>`;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ===== AUTH SYSTEM =====
function openModal(tab = 'login') {
    authModal.classList.add('active');
    switchTab(tab);
    document.body.style.overflow = 'hidden';
}

function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

function switchTab(tab) {
    $$('.modal-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
    loginForm.classList.toggle('hidden', tab !== 'login');
    signupForm.classList.toggle('hidden', tab !== 'signup');
}

loginBtn.addEventListener('click', () => openModal('login'));
signupBtn.addEventListener('click', () => openModal('signup'));
modalClose.addEventListener('click', () => closeModal(authModal));
authModal.addEventListener('click', (e) => { if (e.target === authModal) closeModal(authModal); });
$('#switchToSignup').addEventListener('click', (e) => { e.preventDefault(); switchTab('signup'); });
$('#switchToLogin').addEventListener('click', (e) => { e.preventDefault(); switchTab('login'); });
$$('.modal-tab').forEach(tab => tab.addEventListener('click', () => switchTab(tab.dataset.tab)));

// Sign Up
signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#signupName').value.trim();
    const email = $('#signupEmail').value.trim();
    const password = $('#signupPassword').value;
    const confirm = $('#signupConfirm').value;

    if (password !== confirm) {
        showToast('Ошибка', 'Пароли не совпадают', 'error');
        return;
    }
    if (state.users.find(u => u.email === email)) {
        showToast('Ошибка', 'Этот email уже зарегистрирован', 'error');
        return;
    }

    const user = { name, email, password, plan: null, createdAt: new Date().toISOString() };
    state.users.push(user);
    localStorage.setItem('uluk_users', JSON.stringify(state.users));

    state.currentUser = user;
    localStorage.setItem('uluk_user', JSON.stringify(user));

    closeModal(authModal);
    updateUI();
    showToast('Добро пожаловать!', `Аккаунт создан для ${name}`, 'success');
    signupForm.reset();
});

// Log In
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = $('#loginEmail').value.trim();
    const password = $('#loginPassword').value;

    const user = state.users.find(u => u.email === email && u.password === password);
    if (!user) {
        showToast('Ошибка', 'Неверный email или пароль', 'error');
        return;
    }

    state.currentUser = user;
    localStorage.setItem('uluk_user', JSON.stringify(user));

    closeModal(authModal);
    updateUI();
    showToast('С возвращением!', `Вы вошли как ${user.name}`, 'success');
    loginForm.reset();
});

// Log Out
logoutBtn.addEventListener('click', () => {
    state.currentUser = null;
    localStorage.removeItem('uluk_user');
    updateUI();
    showToast('Выход', 'До скорой встречи!', 'success');
});

function updateUI() {
    const loggedIn = !!state.currentUser;
    loginBtn.classList.toggle('hidden', loggedIn);
    signupBtn.classList.toggle('hidden', loggedIn);
    userProfile.classList.toggle('hidden', !loggedIn);
    if (loggedIn) {
        userGreeting.textContent = `Привет, ${state.currentUser.name}!`;
    }
}
updateUI();

// ===== SUBSCRIPTION =====
$$('.subscribe-plan').forEach(btn => {
    btn.addEventListener('click', () => {
        const plan = btn.dataset.plan;

        if (!state.currentUser) {
            showToast('Сначала зарегистрируйтесь', 'Создайте аккаунт для подписки', 'error');
            openModal('signup');
            return;
        }

        // Update user plan
        state.currentUser.plan = plan;
        const idx = state.users.findIndex(u => u.email === state.currentUser.email);
        if (idx !== -1) state.users[idx].plan = plan;
        localStorage.setItem('uluk_user', JSON.stringify(state.currentUser));
        localStorage.setItem('uluk_users', JSON.stringify(state.users));

        // Show success
        const planNames = { basic: 'Базовый фан', premium: 'Премиум фан', ultimate: 'Ультимейт фан' };
        $('#subTitle').textContent = 'Подписка оформлена!';
        $('#subMessage').textContent = `Теперь вы участник плана «${planNames[plan]}». Добро пожаловать в фан-клуб!`;
        subModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });
});

subModalClose.addEventListener('click', () => closeModal(subModal));
subDone.addEventListener('click', () => closeModal(subModal));
subModal.addEventListener('click', (e) => { if (e.target === subModal) closeModal(subModal); });

// ===== GALLERY LIGHTBOX =====
const galleryImages = [];
$$('.gallery-item').forEach((item, index) => {
    const img = item.querySelector('img');
    galleryImages.push(img.src);
    item.addEventListener('click', () => {
        state.galleryIndex = index;
        lightboxImg.src = galleryImages[index];
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    });
});

$('.lightbox-close').addEventListener('click', () => {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
});

$('.lightbox-prev').addEventListener('click', () => {
    state.galleryIndex = (state.galleryIndex - 1 + galleryImages.length) % galleryImages.length;
    lightboxImg.src = galleryImages[state.galleryIndex];
});

$('.lightbox-next').addEventListener('click', () => {
    state.galleryIndex = (state.galleryIndex + 1) % galleryImages.length;
    lightboxImg.src = galleryImages[state.galleryIndex];
});

lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// Keyboard navigation for lightbox
document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') { lightbox.classList.remove('active'); document.body.style.overflow = ''; }
    if (e.key === 'ArrowLeft') $('.lightbox-prev').click();
    if (e.key === 'ArrowRight') $('.lightbox-next').click();
});

// ===== PLAY BUTTON (opens YouTube search) =====
$$('.play-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const track = btn.dataset.track;
        const searchMap = {
            'rasstoyanie': 'Ulukmanapo Bakr Расстояние',
            'letali': 'Ulukmanapo Летали',
            'crocko-laco': 'Ulukmanapo Crocko Laco',
            'volchiy-voy': 'Ulukmanapo Волчий Вой',
            'prolog': 'Ulukmanapo Пролог',
            'v-reke-naryn': 'Ulukmanapo В Реке Нарын'
        };
        const query = searchMap[track] || `Ulukmanapo ${track}`;
        window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`, '_blank');
    });
});

// ===== ESCAPE KEY FOR MODALS =====
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal(authModal);
        closeModal(subModal);
    }
});

console.log('%c🎤 Ulukmanapo Fan Page Loaded', 'color: #8b5cf6; font-size: 16px; font-weight: bold;');
