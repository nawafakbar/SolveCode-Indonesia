// ==================== TAILWIND CONFIG ====================
tailwind.config = {
    theme: {
        extend: {
            fontFamily: {
                sans: ['"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
            },
            colors: {
                ms: {
                    text: '#242424',
                    border: '#e6e6e6',
                    link: '#0067b8',
                }
            }
        }
    }
}


document.addEventListener('DOMContentLoaded', function () {

    // ==================== MOBILE NAVBAR ====================
    const btn  = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    const bar1 = document.getElementById('bar1');
    const bar2 = document.getElementById('bar2');
    const bar3 = document.getElementById('bar3');

    let isMenuOpen = false;

    btn?.addEventListener('click', () => {
        isMenuOpen = !isMenuOpen;
        btn.setAttribute('aria-expanded', String(isMenuOpen));
        if (isMenuOpen) {
            bar1.classList.add('translate-y-[7px]', 'rotate-45');
            bar2.classList.add('opacity-0');
            bar3.classList.add('-translate-y-[7px]', '-rotate-45');
            menu.classList.remove('opacity-0', 'pointer-events-none', '-translate-y-4');
            menu.classList.add('opacity-100', 'pointer-events-auto', 'translate-y-0');
        } else {
            bar1.classList.remove('translate-y-[7px]', 'rotate-45');
            bar2.classList.remove('opacity-0');
            bar3.classList.remove('-translate-y-[7px]', '-rotate-45');
            menu.classList.remove('opacity-100', 'pointer-events-auto', 'translate-y-0');
            menu.classList.add('opacity-0', 'pointer-events-none', '-translate-y-4');
        }
    });

    menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
        if (!isMenuOpen) return;
        btn.click();
    }));

    document.querySelectorAll('nav .relative.group > button').forEach(trigger => {
        trigger.setAttribute('aria-haspopup', 'true');
        trigger.addEventListener('click', () => {
            const parent = trigger.parentElement;
            const willOpen = !parent.classList.contains('is-open');
            document.querySelectorAll('nav .relative.group.is-open').forEach(item => {
                item.classList.remove('is-open');
                item.querySelector(':scope > button')?.setAttribute('aria-expanded', 'false');
            });
            parent.classList.toggle('is-open', willOpen);
            trigger.setAttribute('aria-expanded', String(willOpen));
        });
    });

    document.addEventListener('click', event => {
        if (event.target.closest('nav .relative.group')) return;
        document.querySelectorAll('nav .relative.group.is-open').forEach(item => {
            item.classList.remove('is-open');
            item.querySelector(':scope > button')?.setAttribute('aria-expanded', 'false');
        });
    });
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        document.querySelectorAll('nav .relative.group.is-open').forEach(item => {
            item.classList.remove('is-open');
            item.querySelector(':scope > button')?.setAttribute('aria-expanded', 'false');
        });
        if (isMenuOpen) btn?.click();
    });


    // ==================== PORTFOLIO SLIDER ====================
    const track         = document.getElementById('portfolioTrack');
    const sliderWindow  = document.getElementById('portfolioSlider');
    const prevBtn       = document.getElementById('prevBtn');
    const nextBtn       = document.getElementById('nextBtn');
    const dotsContainer = document.getElementById('portfolioDots');
    const cards         = track?.querySelectorAll(':scope > div') || [];

    let current = 0;
    const gap   = 16;

    function getCardWidth() {
        return cards.length > 0 ? cards[0].offsetWidth + 16 : 0;
    }

    function getMaxScroll() {
        const windowWidth     = sliderWindow?.clientWidth || 0;
        const totalTrackWidth = (cards.length * getCardWidth()) - gap;
        const maxScroll       = totalTrackWidth - windowWidth;
        return maxScroll > 0 ? maxScroll : 0;
    }

    function getMaxIndex() {
        const windowWidth  = sliderWindow?.clientWidth || 0;
        if (!getCardWidth()) return 0;
        const visibleCards = Math.floor(windowWidth / getCardWidth());
        const maxIndex     = cards.length - (visibleCards > 0 ? visibleCards : 1);
        return maxIndex > 0 ? maxIndex : 0;
    }

    function buildSliderDots() {
        if (!dotsContainer) return;
        dotsContainer.innerHTML = '';
        const totalDots = getMaxIndex() + 1;

        for (let i = 0; i < totalDots; i++) {
            const dot = document.createElement('button');
            dot.className = `w-2 h-2 rounded-full transition-all duration-300 ${i === current ? 'bg-black w-4' : 'bg-gray-300'}`;
            dot.setAttribute('aria-label', `Show portfolio items ${i + 1}`);
            dot.setAttribute('aria-current', i === current ? 'true' : 'false');
            dot.addEventListener('click', () => {
                current = i;
                renderSliderPosition();
            });
            dotsContainer.appendChild(dot);
        }
    }

    function renderSliderPosition() {
        if (!track || !sliderWindow || !dotsContainer) return;
        const cardWidth = getCardWidth();
        const maxScroll = getMaxScroll();
        const maxIndex  = getMaxIndex();

        if (current > maxIndex) current = maxIndex;
        if (current < 0)        current = 0;

        let targetTransformX = current * cardWidth;

        // Mencegah sisa whitespace kosong di ujung kanan slider
        if (targetTransformX > maxScroll) targetTransformX = maxScroll;

        track.style.transform = `translateX(-${targetTransformX}px)`;

        // Update dots active state
        const dots = dotsContainer.querySelectorAll('button');
        dots.forEach((dot, index) => {
            dot.setAttribute('aria-current', index === current ? 'true' : 'false');
            dot.className = index === current
                ? 'w-4 h-2 rounded-full bg-black transition-all duration-300'
                : 'w-2 h-2 rounded-full bg-gray-300 transition-all duration-300';
        });
    }

    nextBtn?.addEventListener('click', () => {
        if (current < getMaxIndex()) { current++; renderSliderPosition(); }
    });

    prevBtn?.addEventListener('click', () => {
        if (current > 0) { current--; renderSliderPosition(); }
    });

    window.addEventListener('resize', () => {
        buildSliderDots();
        renderSliderPosition();
    });

    buildSliderDots();
    renderSliderPosition();


    // ==================== FAQ ACCORDION ====================
    const faqItems    = document.querySelectorAll('.faq-item');
    const expandAllBtn = document.getElementById('expand-all-btn');
    let allExpanded   = false;

    function toggleFAQ(item, forceState = null) {
        const content = item.querySelector('.faq-content');
        const icon    = item.querySelector('i');
        const isOpen  = forceState !== null
            ? !forceState
            : content.style.maxHeight !== '0px' && content.style.maxHeight !== '';

        if (isOpen) {
            content.style.maxHeight = '0px';
            icon.classList.replace('fa-minus', 'fa-plus');
            icon.style.transform = 'rotate(0deg)';
        } else {
            content.style.maxHeight = content.scrollHeight + 'px';
            icon.classList.replace('fa-plus', 'fa-minus');
            icon.style.transform = 'rotate(180deg)';
        }
        item.querySelector('.faq-trigger')?.setAttribute('aria-expanded', String(!isOpen));
    }

    faqItems.forEach(item => {
        item.querySelector('.faq-trigger').addEventListener('click', () => {
            // Opsional: Accordion style (tutup item lain saat satu dibuka)
            // faqItems.forEach(i => { if (i !== item) toggleFAQ(i, false); });
            toggleFAQ(item);
        });
    });

    expandAllBtn?.addEventListener('click', () => {
        allExpanded = !Array.from(faqItems).every(item => item.querySelector('.faq-content')?.style.maxHeight !== '0px' && item.querySelector('.faq-content')?.style.maxHeight !== '');
        faqItems.forEach(item => toggleFAQ(item, allExpanded));
        expandAllBtn.textContent = allExpanded ? 'Collapse all' : 'Expand all';
    });


    // ==================== TEXT ROTATOR ====================
    const rotators   = document.querySelectorAll('.text-rotator');
    let textIndex    = 0;
    const totalWords = 3;
    const lineHeight = 24; // Sesuai utilitas h-[24px] di Tailwind

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => {
        textIndex = (textIndex + 1) % totalWords;
        rotators.forEach(rotator => {
            rotator.style.transform = `translateY(-${textIndex * lineHeight}px)`;
        });
    }, 3000); // Berganti setiap 3 detik

});
