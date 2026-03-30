document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Анимации при скролле (Intersection Observer) ---
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15 // Элемент должен появиться на 15%, чтобы анимация сработала
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Раскомментируйте строку ниже, если анимация должна проигрываться только один раз
                // observer.unobserve(entry.target); 
            } else {
                // Если нужно, чтобы анимации повторялись при скролле вверх-вниз:
                // entry.target.classList.remove('visible'); 
            }
        });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('.fade-in, .slide-up');
    animatedElements.forEach(el => observer.observe(el));


    // --- 2. Логика вращения 360° автомобиля ---
    const carWrapper = document.getElementById('car-360-wrapper');
    const carImg = document.getElementById('car-360-img');

    // Конфигурация секвенции 360
    const totalFrames = 72; // Укажите реальное количество кадров в папке "360/"
    const folderPath = '360/';
    const extension = '.webp';
    let currentFrame = 1;

    // Предзагрузка всех кадров в кэш браузера для плавности смены
    const images = [];
    for (let i = 1; i <= totalFrames; i++) {
        const img = new Image();
        img.src = `${folderPath}${i}${extension}`;
        images.push(img);
    }

    // Состояние drag'n'drop
    let isDragging = false;
    let startX = 0;
    let startIndex = currentFrame;

    // Функция отрисовки кадра по индексу
    const updateImage = (index) => {
        let frame = index;

        // Закольцовка индекса от 1 до totalFrames
        if (frame > totalFrames) {
            frame = frame % totalFrames || totalFrames;
        } else if (frame < 1) {
            frame = totalFrames - (Math.abs(frame) % totalFrames);
            if (frame === 0) frame = totalFrames;
        }

        carImg.src = `${folderPath}${frame}${extension}`;
        currentFrame = frame;
    };

    // --- Обработчики для мыши (Десктоп) ---
    carWrapper.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.clientX;
        startIndex = currentFrame;
    });

    window.addEventListener('mouseup', () => {
        isDragging = false;
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;

        const currentX = e.clientX;
        const dx = currentX - startX;

        // Чувствительность: каждые 15 пикселей сдвига мыши = смена 1 кадра
        const framesToMove = Math.floor(dx / 15);

        // Если тянем вправо (dx > 0) -> крутим против/по часовой в зависимости от сборки
        // Вычитаем, чтобы машина крутилась в сторону курсора (обычное поведение для 360) 
        const newIndex = startIndex - framesToMove;

        updateImage(newIndex);
    });

    // --- Обработчики для тачпадов/экранов (Мобильные) ---
    carWrapper.addEventListener('touchstart', (e) => {
        isDragging = true;
        startX = e.touches[0].clientX;
        startIndex = currentFrame;
    });

    window.addEventListener('touchend', () => {
        isDragging = false;
    });

    window.addEventListener('touchmove', (e) => {
        if (!isDragging) return;

        // Отменяем стандартный скролл страницы браузером во время вращения машины
        e.preventDefault();

        const currentX = e.touches[0].clientX;
        const dx = currentX - startX;

        // Для телефонов чувствительность обычно повыше (10px = 1 кадр)
        const framesToMove = Math.floor(dx / 10);
        const newIndex = startIndex - framesToMove;

        updateImage(newIndex);
    }, { passive: false }); // Важно для работы e.preventDefault()
});
